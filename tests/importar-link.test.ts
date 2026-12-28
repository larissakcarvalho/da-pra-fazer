/**
 * Testes da importação de receita por link (uso pessoal).
 *
 * Nenhuma rede de verdade: a página é HTML simulado, o DNS e a busca do
 * servidor são falsos e injetados, e o armazenamento é um mapa em
 * memória. A função serverless em api/importar-receita.mjs é importada
 * pelo caminho do arquivo porque ela é JavaScript puro fora do
 * tsconfig (ver o cabeçalho dela).
 */
import assert from "node:assert/strict";
import test from "node:test";
import {
  AVISO_USO_PESSOAL,
  CHAVE_RECEITAS_IMPORTADAS,
  combinarReceitasImportadas,
  extrairReceitaDoHtml,
  extrairReceitaDoTexto,
  htmlCartaoReceitaImportada,
  htmlDetalheReceitaImportada,
  htmlFormularioImportarReceita,
  importarReceitaPorLink,
  importarReceitaPorTexto,
  lerReceitasImportadas,
  mapearIngredienteParaCatalogo,
  removerReceitaImportada,
  validarLinkReceita,
  type ArmazenamentoImportadas,
} from "../src/lib/importar-link.js";

/** Forma mínima da função serverless, para o TypeScript conferir o uso. */
interface ResultadoServidor {
  status: number;
  cabecalhos: Record<string, string>;
  corpo: {
    html?: string;
    urlFinal?: string;
    erro?: string;
    mensagem?: string;
    permiteColarTexto?: boolean;
  };
}
interface ModuloApi {
  TAMANHO_MAXIMO_PAGINA_BYTES: number;
  ipEhPublico: (ip: string) => boolean;
  validarUrlPublica: (texto: unknown) => { ok: boolean; url?: URL };
  criarLimitadorDiario: (limite?: number) => {
    registrar: (ip: string, agora?: Date) => { permitido: boolean; restantes: number };
  };
  processarImportacao: (args: Record<string, unknown>) => Promise<ResultadoServidor>;
}

/**
 * Carrega a função serverless. Compilado, este teste mora em dist/tests/
 * (../../api); rodando da fonte, mora em tests/ (../api).
 */
async function carregarApi(): Promise<ModuloApi> {
  for (const relativo of [
    "../../api/importar-receita.mjs",
    "../api/importar-receita.mjs",
  ]) {
    try {
      return (await import(new URL(relativo, import.meta.url).href)) as ModuloApi;
    } catch {
      // Tenta o próximo caminho.
    }
  }
  throw new Error("api/importar-receita.mjs não encontrado");
}

/** localStorage falso, em memória. */
function armazenamentoFalso(): ArmazenamentoImportadas & { dados: Map<string, string> } {
  const dados = new Map<string, string>();
  return {
    dados,
    getItem: (chave) => dados.get(chave) ?? null,
    setItem: (chave, valor) => {
      dados.set(chave, valor);
    },
    removeItem: (chave) => {
      dados.delete(chave);
    },
  };
}

const URL_BOLO = "https://receitas.exemplo.com/bolo-de-cenoura";

/** Página simulada com JSON-LD schema.org/Recipe completo. */
const HTML_JSON_LD = `<!doctype html><html lang="pt-BR"><head>
<title>Bolo de cenoura | Receitas Exemplo</title>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "name": "Página do bolo" },
    {
      "@type": "Recipe",
      "name": "Bolo de cenoura com chocolate",
      "author": { "@type": "Person", "name": "Cozinha da Exemplo" },
      "image": [{ "url": "https://receitas.exemplo.com/bolo.jpg" }],
      "totalTime": "PT1H10M",
      "recipeYield": "8 porções",
      "recipeIngredient": [
        "3 cenouras médias",
        "4 ovos",
        "2 xícaras de açúcar",
        "2 xícaras de farinha de trigo",
        "1 xícara de óleo de soja",
        "1 colher de sopa de fermento em pó",
        "200 g de chocolate meio amargo"
      ],
      "recipeInstructions": [
        { "@type": "HowToStep", "text": "Bata cenoura, ovos, açúcar e óleo no liquidificador." },
        { "@type": "HowToSection", "name": "Massa", "itemListElement": [
          { "@type": "HowToStep", "text": "Misture a farinha e o fermento numa tigela." },
          { "@type": "HowToStep", "text": "Asse a 180 °C por 40 minutos." }
        ]},
        { "@type": "HowToStep", "text": "Derreta o chocolate e cubra o bolo." }
      ]
    }
  ]
}
</script></head><body><h1>Outro título qualquer</h1></body></html>`;

