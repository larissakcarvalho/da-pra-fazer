/**
 * Service worker do Dá pra Fazer.
 *
 * Estratégia segura para não prender ninguém numa versão velha:
 * - HTML e JS/CSS do app: rede primeiro; cache só como reserva offline.
 * - Imagens e ícones próprios: cache primeiro, atualizando em segundo plano.
 * - Nada de terceiros (fontes, analytics) é interceptado.
 * Ao publicar uma versão nova, incremente VERSAO para limpar caches antigos.
 */
const VERSAO = "dpf-v1";
const SHELL = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./assets/logo.svg",
  "./assets/ingredientes.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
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
      .catch(() => caches.match(evento.request).then((emCache) => emCache || caches.match("./index.html"))),
  );
});
