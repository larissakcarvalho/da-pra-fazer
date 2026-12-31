/**
 * Service worker do Dá pra Fazer.
 *
 * Estratégia segura para não prender ninguém numa versão velha:
 * - HTML e JS/CSS do app: rede primeiro; cache só como reserva offline.
 * - Imagens e ícones próprios: cache primeiro, atualizando em segundo plano.
 * - Nada de terceiros (analytics) é interceptado. A fonte display é do
 *   próprio site (assets/fontes/) e entra no SHELL para o offline
 *   manter a identidade sem carregar recurso do Google.
 * Ao publicar uma versão nova, incremente VERSAO para limpar caches antigos.
 *
 * O SHELL é o mínimo para o app abrir offline já na segunda visita: página,
 * estilos, todos os módulos JS que o index.html carrega (sem eles a página
 * abre vazia offline), a foto adulta da tela inicial e os ícones.
 * As fotos de categoria (assets/receitas/*.webp, 20 arquivos, ~1,7 MB no
 * total) NÃO são pré-cacheadas de propósito: pesariam na instalação de quem
 * está no 4G para mostrar categorias que talvez nem abra. Elas entram no
 * cache em uso, pela regra de imagens abaixo — categoria vista uma vez
 * continua visível offline. O og.png também fica fora: só serve para
 * compartilhamento, nunca aparece dentro do app.
 */
const VERSAO = "dpf-v14";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./src/main.js",
  "./src/types.js",
  "./src/data/detalhes-base-aberta.js",
  "./src/data/detalhes-camadas.js",
  "./src/data/detalhes-expansao.js",
  "./src/data/detalhes-receitas.js",
  "./src/data/ingredients.js",
  "./src/data/lote-parte-1.js",
  "./src/data/lote-parte-2.js",
  "./src/data/lote-parte-3.js",
  "./src/data/lote-parte-4.js",
  "./src/data/lote-parte-5.js",
  "./src/data/receitas-lotes.js",
  "./src/data/receitas-base-aberta.js",
  "./src/data/receitas-camadas.js",
  "./src/data/receitas-expansao.js",
  "./src/data/receitas-novos-ingredientes.js",
  "./src/data/recipes.js",
  "./src/lib/eventos.js",
  "./src/lib/retencao.js",
  "./src/lib/geladeira.js",
  "./src/lib/geladeira-cliente.js",
  "./src/lib/importar-link.js",
  "./src/lib/interface.js",
  "./src/lib/matching.js",
  "./src/lib/minhas-receitas.js",
  "./src/lib/pares.js",
  "./src/lib/recipe-image.js",
  "./src/lib/sincronizacao.js",
  "./assets/logo.svg",
  "./assets/fontes/bricolage-latin.woff2",
  "./assets/fontes/bricolage-latin-ext.woff2",
  "./assets/ingredientes.jpg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png",
  "./assets/apple-touch-icon.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(VERSAO)
      // Um arquivo faltando (renomeado, removido) não pode derrubar a
      // instalação inteira: cada item entra sozinho e quem falhar fica
      // de fora, para ser buscado na rede quando for pedido. Foi assim
      // que o offline quebrou antes, com cache.addAll e um .svg que
      // não existia mais.
      .then((cache) => Promise.allSettled(SHELL.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== VERSAO).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const url = new URL(evento.request.url);
  if (evento.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_vercel/")) return;
  // API nunca entra no cache: resposta de /api/ pode trazer dado da
  // pessoa (sincronização) e não pode ficar guardada no aparelho
  // além do que o próprio app guarda de propósito.
  if (url.pathname.startsWith("/api/")) return;

  const ehImagem = /\.(?:png|svg|webp|jpg|jpeg)$/.test(url.pathname);
  if (ehImagem) {
    evento.respondWith(
      caches.match(evento.request).then((emCache) => {
        const rede = fetch(evento.request)
          .then((resposta) => {
            if (resposta.ok) {
              const copia = resposta.clone();
              caches.open(VERSAO).then((cache) => cache.put(evento.request, copia));
            }
            return resposta;
          })
          .catch(() => emCache);
        return emCache || rede;
      }),
    );
    return;
  }

  // Rede primeiro para o app nunca ficar preso numa versão antiga.
  evento.respondWith(
    fetch(evento.request)
      .then((resposta) => {
        if (resposta.ok) {
          const copia = resposta.clone();
          caches.open(VERSAO).then((cache) => cache.put(evento.request, copia));
        }
        return resposta;
      })
      .catch(() =>
        caches.match(evento.request).then((emCache) => {
          if (emCache) return emCache;
          // Só navegação cai para a página inicial; entregar HTML no lugar
          // de um JS/CSS que faltou esconderia o erro e quebraria o app.
          return evento.request.mode === "navigate" ? caches.match("./index.html") : undefined;
        }),
      ),
  );
});