/** Página simulada sem JSON-LD: só títulos e listas. */
const HTML_SEM_JSON_LD = `<!doctype html><html><head>
<meta property="og:title" content="Frango ensopado da casa" />
<meta property="og:site_name" content="Receitas Exemplo" />
</head><body>
<h1>Frango ensopado</h1>
<h2>Ingredientes</h2>
<ul>
  <li>500 g de peito de frango em cubos</li>
  <li>1 cebola picada</li>
  <li>3 dentes de alho</li>
  <li>2 tomates maduros</li>
  <li>Sal a gosto</li>
  <li>1 colher de tempero secreto da vovó</li>
</ul>
<h2>Modo de preparo</h2>
<ol>
  <li>Doure o frango numa panela com um fio de óleo.</li>
  <li>Junte cebola, alho e tomate e refogue por 5 minutos.</li>
  <li>Cubra com água e cozinhe por 25 minutos.</li>
</ol>
<h2>Comentários</h2>
<ul><li>Adorei a receita!</li></ul>
</body></html>`;

/* ------------------------------------------------------------------ */
/* Extração                                                            */
/* ------------------------------------------------------------------ */

test("extrai do JSON-LD: título, ingredientes mapeados, passos, tempo e porções", () => {
  const resultado = extrairReceitaDoHtml(HTML_JSON_LD, URL_BOLO);
  assert.equal(resultado.ok, true);
  if (!resultado.ok) return;
  const { receita } = resultado;
  assert.equal(receita.titulo, "Bolo de cenoura com chocolate");
  assert.equal(receita.origem, "json-ld");
  assert.equal(receita.minutos, 70);
  assert.equal(receita.porcoes, 8);
  assert.equal(receita.fonteNome, "Cozinha da Exemplo");
  assert.equal(receita.imagemUrl, "https://receitas.exemplo.com/bolo.jpg");
  assert.deepEqual(
    receita.ingredientes.map((item) => item.ingredienteId),
    ["cenoura", "ovo", "acucar", "farinha-trigo", "azeite-oleo", "fermento", "chocolate"],
  );
  // HowToSection é achatada na ordem, sem o nome da seção virar passo.
  assert.equal(receita.passos.length, 4);
  assert.match(receita.passos[0] ?? "", /liquidificador/);
  assert.match(receita.passos[3] ?? "", /Derreta o chocolate/);
});

test("sem JSON-LD, lê título e seções da página e ignora comentários", () => {
  const resultado = extrairReceitaDoHtml(HTML_SEM_JSON_LD, URL_BOLO);
  assert.equal(resultado.ok, true);
  if (!resultado.ok) return;
  const { receita } = resultado;
  assert.equal(receita.titulo, "Frango ensopado da casa");
  assert.equal(receita.origem, "pagina");
  assert.equal(receita.fonteNome, "Receitas Exemplo");
  assert.deepEqual(
    receita.ingredientes.map((item) => item.ingredienteId),
    ["peito-frango", "cebola", "alho", "tomate", "sal", undefined],
  );
  assert.equal(receita.passos.length, 3);
  assert.ok(!receita.passos.some((passo) => passo.includes("Adorei")));
});

test("página sem receita legível falha com saída de colar texto", () => {
  const resultado = extrairReceitaDoHtml(
    "<html><head><title>Notícias</title></head><body><h1>Manchete</h1><p>Texto.</p></body></html>",
    URL_BOLO,
  );
  assert.equal(resultado.ok, false);
  if (resultado.ok) return;
  assert.equal(resultado.codigo, "sem-receita");
  assert.match(resultado.mensagem, /cola o texto/i);
});

