// Copia os arquivos estáticos para dist depois da compilação TypeScript.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
await mkdir("dist/assets", { recursive: true });
await cp("index.html", "dist/index.html");
await cp("src/styles.css", "dist/styles.css");
await cp("manifest.webmanifest", "dist/manifest.webmanifest");
await cp("src/pares.css", "dist/pares.css");
// SEO básico: robots vai para a raiz do site publicado. O sitemap é
// gerado no fim deste script, com a página inicial, o índice de pares e
// uma URL por par de ingredientes (o sitemap.xml do repositório é só a
// referência mínima; o publicado é o gerado aqui).
await cp("robots.txt", "dist/robots.txt");
await cp("sw.js", "dist/sw.js");
for (const arquivo of [
  "logo.svg",
  "ingredientes.jpg",
  "og.png",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "apple-touch-icon.png",
]) {
  await cp(`assets/${arquivo}`, `dist/assets/${arquivo}`);
}
// Fotos ilustrativas por categoria de receita. No repositório elas ficam
// versionadas em base64 (assets/receitas/*.webp.b64) e o build restaura o
// WebP real em dist/assets/receitas/. O service worker não pré-cacheia
// essas fotos (~1,7 MB); elas entram no cache em uso, então precisam estar
// no dist para serem servidas.
await mkdir("dist/assets/receitas", { recursive: true });
for (const arquivo of await readdir("assets/receitas")) {
  if (arquivo.endsWith(".webp.b64")) {
    const base64 = await readFile(`assets/receitas/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/receitas/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".webp")) {
    await cp(`assets/receitas/${arquivo}`, `dist/assets/receitas/${arquivo}`);
  }
}
// Fotos próprias por prato (assets/pratos/<id-da-receita>.webp), mesmo
// esquema das de categoria: versionadas em base64 (.webp.b64) e restauradas
// em dist/assets/pratos/. Geradas em lotes por culinária; receita sem foto
// própria usa a foto da categoria (fallback em src/lib/recipe-image.ts).
await mkdir("dist/assets/pratos", { recursive: true });
for (const arquivo of await readdir("assets/pratos").catch(() => [])) {
  if (arquivo.endsWith(".webp.b64")) {
    const base64 = await readFile(`assets/pratos/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/pratos/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".webp")) {
    await cp(`assets/pratos/${arquivo}`, `dist/assets/pratos/${arquivo}`);
  }
}
// Fonte display hospedada no próprio site (assets/fontes/*.woff2.b64,
// mesmo esquema base64 das fotos): abrir o app não carrega recurso do
// Google nem de terceiros. O @font-face fica em src/styles.css.
await mkdir("dist/assets/fontes", { recursive: true });
for (const arquivo of await readdir("assets/fontes").catch(() => [])) {
  if (arquivo.endsWith(".woff2.b64")) {
    const base64 = await readFile(`assets/fontes/${arquivo}`, "utf8");
    const destino = arquivo.replace(/\.b64$/, "");
    await writeFile(
      `dist/assets/fontes/${destino}`,
      Buffer.from(base64.replace(/\s/g, ""), "base64"),
    );
  } else if (arquivo.endsWith(".woff2")) {
    await cp(`assets/fontes/${arquivo}`, `dist/assets/fontes/${arquivo}`);
  }
}

// Páginas compartilháveis por par de ingredientes
// (/o-que-fazer-com/frango-e-ovo/): HTML estático gerado dos dados já
// compilados em dist/src, para cada URL funcionar ao vivo sem rota nova
// no app e sem quebrar offline/PWA. Só entra par com pelo menos 2
// receitas reais que usam os dois itens como essenciais (src/lib/pares.ts
// guarda a regra); o sitemap publicado sai daqui, completo.
const { RECEITAS } = await import(new URL("../dist/src/data/recipes.js", import.meta.url));
const { INGREDIENTES, INGREDIENTE_POR_ID } = await import(
  new URL("../dist/src/data/ingredients.js", import.meta.url)
);
const { gerarPares, linkAppComIngredientes, nomeCurtoIngrediente } = await import(
  new URL("../dist/src/lib/pares.js", import.meta.url)
);
const ORIGEM = "https://da-pra-fazer-two.vercel.app";
const esc = (texto) =>
  String(texto).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pares = gerarPares(RECEITAS, INGREDIENTES);
await rm("dist/o-que-fazer-com", { recursive: true, force: true });
await mkdir("dist/o-que-fazer-com", { recursive: true });

const cabecalho = ({ titulo, descricao, caminho }) => `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(descricao)}" />
    <meta name="author" content="Larissa Carvalho" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${ORIGEM}${caminho}" />
    <meta name="theme-color" content="#17663A" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Dá pra Fazer" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:url" content="${ORIGEM}${caminho}" />
    <meta property="og:title" content="${esc(titulo)}" />
    <meta property="og:description" content="${esc(descricao)}" />
    <meta property="og:image" content="${ORIGEM}/assets/og.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(titulo)}" />
    <meta name="twitter:description" content="${esc(descricao)}" />
    <meta name="twitter:image" content="${ORIGEM}/assets/og.png" />
    <link rel="icon" href="/assets/logo.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/pares.css" />
  </head>
  <body>
    <main class="pagina">
      <a class="marca" href="/">Dá pra Fazer</a>`;

const rodape = `
      <footer class="rodape">
        <p><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong>
        Receitas rápidas com o que você já tem em casa, sem cadastro.
        <a href="/o-que-fazer-com/">Outros pares de ingredientes</a> ·
        <a href="/">Abrir o aplicativo</a></p>
      </footer>
    </main>
  </body>
</html>
`;