test("texto colado com seções vira receita, com mapeamento", () => {
  const resultado = extrairReceitaDoTexto(
    [
      "Arroz com frango",
      "",
      "Ingredientes",
      "2 xícaras de arroz",
      "500 g de frango em pedaços",
      "1 cebola picada",
      "",
      "Modo de preparo",
      "Refogue a cebola e doure o frango.",
      "Junte o arroz, cubra com água e cozinhe até secar.",
    ].join("\n"),
  );
  assert.equal(resultado.ok, true);
  if (!resultado.ok) return;
  assert.equal(resultado.receita.titulo, "Arroz com frango");
  assert.equal(resultado.receita.origem, "texto-colado");
  assert.deepEqual(
    resultado.receita.ingredientes.map((item) => item.ingredienteId),
    ["arroz", "frango", "cebola"],
  );
  assert.equal(resultado.receita.passos.length, 2);
});

/* ------------------------------------------------------------------ */
/* Mapeamento para o catálogo                                          */
/* ------------------------------------------------------------------ */

test("mapeamento: termo longo vence o curto e plural casa", () => {
  assert.equal(mapearIngredienteParaCatalogo("1 garrafinha de leite de coco"), "leite-coco");
  assert.equal(mapearIngredienteParaCatalogo("1 lata de leite condensado"), "leite-condensado");
  assert.equal(mapearIngredienteParaCatalogo("500 g de carne moída"), "carne-moida");
  assert.equal(mapearIngredienteParaCatalogo("200 g de queijo mussarela ralado"), "queijo-mussarela");
  assert.equal(mapearIngredienteParaCatalogo("4 cebolas roxas"), "cebola");
  assert.equal(mapearIngredienteParaCatalogo("2 limões espremidos"), "limao");
  assert.equal(mapearIngredienteParaCatalogo("3 batatas-doces cozidas"), "batata-doce");
  assert.equal(mapearIngredienteParaCatalogo("sal e pimenta-do-reino a gosto"), "pimenta-reino");
});

test("mapeamento: ambíguo ou desconhecido não vira chute", () => {
  assert.equal(mapearIngredienteParaCatalogo("1 xícara de farinha"), undefined);
  assert.equal(mapearIngredienteParaCatalogo("queijo a gosto"), undefined);
  assert.equal(mapearIngredienteParaCatalogo("1 colher de tempero secreto"), undefined);
  // Termo negado não conta como ingrediente presente.
  assert.equal(mapearIngredienteParaCatalogo("farinha sem glúten"), undefined);
});

/* ------------------------------------------------------------------ */
/* Coleção pessoal                                                     */
/* ------------------------------------------------------------------ */

test("importar por texto salva na chave própria e relê igual", () => {
  const armazenamento = armazenamentoFalso();
  const resultado = importarReceitaPorTexto(
    "Bolo simples\nIngredientes\n3 ovos\n2 xícaras de farinha de trigo\nModo de preparo\nMisture tudo e asse por 30 minutos.\nSirva morno com café.",
    { armazenamento, agora: new Date("2026-12-28T12:00:00Z") },
  );
  assert.equal(resultado.ok, true);
  if (!resultado.ok) return;
  assert.equal(resultado.jaExistia, false);
  assert.ok(resultado.receita.id.startsWith("importada-"));
  assert.ok(armazenamento.dados.has(CHAVE_RECEITAS_IMPORTADAS));
  const colecao = lerReceitasImportadas(armazenamento);
  assert.equal(colecao.length, 1);
  assert.equal(colecao[0]?.titulo, "Bolo simples");
  assert.equal(removerReceitaImportada(armazenamento, resultado.receita.id), true);
  assert.equal(lerReceitasImportadas(armazenamento).length, 0);
});

test("reimportar o mesmo link atualiza em vez de duplicar", async () => {
  const armazenamento = armazenamentoFalso();
  const buscarFalso = (async () =>
    new Response(JSON.stringify({ html: HTML_JSON_LD, urlFinal: URL_BOLO }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })) as typeof fetch;
  const primeira = await importarReceitaPorLink(`${URL_BOLO}?utm_source=teste`, {
    armazenamento,
    fetchImpl: buscarFalso,
    agora: new Date("2026-12-28T12:00:00Z"),
  });
  const segunda = await importarReceitaPorLink(URL_BOLO, {
    armazenamento,
    fetchImpl: buscarFalso,
    agora: new Date("2026-12-29T12:00:00Z"),
  });
  assert.equal(primeira.ok && segunda.ok, true);
  if (!primeira.ok || !segunda.ok) return;
  assert.equal(segunda.jaExistia, true);
  assert.equal(segunda.receita.id, primeira.receita.id);
  assert.equal(segunda.receita.importadaEm, primeira.receita.importadaEm);
  assert.equal(lerReceitasImportadas(armazenamento).length, 1);
});

test("site que bloqueia degrada para colar texto, sem salvar nada", async () => {
  const armazenamento = armazenamentoFalso();
  const buscarFalso = (async () =>
    new Response(
      JSON.stringify({
        erro: "site-bloqueou",
        mensagem: "Esse site não deixou a gente ler a página.",
        permiteColarTexto: true,
      }),
      { status: 403, headers: { "Content-Type": "application/json" } },
    )) as typeof fetch;
  const resultado = await importarReceitaPorLink(URL_BOLO, {
    armazenamento,
    fetchImpl: buscarFalso,
  });
  assert.equal(resultado.ok, false);
  if (resultado.ok) return;
  assert.equal(resultado.codigo, "site-bloqueou");
  assert.equal(resultado.permiteColarTexto, true);
  assert.equal(lerReceitasImportadas(armazenamento).length, 0);
});

test("link inválido nem chama o servidor", async () => {
  let chamou = false;
  const buscarFalso = (async () => {
    chamou = true;
    return new Response("{}");
  }) as typeof fetch;
  for (const link of ["", "http://localhost:3000/receita", "ftp://exemplo.com/x", "http://192.168.0.1/x"]) {
    const resultado = await importarReceitaPorLink(link, {
      armazenamento: armazenamentoFalso(),
      fetchImpl: buscarFalso,
    });
    assert.equal(resultado.ok, false, link);
  }
  assert.equal(chamou, false);
  // Sem o esquema na frente, completa com https.
  const semEsquema = validarLinkReceita("receitas.exemplo.com/bolo");
  assert.deepEqual(semEsquema, { ok: true, url: "https://receitas.exemplo.com/bolo" });
});

/* ------------------------------------------------------------------ */
/* Matching pessoal                                                    */
/* ------------------------------------------------------------------ */

test("matching pessoal: agora só sem faltante e sem não reconhecido", () => {
  const armazenamento = armazenamentoFalso();
  const importada = importarReceitaPorTexto(
    "Frango ensopado\nIngredientes\n500 g de peito de frango\n1 cebola\n2 tomates\nSal a gosto\nModo de preparo\nDoure o frango com a cebola.\nJunte o tomate e cozinhe 25 minutos.",
    { armazenamento },
  );
  assert.equal(importada.ok, true);
  if (!importada.ok) return;
  const colecao = [importada.receita];

  const agora = combinarReceitasImportadas(
    colecao,
    ["peito-frango", "cebola", "tomate"],
    { assumirBasicosCozinha: true },
  );
  assert.equal(agora[0]?.camada, "agora");
  assert.deepEqual(agora[0]?.basicosAssumidos, ["sal"]);

  const quase = combinarReceitasImportadas(colecao, ["peito-frango", "cebola"], {
    assumirBasicosCozinha: true,
  });
  assert.equal(quase[0]?.camada, "quase-la");
  assert.deepEqual(quase[0]?.faltantes, ["tomate"]);

  const valeComprar = combinarReceitasImportadas(colecao, ["cebola", "tomate"], {
    assumirBasicosCozinha: true,
  });
  assert.equal(valeComprar[0]?.camada, "vale-comprar");
  assert.equal(valeComprar[0]?.principalFaltando, true);

  // Nada marcado aproveitado: fora dos resultados, igual ao catálogo.
  assert.equal(combinarReceitasImportadas(colecao, ["arroz"]).length, 0);
});