for (const par of pares) {
  const caminho = `/o-que-fazer-com/${par.slug}/`;
  const total = par.receitas.length;
  const titulo = `${par.pergunta} ${total} receitas rápidas | Dá pra Fazer`;
  const descricao = `Tem ${par.nomes[0]} e ${par.nomes[1]} em casa? ${total} receitas rápidas que usam os dois de verdade, com o que mais cada uma pede. Sem cadastro.`;
  const linkApp = linkAppComIngredientes(par.ids);
  const itens = par.receitas.map((receita) => {
    const outros = receita.ingredientes
      .filter((item) => item.essencial && !par.ids.includes(item.ingredienteId))
      .map((item) => nomeCurtoIngrediente(INGREDIENTE_POR_ID.get(item.ingredienteId)));
    const tambemPede = outros.length
      ? `Também pede: ${outros.join(", ")}.`
      : "Só os dois itens e os básicos de cozinha (sal, óleo, alho e cebola).";
    return `        <li class="receita">
          <h2><a href="${linkApp}#receita=${receita.id}">${esc(receita.titulo)}</a></h2>
          <p class="meta">${receita.minutos} min · ${receita.porcoes} porções · ≈${receita.caloriasEstimadas} kcal por porção (estimativa)</p>
          <p class="tambem-pede">${esc(tambemPede)}</p>
        </li>`;
  }).join("\n");
  const relacionados = pares
    .filter((outro) => outro.slug !== par.slug
      && outro.ids.some((id) => par.ids.includes(id)))
    .slice(0, 8)
    .map((outro) => `          <li><a href="/o-que-fazer-com/${outro.slug}/">${esc(outro.pergunta)}</a></li>`)
    .join("\n");
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: par.pergunta,
    numberOfItems: total,
    itemListElement: par.receitas.map((receita, indice) => ({
      "@type": "ListItem",
      position: indice + 1,
      name: receita.titulo,
      url: `${ORIGEM}${linkApp}#receita=${receita.id}`,
    })),
  }).replace(/</g, "\\u003c");
  const html = `${cabecalho({ titulo, descricao, caminho })}
      <h1>${esc(par.pergunta)}</h1>
      <p class="intro">Você tem ${esc(par.nomes[0])} e ${esc(par.nomes[1])} em casa?
      Dá pra fazer ${total} ${total === 1 ? "receita" : "receitas"} rápidas que usam os dois
      itens de verdade. Abaixo está o que mais cada uma pede, para você conferir
      a geladeira antes de escolher.</p>
      <p><a class="botao" href="${linkApp}">Ver no app com ${esc(par.nomes[0])} e ${esc(par.nomes[1])} marcados</a></p>
      <ul class="receitas">
${itens}
      </ul>
      <section class="relacionados">
        <h2>Outras combinações com o que você tem</h2>
        <ul>
${relacionados}
        </ul>
      </section>
      <script type="application/ld+json">${jsonLd}</script>${rodape}`;
  await mkdir(`dist/o-que-fazer-com/${par.slug}`, { recursive: true });
  await writeFile(`dist/o-que-fazer-com/${par.slug}/index.html`, html);
}

// Índice dos pares: porta de entrada para quem chegou sem saber o par.
const listaIndice = pares
  .map((par) => `        <li><a href="/o-que-fazer-com/${par.slug}/">${esc(par.pergunta)}</a> (${par.receitas.length} receitas)</li>`)
  .join("\n");
const htmlIndice = `${cabecalho({
  titulo: "O que fazer com o que tem em casa? Pares de ingredientes | Dá pra Fazer",
  descricao: `Combinações de dois ingredientes com receitas rápidas de verdade: ${pares.length} pares, cada um com pelo menos 2 receitas que usam os dois itens. Sem cadastro.`,
  caminho: "/o-que-fazer-com/",
})}
      <h1>O que fazer com o que tem em casa?</h1>
      <p class="intro">Escolha dois ingredientes que você já tem: cada combinação
      abaixo tem pelo menos 2 receitas rápidas que usam os dois itens de verdade,
      com o que mais cada uma pede. Ou abra o app e marque tudo o que tem na geladeira.</p>
      <p><a class="botao" href="/">Abrir o aplicativo</a></p>
      <ul class="lista-pares">
${listaIndice}
      </ul>${rodape}`;
await writeFile("dist/o-que-fazer-com/index.html", htmlIndice);

// Sitemap publicado: página inicial, índice e um URL por par.
const urlsSitemap = [
  { caminho: "/", prioridade: "1.0", frequencia: "weekly" },
  { caminho: "/o-que-fazer-com/", prioridade: "0.8", frequencia: "weekly" },
  ...pares.map((par) => ({
    caminho: `/o-que-fazer-com/${par.slug}/`,
    prioridade: "0.6",
    frequencia: "monthly",
  })),
];
await writeFile(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<!-- Gerado no build (scripts/build.mjs): página inicial, índice de pares
     e uma URL por par de ingredientes com receitas reais. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsSitemap.map((url) => `  <url>
    <loc>${ORIGEM}${url.caminho}</loc>
    <changefreq>${url.frequencia}</changefreq>
    <priority>${url.prioridade}</priority>
  </url>`).join("\n")}
</urlset>
`,
);
console.log(`Páginas de pares geradas: ${pares.length} pares + índice, sitemap com ${urlsSitemap.length} URLs.`);
console.log("Build pronto em dist/");