test("matching pessoal: não reconhecido segura fora do agora e dieta não promete", () => {
  const armazenamento = armazenamentoFalso();
  const importada = importarReceitaPorTexto(
    "Frango da vovó\nIngredientes\n500 g de peito de frango\n1 colher de tempero secreto da vovó\nModo de preparo\nTempere e doure o frango.\nSirva com arroz branco soltinho.",
    { armazenamento },
  );
  assert.equal(importada.ok, true);
  if (!importada.ok) return;
  const resultados = combinarReceitasImportadas([importada.receita], ["peito-frango"]);
  assert.equal(resultados[0]?.camada, "quase-la");
  assert.match(resultados[0]?.explicacao ?? "", /tempero secreto/);
  // Com dieta ativa e item não reconhecido, não dá para garantir: sai.
  assert.equal(
    combinarReceitasImportadas([importada.receita], ["peito-frango"], {
      dieta: "vegetariano",
    }).length,
    0,
  );
});

/* ------------------------------------------------------------------ */
/* Interface: escape e aviso de uso pessoal                            */
/* ------------------------------------------------------------------ */

test("HTML da interface escapa conteúdo de terceiro e mostra o aviso", () => {
  const armazenamento = armazenamentoFalso();
  const importada = importarReceitaPorTexto(
    '<script>alert("x")</script> Bolo\nIngredientes\n3 ovos\n2 xícaras de açúcar\nModo de preparo\nMisture <b>tudo</b> e asse.\nSirva em seguida, ainda morno.',
    { armazenamento },
  );
  assert.equal(importada.ok, true);
  if (!importada.ok) return;
  const cartao = htmlCartaoReceitaImportada(importada.receita);
  const detalhe = htmlDetalheReceitaImportada(importada.receita);
  assert.ok(!cartao.includes("<script>"));
  assert.ok(!detalhe.includes("<b>tudo</b>"));
  assert.match(detalhe, /&lt;b&gt;tudo&lt;\/b&gt;/);
  assert.ok(detalhe.includes(AVISO_USO_PESSOAL));
  const formulario = htmlFormularioImportarReceita();
  assert.ok(formulario.includes('id="importar-link"'));
  assert.ok(formulario.includes('id="importar-texto"'));
  assert.ok(formulario.includes(AVISO_USO_PESSOAL));
});

/* ------------------------------------------------------------------ */
/* Servidor: SSRF e degradação                                         */
/* ------------------------------------------------------------------ */

test("servidor: só IP público passa na conferência", async () => {
  const api = await carregarApi();
  for (const ip of ["8.8.8.8", "1.1.1.1", "2606:4700:4700::1111"]) {
    assert.equal(api.ipEhPublico(ip), true, ip);
  }
  for (const ip of [
    "127.0.0.1", "10.0.0.5", "172.16.0.1", "172.31.255.255", "192.168.1.1",
    "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "255.255.255.255",
    "::1", "::", "fe80::1", "fd00::1", "fc00::1", "ff02::1",
    "::ffff:127.0.0.1", "::ffff:192.168.0.1", "2001:db8::1", "não-é-ip",
  ]) {
    assert.equal(api.ipEhPublico(ip), false, ip);
  }
});

test("servidor: forma do link barra esquema, porta, senha e nome local", async () => {
  const api = await carregarApi();
  assert.equal(api.validarUrlPublica("https://receitas.exemplo.com/bolo").ok, true);
  for (const link of [
    "file:///etc/passwd",
    "gopher://exemplo.com/x",
    "https://usuario:senha@exemplo.com/x",
    "https://exemplo.com:8443/x",
    "http://localhost/x",
    "http://intranet/x",
    "http://servidor.local/x",
    "http://192.168.0.1/x",
    "http://[::1]/x",
    "não é link",
    "",
  ]) {
    assert.equal(api.validarUrlPublica(link).ok, false, link);
  }
});

/** Busca falsa que devolve a página simulada e anota os destinos. */
function buscaFalsa(respostas: Record<string, { status: number; cabecalhos?: Record<string, string>; corpo?: string }>) {
  const destinos: string[] = [];
  const buscarPagina = async (url: URL) => {
    destinos.push(url.toString());
    const resposta = respostas[url.toString()] ?? { status: 404, corpo: "" };
    return {
      status: resposta.status,
      cabecalhos: resposta.cabecalhos ?? { "content-type": "text/html; charset=utf-8" },
      corpo: resposta.corpo ?? "",
    };
  };
  return { buscarPagina, destinos };
}

const dnsPublico = async () => ["93.184.216.34"];

test("servidor: busca página pública e devolve HTML com URL final", async () => {
  const api = await carregarApi();
  const { buscarPagina, destinos } = buscaFalsa({
    [URL_BOLO]: { status: 200, corpo: HTML_JSON_LD },
  });
  const resultado = await api.processarImportacao({
    metodo: "POST",
    ip: "203.0.113.9",
    corpo: { url: URL_BOLO },
    resolverDns: dnsPublico,
    buscarPagina,
    limitador: api.criarLimitadorDiario(30),
  });
  assert.equal(resultado.status, 200);
  assert.equal(resultado.corpo.urlFinal, URL_BOLO);
  assert.match(resultado.corpo.html ?? "", /Bolo de cenoura/);
  assert.deepEqual(destinos, [URL_BOLO]);
});

test("servidor: nome que resolve para IP privado é barrado sem buscar", async () => {
  const api = await carregarApi();
  const { buscarPagina, destinos } = buscaFalsa({});
  for (const enderecos of [["127.0.0.1"], ["93.184.216.34", "10.0.0.1"], ["169.254.169.254"], []]) {
    const resultado = await api.processarImportacao({
      metodo: "POST",
      ip: "203.0.113.9",
      corpo: { url: "https://receitas.exemplo.com/bolo" },
      resolverDns: async () => enderecos,
      buscarPagina,
      limitador: api.criarLimitadorDiario(30),
    });
    assert.equal(resultado.status, 400, enderecos.join(","));
    assert.equal(resultado.corpo.erro, "link-invalido");
  }
  assert.deepEqual(destinos, []);
});

test("servidor: redirecionamento para rede interna é barrado no salto", async () => {
  const api = await carregarApi();
  const { buscarPagina, destinos } = buscaFalsa({
    [URL_BOLO]: {
      status: 302,
      cabecalhos: { location: "http://interno.exemplo.com/admin" },
    },
  });
  const resolverDns = async (hospedeiro: string) =>
    hospedeiro.startsWith("interno") ? ["192.168.0.10"] : ["93.184.216.34"];
  const resultado = await api.processarImportacao({
    metodo: "POST",
    ip: "203.0.113.9",
    corpo: { url: URL_BOLO },
    resolverDns,
    buscarPagina,
    limitador: api.criarLimitadorDiario(30),
  });
  assert.equal(resultado.status, 400);
  assert.deepEqual(destinos, [URL_BOLO]);
});

test("servidor: bloqueio, não-HTML, página gigante e limite degradam com mensagem", async () => {
  const api = await carregarApi();

  const bloqueado = buscaFalsa({ [URL_BOLO]: { status: 403, corpo: "proibido" } });
  const resultadoBloqueio = await api.processarImportacao({
    metodo: "POST", ip: "203.0.113.9", corpo: { url: URL_BOLO },
    resolverDns: dnsPublico, buscarPagina: bloqueado.buscarPagina,
    limitador: api.criarLimitadorDiario(30),
  });
  assert.equal(resultadoBloqueio.corpo.erro, "site-bloqueou");
  assert.equal(resultadoBloqueio.corpo.permiteColarTexto, true);
  assert.match(resultadoBloqueio.corpo.mensagem ?? "", /cola/i);

  const pdf = buscaFalsa({
    [URL_BOLO]: { status: 200, cabecalhos: { "content-type": "application/pdf" }, corpo: "%PDF" },
  });
  const resultadoPdf = await api.processarImportacao({
    metodo: "POST", ip: "203.0.113.9", corpo: { url: URL_BOLO },
    resolverDns: dnsPublico, buscarPagina: pdf.buscarPagina,
    limitador: api.criarLimitadorDiario(30),
  });
  assert.equal(resultadoPdf.corpo.erro, "nao-e-pagina");

  const gigante = buscaFalsa({
    [URL_BOLO]: { status: 200, corpo: "a".repeat(api.TAMANHO_MAXIMO_PAGINA_BYTES + 1) },
  });
  const resultadoGigante = await api.processarImportacao({
    metodo: "POST", ip: "203.0.113.9", corpo: { url: URL_BOLO },
    resolverDns: dnsPublico, buscarPagina: gigante.buscarPagina,
    limitador: api.criarLimitadorDiario(30),
  });
  assert.equal(resultadoGigante.corpo.erro, "pagina-grande");

  const limitador = api.criarLimitadorDiario(1);
  const ok = buscaFalsa({ [URL_BOLO]: { status: 200, corpo: HTML_JSON_LD } });
  const args = {
    metodo: "POST", ip: "203.0.113.9", corpo: { url: URL_BOLO },
    resolverDns: dnsPublico, buscarPagina: ok.buscarPagina, limitador,
  };
  assert.equal((await api.processarImportacao(args)).status, 200);
  const estourado = await api.processarImportacao(args);
  assert.equal(estourado.status, 429);
  assert.equal(estourado.corpo.erro, "limite-diario");
  assert.equal(estourado.corpo.permiteColarTexto, true);
});

test("coleção cheia e cota estourada falham sem apagar o que já existe", () => {
  const cheia = armazenamentoFalso();
  const muitas = Array.from({ length: 100 }, (_, indice) => ({
    id: `importada-${indice}`,
    titulo: `Receita ${indice}`,
    ingredientes: [
      { texto: "3 ovos", ingredienteId: "ovo" },
      { texto: "1 cebola", ingredienteId: "cebola" },
    ],
    passos: ["Misture tudo.", "Asse e sirva."],
    origem: "texto-colado",
    importadaEm: "2026-12-28T12:00:00.000Z",
  }));
  cheia.setItem(CHAVE_RECEITAS_IMPORTADAS, JSON.stringify(muitas));
  const resultadoCheia = importarReceitaPorTexto(
    "Outra receita\nIngredientes\n3 ovos\n1 cebola\nModo de preparo\nMisture tudo com calma.\nAsse e sirva em seguida.",
    { armazenamento: cheia },
  );
  assert.equal(resultadoCheia.ok, false);
  if (!resultadoCheia.ok) assert.equal(resultadoCheia.codigo, "colecao-cheia");
  assert.equal(lerReceitasImportadas(cheia).length, 100);

  const semEspaco: ArmazenamentoImportadas = {
    getItem: () => null,
    setItem: () => {
      throw new Error("QuotaExceededError");
    },
    removeItem: () => {},
  };
  const resultadoCota = importarReceitaPorTexto(
    "Bolo\nIngredientes\n3 ovos\n2 xícaras de açúcar\nModo de preparo\nMisture tudo com calma.\nAsse e sirva em seguida.",
    { armazenamento: semEspaco },
  );
  assert.equal(resultadoCota.ok, false);
  if (!resultadoCota.ok) assert.equal(resultadoCota.codigo, "armazenamento");

  const corrompido = armazenamentoFalso();
  corrompido.setItem(CHAVE_RECEITAS_IMPORTADAS, "{não é json");
  assert.deepEqual(lerReceitasImportadas(corrompido), []);
});

test("sem rede na importação por link, degrada para colar texto", async () => {
  const buscarFalso = (async () => {
    throw new Error("sem rede");
  }) as typeof fetch;
  const resultado = await importarReceitaPorLink(URL_BOLO, {
    armazenamento: armazenamentoFalso(),
    fetchImpl: buscarFalso,
  });
  assert.equal(resultado.ok, false);
  if (resultado.ok) return;
  assert.equal(resultado.codigo, "indisponivel");
  assert.equal(resultado.permiteColarTexto, true);
});
