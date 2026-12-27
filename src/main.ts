/**
 * Interface do Dá pra Fazer.
 *
 * Fluxo em etapas, cada uma na sua tela: ingredientes, o que quer agora,
 * dieta/restrições/fitness e resultados. Nada vem pré-selecionado.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "./data/ingredients.js";
import { RECEITAS } from "./data/recipes.js";
import { combinarReceitas } from "./lib/matching.js";
import { registrarEvento } from "./lib/analytics.js";
import type { Diet, FitnessGoal, Meal, Recipe, Restriction, SearchFilters, SelectedIngredient } from "./types.js";

type Aba = "receitas" | "favoritas" | "lista" | "mais";
const app = document.querySelector<HTMLDivElement>("#app")!;
const selecionados = new Map<string, SelectedIngredient>();
const filtros: SearchFilters = { restricoes: [] };
let aba: Aba = "receitas";
let etapa = 1;
let receitaAberta: Recipe | undefined;
let passoAtual = 0;
let busca = "";
let mensagem = "";
let fotoUrl = "";
/** Feedback "Contar como foi": tipo escolhido e texto livre opcional. */
let feedbackTipo = "";
let feedbackTexto = "";
let feedbackMensagem = "";
const timers: number[] = [];

const ler = <T>(chave: string, padrao: T): T => {
  try { return JSON.parse(localStorage.getItem(chave) ?? "null") ?? padrao; } catch { return padrao; }
};
const salvar = (chave: string, valor: unknown) => localStorage.setItem(chave, JSON.stringify(valor));
let favoritas = new Set<string>(ler<string[]>("dpf-favoritas", []));
let listaCompras = ler<string[]>("dpf-lista", []);
let validacoes = ler<unknown[]>("dpf-validacoes", []);
let semana = ler<string[]>("dpf-semana", []);

const esc = (texto: string) => texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const nomeIngrediente = (id: string) => INGREDIENTE_POR_ID.get(id)?.nome ?? id;
const chip = (acao: string, valor: string, rotulo: string, ativo: boolean) =>
  `<button class="chip" data-acao="${acao}" data-valor="${esc(valor)}" aria-pressed="${ativo}">${esc(rotulo)}</button>`;


const iconeAba = (id: Aba): string => {
  const caminhos: Record<Aba, string> = {
    receitas: '<path d="M7 13.5A4.5 4.5 0 1 1 8.6 5a5 5 0 0 1 6.8 0A4.5 4.5 0 1 1 17 13.5V18H7v-4.5Z"/><path d="M7 21h10"/>',
    favoritas: '<path d="M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z"/>',
    lista: '<path d="M5 9h14l-1.3 10.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5 9Z"/><path d="m8.5 9 3-5.5a1.7 1.7 0 0 1 3 0l3 5.5"/><path d="M9.5 13v3.5M14.5 13v3.5"/>',
    mais: '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
  };
  return `<svg class="aba-icone" viewBox="0 0 24 24" aria-hidden="true">${caminhos[id]}</svg>`;
};

function cabecalho(): string {
  const abas: [Aba, string][] = [["receitas", "Receitas"], ["favoritas", "Favoritas"], ["lista", "Lista"], ["mais", "Mais"]];
  return `<header class="topo">
  <div class="marca"><strong>Dá pra Fazer</strong></div>
  <nav class="abas" aria-label="Áreas do aplicativo">${abas.map(([id, rotulo]) =>
    `<button data-acao="aba" data-valor="${id}" aria-current="${aba === id ? "page" : "false"}">${iconeAba(id)}<span>${rotulo}</span></button>`).join("")}</nav></header>`;
}

function barraAcao(texto: string, botao: string, acao = "avancar", voltar = false): string {
  return `<div class="barra-acao">${voltar ? `<button class="barra-voltar" data-acao="voltar"><span aria-hidden="true">←</span> Voltar</button>` : `<p>${texto}</p>`}
  <button class="botao laranja cta" data-acao="${acao}">${botao}</button></div>`;
}

function rodape(): string {
  // Rodapé centralizado dos prints: autoria em destaque e linha cinza abaixo.
  return `<footer><p class="rodape-autoria"><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong></p>
  <p>Projeto, textos e receitas originais de autoria de Larissa Carvalho.
  Código sob licença MIT; textos, receitas e documentação originais sob CC BY 4.0.
  Materiais de terceiros, quando existirem, ficam separados e não são declarados como dela.</p></footer>`;
}

/** Cabeçalho de página das áreas Favoritas, Lista e Mais, como nos prints. */
function paginaCabeca(titulo: string, subtitulo?: string): string {
  return `<div class="pagina-cabeca"><h2>${titulo}</h2>${subtitulo ? `<p>${subtitulo}</p>` : ""}</div>`;
}

/** Card vazio tracejado com a ilustração gastronômica própria do projeto. */
function cardVazio(titulo: string, texto: string, botao = ""): string {
  return `<div class="card-vazio">
  <div class="card-vazio-arte"><img src="./assets/ingredientes.svg" alt="Ilustração de tomate, ovo frito, tigela de macarrão, cenoura, queijo, limão e pimenta" /></div>
  <h3>${titulo}</h3><p>${texto}</p>${botao}</div>`;
}

function hero(): string {
  // Hero do design aprovado: verde grande e arredondado, texto curto e
  // informal, pílulas coloridas e ilustração própria de ingredientes.
  const estado = selecionados.size
    ? `${selecionados.size} ${selecionados.size === 1 ? "ingrediente marcado" : "ingredientes marcados"}`
    : "Nenhum ingrediente marcado ainda";
  return `<section class="hero">
    <p class="hero-frase"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M6 10h12M9 6.5v1.5M9 13v2.5"/></svg><span>Chegou em casa e não fez compras?</span></p>
    <h1>O que tem<br />aí <em>hoje?</em></h1>
    <p class="hero-sub">Marca os 4 ou 5 itens da geladeira. A gente monta o resto — sem compras, sem complicar.</p>
    <ul class="hero-pilulas">
      <li class="pilula-laranja">Sem cadastro</li>
      <li class="pilula-creme">Quase tudo em até 30 min</li>
      <li class="pilula-verde">${RECEITAS.length} receitas do Brasil e do mundo</li>
    </ul>
    <p class="hero-estado" role="status">${estado}</p>
  </section>`;
}

function indicadorEtapas(): string {
  // Pílulas de etapas no topo, como no design aprovado.
  const nomes = ["Itens", "Agora", "Dieta", "Receitas"];
  const completos = ["Ingredientes", "O que quer agora", "Dieta e fitness", "Receitas"];
  return `<ol class="etapas" aria-label="Progresso: etapa ${etapa} de 4, ${completos[etapa - 1]}">${nomes.map((nome, i) => {
    const estado = etapa === i + 1 ? "atual" : etapa > i + 1 ? "feita" : "";
    return `<li class="${estado}" ${etapa === i + 1 ? 'aria-current="step"' : ""}>${etapa > i + 1 ? `✓ ${nome}` : `${i + 1}. ${nome}`}</li>`;
  }).join("")}</ol>
  ${selecionados.size ? `<div class="resumo"><span class="resumo-titulo">Você marcou</span>
    <div class="resumo-chips">${[...selecionados.keys()].map((id) =>
      `<button class="resumo-chip" data-acao="ingrediente" data-valor="${id}" aria-label="Remover ${esc(nomeIngrediente(id))}">${esc(nomeIngrediente(id))} <span aria-hidden="true">×</span></button>`).join("")}</div>
    <button class="resumo-limpar" data-acao="limpar">Limpar</button></div>` : ""}`;
}

function etapaIngredientes(): string {
  const categorias = ["geladeira-e-freezer", "hortifruti", "despensa", "temperos"];
  const ordemGeladeira = ["ovo", "frango", "carne", "carne-moida", "peixe", "sardinha", "atum", "presunto", "linguica", "queijo-mussarela", "queijo-coalho", "requeijao", "leite", "creme-de-leite", "manteiga", "camarao", "sururu", "bacalhau", "carne-de-sol", "bacon", "queijo-parmesao", "iogurte", "tambaqui", "pacu", "leite-condensado"];
  const ordenar = (itens: typeof INGREDIENTES) => [...itens].sort((a, b) => {
    const pa = ordemGeladeira.indexOf(a.id); const pb = ordemGeladeira.indexOf(b.id);
    return (pa === -1 ? 999 : pa) - (pb === -1 ? 999 : pb);
  });
  const termo = normalizarTexto(busca);
  const visiveis = INGREDIENTES.filter((i) => !termo || normalizarTexto(`${i.nome} ${(i.sinonimos ?? []).join(" ")}`).includes(termo));
  return `${indicadorEtapas()}${hero()}<section class="ingredientes-secao">
  <div class="painel-cabeca ingredientes-cabeca"><h2>Marca o que tem em casa</h2></div>
  <div class="busca">
    <svg class="busca-icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
    <input id="busca" type="search" placeholder="Digita: tomate, frango, cuscuz…" value="${esc(busca)}" aria-label="Buscar ingrediente" autocomplete="off" />
  </div>
  <div class="busca-acoes">
    <button class="botao" data-acao="voz"><span aria-hidden="true">🎙</span> Falar itens</button>
    <label class="botao claro" for="foto"><span aria-hidden="true">📷</span> Foto geladeira</label><input id="foto" type="file" accept="image/*" hidden />
  </div>
  ${fotoUrl ? `<div class="aviso foto-aviso"><img src="${fotoUrl}" alt="Foto enviada para conferência" />
  <p>Confira a foto e marque abaixo os itens que você reconhece. Nada é aplicado sem sua confirmação.</p></div>` : ""}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <p class="ingredientes-nota">Só conta o que você marcar aqui — nada vem pré-selecionado.</p>
  ${visiveis.length ? categorias.map((categoria) => {
    const itens = ordenar(visiveis.filter((i) => i.categoria === categoria));
    if (!itens.length) return "";
    const totalCategoria = INGREDIENTES.filter((i) => i.categoria === categoria).length;
    const rotulo = categoria === "geladeira-e-freezer" ? "Geladeira e freezer" : categoria[0]!.toUpperCase() + categoria.slice(1);
    return `<div class="categoria-bloco">
    <h3 class="categoria"><span>${rotulo}</span><span class="categoria-conta">${totalCategoria}</span></h3>
    <div class="chips ingredientes-chips">${itens.map((i) => chip("ingrediente", i.id, i.nome, selecionados.has(i.id))).join("")}</div></div>`;
  }).join("") : `<div class="vazio">
    <p><strong>Nada com esse nome por aqui.</strong><br />Tenta outro termo ou limpa a busca pra ver tudo.</p></div>`}
  ${selecionados.size ? `<div class="quantidades"><h3>Quantidade e validade</h3>
  <p class="quantidades-dica">Opcional: ajuda a acertar a porção e a salvar o que vai vencer.</p>
  ${[...selecionados.values()].map((item) => `
    <div class="quantidade-item"><strong>${esc(nomeIngrediente(item.ingredienteId))}</strong>
    <label class="quantidade-campo"><span>Qtd. aprox.</span>
      <input type="number" min="0" step="any" inputmode="decimal" placeholder="—" data-quantidade="${item.ingredienteId}" value="${item.quantidadeAproximada ?? ""}" /></label>
    <label class="vencer"><input type="checkbox" data-vencer="${item.ingredienteId}" ${item.usarPrimeiro ? "checked" : ""} />
      <span>Usar primeiro, vai vencer</span></label></div>`).join("")}</div>` : ""}
  </section>
  ${barraAcao("Marca o que<br />tem aí", "Continuar: o que quero agora")}`;
}

function etapaAgora(): string {
  const refeicoes: [Meal, string][] = [["cafe-da-manha", "☕ Café da manhã"], ["almoco", "🍽 Almoço"], ["lanche", "🥪 Lanche"], ["janta", "🌙 Janta"], ["doce", "🍮 Doce"]];
  const culinarias = [...new Set(RECEITAS.map((r) => r.culinaria))].sort();
  const ufs = [...new Set(RECEITAS.map((r) => r.uf).filter(Boolean))].sort();
  return `${indicadorEtapas()}<section class="painel">
  <div class="painel-cabeca"><h2>O que quer agora?</h2>
  <p>Tudo opcional. Se não escolher nada, a gente mostra o que combina com seus itens.</p></div>
  <div class="grupo"><h3>Refeição</h3><div class="chips">${refeicoes.map(([id, rotulo]) => chip("refeicao", id, rotulo, filtros.refeicao === id)).join("")}</div></div>
  <div class="grupo"><h3>Pressa e praticidade</h3><div class="chips">
  ${chip("tempo", "15", "⏱ Só 15 minutos", filtros.minutosMaximos === 15)}
  ${chip("tempo", "30", "⏱ Até 30 minutos", filtros.minutosMaximos === 30)}
  ${chip("panela", "1", "🍳 Uma panela só", Boolean(filtros.umaPanelaSo))}
  ${chip("surpresa", "1", "🔀 Não sei o que quero", false)}</div></div>
  <div class="grupo selecoes">
  <label class="campo"><span>Culinária</span><select id="culinaria"><option value="">Todas</option>${culinarias.map((c) =>
    `<option ${filtros.culinaria === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
  <label class="campo"><span>Estado brasileiro</span><select id="uf"><option value="">Todos</option>${ufs.map((uf) =>
    `<option ${filtros.uf === uf ? "selected" : ""}>${uf}</option>`).join("")}</select></label></div>
  </section>${barraAcao("Escolhe do<br />seu jeito", "Continuar: dieta e fitness", "avancar", true)}`;
}

function etapaDieta(): string {
  const dietas: [Diet, string][] = [["vegetariano", "🥦 Vegetariano"], ["vegano", "🌱 Vegano"], ["pescetariano", "🐟 Pescetariano"]];
  const restricoes: [Restriction, string][] = [["sem-gluten", "🌾 Sem glúten"], ["sem-leite", "🥛 Sem leite"], ["sem-lactose", "🧀 Sem lactose"], ["sem-ovo", "🥚 Sem ovo"], ["sem-acucar", "🍬 Sem açúcar"]];
  const fitness: [FitnessGoal, string][] = [["emagrecer", "🔥 Emagrecer"], ["ganhar-massa", "💪 Ganhar massa"], ["comer-melhor", "🥗 Comer melhor"]];
  return `${indicadorEtapas()}<section class="painel">
  <div class="painel-cabeca"><h2>Dieta, restrições e fitness</h2>
  <p>Tudo opcional e combinável. Ícone sempre com texto, pra ninguém precisar adivinhar.</p></div>
  <div class="grupo"><h3>Dieta</h3><div class="chips">${dietas.map(([id, r]) => chip("dieta", id, r, filtros.dieta === id)).join("")}</div></div>
  <div class="grupo"><h3>Restrições</h3><div class="chips">${restricoes.map(([id, r]) => chip("restricao", id, r, filtros.restricoes.includes(id))).join("")}</div></div>
  <div class="grupo"><h3>Fitness</h3><div class="chips">${fitness.map(([id, r]) => chip("fitness", id, r, filtros.fitness === id)).join("")}</div></div>
  <div class="grupo">
  <label class="campo"><span>Meta de proteína por refeição, em gramas (opcional)</span>
  <input id="meta-proteina" type="number" min="0" inputmode="numeric" placeholder="Ex.: 30" value="${filtros.metaProteinaGramas ?? ""}" /></label>
  <p class="nota">Calorias e proteína são <strong>estimativas por porção</strong>, calculadas pelo ingrediente principal e pelo tipo de preparo. Não são prescrição de dieta.</p></div>
  </section>${barraAcao("Tudo opcional,<br />tudo combinável", "Ver o que dá pra fazer", "avancar", true)}`;
}

/**
 * Adesivo gastronômico próprio de cada receita: prato ilustrado em SVG com
 * cores derivadas do ingrediente principal. É ilustração do projeto, não
 * foto — nenhuma foto de terceiros é distribuída ou declarada como dela.
 */
function arteReceita(r: Recipe): string {
  const paletas: Record<string, [string, string, string]> = {
    frango: ["#F5A623", "#E8503A", "#57B96F"], carne: ["#B5502E", "#7C4A21", "#57B96F"],
    "carne-moida": ["#B5502E", "#E8503A", "#57B96F"], peixe: ["#7FB3C8", "#F2762E", "#57B96F"],
    sardinha: ["#7FB3C8", "#E8503A", "#57B96F"], atum: ["#7FB3C8", "#F5A623", "#57B96F"],
    camarao: ["#F28B6C", "#E8503A", "#57B96F"], ovo: ["#F5A623", "#FFF3D6", "#57B96F"],
    macarrao: ["#F2C14E", "#E8503A", "#2E9E5B"], arroz: ["#FFF3D6", "#F2762E", "#57B96F"],
    feijao: ["#8A5A3B", "#5C3A21", "#57B96F"], cuscuz: ["#F2C14E", "#F2762E", "#57B96F"],
    tapioca: ["#FFFDF7", "#F2762E", "#57B96F"], queijo: ["#F2C14E", "#E8A020", "#57B96F"],
    chocolate: ["#6B4226", "#F2C14E", "#E8503A"], banana: ["#F7D154", "#FFF3D6", "#57B96F"],
    batata: ["#E8C98A", "#F2762E", "#57B96F"], tomate: ["#E8503A", "#F2762E", "#2E9E5B"],
  };
  const [cor1, cor2, cor3] = paletas[r.principalId] ?? ["#F2762E", "#F5A623", "#57B96F"];
  const semente = [...r.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  const giro = (semente % 24) - 12;
  return `<div class="receita-arte" aria-hidden="true"><svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMid slice">
    <rect width="320" height="150" fill="#FFF1D8"/>
    <circle cx="52" cy="26" r="34" fill="${cor3}" opacity="0.22"/>
    <circle cx="292" cy="132" r="42" fill="${cor1}" opacity="0.28"/>
    <circle cx="282" cy="24" r="7" fill="${cor2}"/>
    <circle cx="34" cy="124" r="6" fill="${cor2}"/>
    <g transform="rotate(${giro} 160 78)">
      <ellipse cx="160" cy="86" rx="96" ry="46" fill="#FFFDF7"/>
      <ellipse cx="160" cy="82" rx="96" ry="46" fill="none" stroke="#EADFC6" stroke-width="3"/>
      <ellipse cx="160" cy="80" rx="72" ry="33" fill="${cor1}"/>
      <ellipse cx="132" cy="72" rx="34" ry="15" fill="${cor2}" opacity="0.85"/>
      <ellipse cx="190" cy="86" rx="28" ry="12" fill="${cor3}" opacity="0.8"/>
      <circle cx="118" cy="84" r="7" fill="#FFF7E8"/><circle cx="162" cy="66" r="6" fill="#FFF7E8"/>
      <circle cx="204" cy="74" r="7" fill="#E8503A"/><circle cx="146" cy="92" r="5" fill="#2E9E5B"/>
      <path d="M138 44c-6-9 6-12 0-22M164 44c-6-9 6-12 0-22M190 44c-6-9 6-12 0-22" fill="none" stroke="#F2762E" stroke-width="6" stroke-linecap="round"/>
    </g>
    <path d="M238 52c14-12 30-12 40-2-8 12-26 14-40 2Z" fill="#2E9E5B"/>
    <circle cx="66" cy="62" r="17" fill="#E8503A"/><circle cx="59" cy="55" r="5" fill="#FF8A70"/>
  </svg><span class="receita-arte-selo">ilustração da casa</span></div>`;
}

function cartaoReceita(resultado: ReturnType<typeof combinarReceitas>[number]): string {
  const r = resultado.receita;
  const selo = resultado.camada === "agora" ? "Dá pra fazer agora" : resultado.camada === "quase-la" ? "Quase lá" : "Vale comprar um item";
  const classe = resultado.camada === "quase-la" ? "quase" : resultado.camada === "vale-comprar" ? "comprar" : "agora";
  return `<article class="receita ${classe}">${arteReceita(r)}
  <div class="receita-topo"><span class="selo ${classe}">${selo}</span>
  <button class="favoritar ${favoritas.has(r.id) ? "ativa" : ""}" data-acao="favorita" data-valor="${r.id}"
    aria-pressed="${favoritas.has(r.id)}" aria-label="${favoritas.has(r.id) ? "Desfavoritar" : "Favoritar"} ${esc(r.titulo)}">${favoritas.has(r.id) ? "♥" : "♡"}</button></div>
  <h3>${esc(r.titulo)}</h3>
  <ul class="meta-pilulas">
    <li>⏱ ${r.minutos} min</li><li>🍽 ${r.porcoes} porç${r.porcoes > 1 ? "ões" : "ão"}</li>
    <li>${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}</li>${r.versaoAdaptada ? "<li>versão adaptada</li>" : ""}
  </ul>
  <p class="receita-explicacao">${esc(resultado.explicacao)}</p>
  <p class="receita-nutri"><span><strong>${r.caloriasEstimadas}</strong> kcal</span>
  <span><strong>${r.proteinaEstimadaGramas} g</strong> de proteína</span><small>estimativa por porção</small></p>
  <button class="botao laranja receita-abrir" data-acao="receita" data-valor="${r.id}">Ver receita <span aria-hidden="true">→</span></button></article>`;
}

function etapaResultados(): string {
  const resultados = combinarReceitas(RECEITAS, [...selecionados.values()], filtros);
  const camadas = [["agora", "Dá pra fazer agora"], ["quase-la", "Quase lá"], ["vale-comprar", "Vale comprar um item"]] as const;
  const descricoes: Record<string, string> = {
    "agora": "Só com o que você marcou. É pegar e cozinhar.",
    "quase-la": "Falta pouquinho — dá pra adaptar ou completar.",
    "vale-comprar": "Comprando um item, essas destravam.",
  };
  return `${indicadorEtapas()}<section class="resultados">
  <div class="painel-cabeca resultados-cabeca"><h2>Olha o que dá pra montar</h2>
  <p>${resultados.length} ideia${resultados.length === 1 ? "" : "s"} a partir dos seus ${selecionados.size} itens, da mais pronta pra mais distante.</p></div>
  ${resultados.length ? camadas.map(([camada, titulo]) => {
    const itens = resultados.filter((r) => r.camada === camada);
    return itens.length ? `<div class="camada">
      <div class="camada-cabeca"><h3>${titulo}</h3><span class="camada-conta">${itens.length}</span></div>
      <p class="camada-desc">${descricoes[camada]}</p>
      <div class="grade">${itens.slice(0, 18).map(cartaoReceita).join("")}</div></div>` : "";
  }).join("") : `<div class="painel vazio">
  <p><strong>Com esses itens, ainda não fechou uma receita.</strong><br />
  Volta e marca mais um item, relaxa um filtro ou escolhe uma base como ovo, arroz, macarrão ou cuscuz.</p></div>`}
  </section>${barraAcao("Achou alguma<br />pra hoje?", "Nova busca", "reiniciar", true)}`;
}

function detalheReceita(r: Recipe): string {
  const passo = r.passos[Math.min(passoAtual, r.passos.length - 1)]!;
  return `<article class="detalhe">
  <div class="detalhe-hero">
    <button class="detalhe-voltar" data-acao="fechar-receita"><span aria-hidden="true">←</span> Receitas</button>
    <button class="favoritar ${favoritas.has(r.id) ? "ativa" : ""}" data-acao="favorita" data-valor="${r.id}"
      aria-pressed="${favoritas.has(r.id)}" aria-label="${favoritas.has(r.id) ? "Desfavoritar" : "Favoritar"} ${esc(r.titulo)}">${favoritas.has(r.id) ? "♥" : "♡"}</button>
    <div class="detalhe-arte">${arteReceita(r)}</div>
    <p class="detalhe-culinaria">${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}${r.versaoAdaptada ? " · versão adaptada" : ""}</p>
    <h2>${esc(r.titulo)}</h2>
    <ul class="meta-pilulas claras">
      <li>⏱ ${r.minutos} min</li><li>🍽 ${r.porcoes} porç${r.porcoes > 1 ? "ões" : "ão"}</li>
      <li>${r.caloriasEstimadas} kcal</li><li>${r.proteinaEstimadaGramas} g de proteína</li>
    </ul>
  </div>
  ${r.observacao ? `<p class="aviso">${esc(r.observacao)}</p>` : ""}
  <section class="painel detalhe-secao"><h3>Ingredientes</h3>
  <ul class="checklist">${r.ingredientes.map((i) => {
    const tem = selecionados.has(i.ingredienteId);
    return `<li class="${tem ? "tem" : "falta"}"><span class="check" aria-hidden="true">${tem ? "✓" : "!"}</span>
    <span class="check-texto"><strong>${esc(nomeIngrediente(i.ingredienteId))}</strong>
    <small>${i.quantidade} ${esc(i.unidade)}${i.essencial ? "" : " · opcional"}${tem ? " · você tem" : " · falta"}</small></span>
    ${tem ? "" : `<button class="mini-botao" data-acao="comprar" data-valor="${esc(nomeIngrediente(i.ingredienteId))}">Pôr na lista</button>`}</li>`;
  }).join("")}</ul></section>
  <section class="painel detalhe-secao"><h3>Temperos</h3>
  <ul class="temperos">${r.temperos.map((t) => `<li>
    <div class="tempero-topo"><strong>${esc(t.nome)}</strong>
    <span class="tempero-tag ${t.essencial ? "essencial" : ""}">${t.essencial ? "essencial" : "opcional"}</span></div>
    <p>${esc(t.quantidade)} · ${esc(t.momento)}</p>
    <p class="tempero-sub">Sem ele? ${esc(t.substituicao)}.</p></li>`).join("")}</ul></section>
  <section class="painel detalhe-secao cozinhar"><h3>Modo de cozinhar</h3>
  <div class="passo-progresso" aria-hidden="true">${r.passos.map((_, i) =>
    `<span class="${i <= passoAtual ? "ativo" : ""}"></span>`).join("")}</div>
  <p class="passo"><span class="passo-numero">Passo ${passoAtual + 1} de ${r.passos.length}</span>${esc(passo)}</p>
  <div class="passo-botoes">
    <button class="botao claro" data-acao="passo" data-valor="-1" ${passoAtual === 0 ? "disabled" : ""}><span aria-hidden="true">←</span> Anterior</button>
    <button class="botao laranja" data-acao="passo" data-valor="1" ${passoAtual >= r.passos.length - 1 ? "disabled" : ""}>Próximo passo <span aria-hidden="true">→</span></button>
  </div>
  <div class="cozinhar-extras">
    <button class="mini-botao grande" data-acao="maos-livres">🎙 Mãos livres</button>
    <button class="mini-botao grande" data-acao="timer" data-valor="5">⏲ Timer 5 min</button>
    <button class="mini-botao grande" data-acao="timer" data-valor="10">⏲ Timer 10 min</button>
  </div>
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <p class="nota">Calorias e proteína são estimativas por porção. Confira validade e ponto seguro dos alimentos.</p>
  </section>${secaoFeedback()}</article>`;
}

/** Opções rápidas do feedback, com rótulo acessível e valor curto. */
const FEEDBACK_OPCOES: [string, string][] = [
  ["fiz-a-receita", "✅ Fiz a receita"],
  ["faltou-ingrediente", "🧺 Faltou ingrediente"],
  ["receita-confusa", "🤔 Receita confusa"],
  ["sugestao", "💡 Sugestão"],
];

/** Texto exato do feedback, mostrado antes de qualquer envio. */
function textoFeedback(): string {
  const rotulo = FEEDBACK_OPCOES.find(([id]) => id === feedbackTipo)?.[1].replace(/^\S+\s/, "") ?? "Feedback";
  const linhas = [`Tipo: ${rotulo}`];
  if (receitaAberta) linhas.push(`Receita: ${receitaAberta.titulo}`);
  if (feedbackTexto.trim()) linhas.push("", feedbackTexto.trim());
  linhas.push("", "Enviado pelo botão “Contar como foi” do Dá pra Fazer.");
  return linhas.join("\n");
}

/** Link prefilled para abrir uma issue pública no GitHub do projeto. */
function linkFeedback(): string {
  const rotulo = FEEDBACK_OPCOES.find(([id]) => id === feedbackTipo)?.[1].replace(/^\S+\s/, "") ?? "Feedback";
  const titulo = `[Feedback] ${rotulo}${receitaAberta ? ` — ${receitaAberta.titulo}` : ""}`;
  return `https://github.com/larissakcarvalho/da-pra-fazer/issues/new?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(textoFeedback())}`;
}

/**
 * Seção "Contar como foi". Sem backend, nada é enviado escondido: a pessoa
 * vê o texto, escolhe abrir o GitHub (issue pública, pode pedir login) ou
 * copiar e mandar por onde quiser.
 */
function secaoFeedback(): string {
  return `<section class="painel secao-mais feedback" aria-labelledby="feedback-titulo">
  <h3 id="feedback-titulo">💬 Contar como foi</h3>
  <p>Fez uma receita, faltou algo ou travou em alguma parte? Conta pra gente melhorar.
  <strong>Nada é enviado automaticamente:</strong> você confere o texto abaixo e escolhe abrir
  uma issue pública no GitHub do projeto (pode pedir login lá) ou copiar e enviar por onde quiser.
  Não coloque dados pessoais.</p>
  <div class="chips" role="group" aria-label="Tipo de feedback">${FEEDBACK_OPCOES.map(([id, rotulo]) =>
    chip("feedback-tipo", id, rotulo, feedbackTipo === id)).join("")}</div>
  <label class="campo feedback-campo"><span>Quer detalhar? (opcional)</span>
  <textarea id="feedback-texto" rows="3" maxlength="1000"
    placeholder="Ex.: fiz com frango e tomate, ficou pronto em 15 min">${esc(feedbackTexto)}</textarea></label>
  <details class="feedback-previa"><summary>Ver o texto que será enviado</summary>
  <pre id="feedback-previa-texto">${esc(textoFeedback())}</pre></details>
  <div class="lista-acoes feedback-acoes">
    <a class="botao laranja" data-acao="feedback-github" data-feedback-link target="_blank" rel="noopener"
      href="${esc(linkFeedback())}">Abrir no GitHub</a>
    <button class="botao claro" data-acao="feedback-copiar">Copiar texto</button>
  </div>
  ${feedbackMensagem ? `<p class="aviso" role="status">${esc(feedbackMensagem)}</p>` : ""}
  </section>`;
}

function telaFavoritas(): string {
  const itens = RECEITAS.filter((r) => favoritas.has(r.id));
  return `<section class="resultados">
  ${paginaCabeca("Favoritas")}
  ${itens.length ? `<div class="grade">${itens.map((r) =>
    `<article class="receita agora">${arteReceita(r)}<div class="receita-topo"><span class="selo agora">Favorita</span>
    <button class="favoritar ativa" data-acao="favorita" data-valor="${r.id}" aria-pressed="true"
      aria-label="Desfavoritar ${esc(r.titulo)}">♥</button></div>
    <h3>${esc(r.titulo)}</h3>
    <ul class="meta-pilulas"><li>⏱ ${r.minutos} min</li><li>${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}</li></ul>
    <button class="botao laranja receita-abrir" data-acao="receita" data-valor="${r.id}">Abrir receita <span aria-hidden="true">→</span></button></article>`).join("")}</div>`
    : cardVazio("Nenhuma favorita ainda",
      "Toca no coração de uma receita e ela fica guardada aqui, pra achar rapidinho depois.",
      `<button class="botao card-vazio-botao" data-acao="aba" data-valor="receitas">Ver receitas</button>`)}</section>`;
}

function telaLista(): string {
  const texto = listaCompras.map((item) => `• ${item}`).join("\n");
  return `<section class="resultados">
  ${paginaCabeca("Lista de compras", "O que falta para as receitas que você escolheu — e o que mais você quiser anotar.")}
  <div class="lista-adicionar">
    <input id="novo-item" type="text" placeholder="Adicionar item: café, queijo" aria-label="Adicionar item à lista" autocomplete="off" />
    <button class="botao laranja" data-acao="adicionar-lista"><span aria-hidden="true">+</span> Adicionar</button>
  </div>
  ${listaCompras.length ? `<div class="painel">
  <ul class="lista-itens">${listaCompras.map((item, i) => `<li><span class="lista-marca" aria-hidden="true">🧺</span>
    <strong>${esc(item)}</strong>
    <button class="mini-botao" data-acao="remover-lista" data-valor="${i}" aria-label="Remover ${esc(item)} da lista">Remover</button></li>`).join("")}</ul>
  <div class="lista-acoes"><a class="botao laranja" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Lista do Dá pra Fazer:\n${texto}`)}">Enviar no WhatsApp</a>
  <button class="botao claro" data-acao="copiar-lista">Copiar lista</button></div></div>`
  : cardVazio("Lista vazia por aqui",
      "Quando uma receita pedir algo que você não tem, adiciona os faltantes direto dela.")}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}</section>`;
}

function telaMais(): string {
  // Ordem e textos dos prints: Sobre e licenças primeiro, depois o resto.
  const icone = (caminho: string) =>
    `<svg class="secao-icone" viewBox="0 0 24 24" aria-hidden="true">${caminho}</svg>`;
  return `<section class="resultados">
  ${paginaCabeca("Mais", "Sobre e licenças, acessibilidade, seu perfil opcional, teste com pessoas de verdade e o cardápio da semana.")}
  <div class="painel secao-mais sobre">
  <h3>${icone('<circle cx="12" cy="12" r="9"/><path d="M15.5 9.5A4.2 4.2 0 1 0 15.5 14.5"/>')} Sobre e licenças</h3>
  <p class="sobre-autoria"><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong></p>
  <p>O projeto, os textos e as receitas originais são de autoria de <strong>Larissa Carvalho</strong>.</p>
  <p><strong>Código:</strong> licença MIT. <strong>Textos, receitas e documentação originais:</strong> CC BY 4.0, com atribuição à autora.</p>
  <p>Fotos, bibliotecas e outros materiais de terceiros não são declarados como dela: eles mantêm os créditos, avisos e licenças próprios, separados das licenças acima.</p></div>
  ${secaoFeedback()}
  <div class="painel secao-mais"><h3>${icone('<circle cx="12" cy="5" r="2"/><path d="M4 10h16M12 10v5M12 15l-3 6M12 15l3 6"/>')} Acessibilidade</h3><div class="chips">
  <button class="botao claro" data-acao="fonte-grande">Fonte grande</button>
  <button class="botao claro" data-acao="contraste">Alto contraste</button></div></div>
  <div class="painel secao-mais"><h3>${icone('<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')} Cardápio da semana</h3>
  <p>Uma sugestão simples com receitas da base, sem cobrança nesta versão.</p>
  <button class="botao" data-acao="semana">Sugerir minha semana</button>
  ${semana.length ? `<ol class="semana">${semana.map((id) => `<li>${esc(RECEITAS.find((r) => r.id === id)?.titulo ?? id)}</li>`).join("")}</ol>` : ""}</div>
  <div class="painel secao-mais"><h3>${icone('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 5.4a3.2 3.2 0 0 1 0 5.9M17.8 15.3c1.7.7 2.7 2.2 3.1 4.7"/>')} Teste com pessoas</h3>
  <p>Tarefa: chegar em casa com 5 itens e achar uma receita. Registre tempo, onde travou e se cozinharia.</p>
  <div class="selecoes">
  <label class="campo"><span>Tempo em segundos</span><input id="val-tempo" type="number" min="0" inputmode="numeric" /></label>
  <label class="campo"><span>Nota de 1 a 5</span><input id="val-nota" type="number" min="1" max="5" inputmode="numeric" /></label></div>
  <label class="campo"><span>Onde travou</span><input id="val-travou" type="text" /></label>
  <button class="botao" data-acao="validacao">Salvar sessão de teste</button>
  <p class="nota">${validacoes.length} sessão(ões) registrada(s) neste aparelho.</p></div>
  <div class="painel secao-mais"><h3>${icone('<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4.5"/>')} Privacidade</h3>
  <p>Sem cadastro e sem conta: favoritos, lista e testes ficam só neste navegador.
  Para saber se o app está ajudando, medimos apenas contagens de uso — visitas, quantos
  ingredientes foram marcados (nunca quais), chegada aos resultados, abertura de receita,
  favoritar, pôr na lista e feedback — sem nome, e-mail ou texto livre.
  O feedback só sai daqui se você abrir o GitHub ou copiar o texto, sempre vendo antes o que vai.</p>
  <button class="botao claro" data-acao="apagar-dados">Apagar dados salvos</button></div>
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}</section>`;
}

/** Tela anterior, para voltar ao topo só quando a pessoa muda de etapa ou aba. */
let telaAnterior = "";

function renderizar(): void {
  let conteudo = "";
  if (receitaAberta) conteudo = detalheReceita(receitaAberta);
  else if (aba === "favoritas") conteudo = telaFavoritas();
  else if (aba === "lista") conteudo = telaLista();
  else if (aba === "mais") conteudo = telaMais();
  else conteudo = etapa === 1 ? etapaIngredientes() : etapa === 2 ? etapaAgora() : etapa === 3 ? etapaDieta() : etapaResultados();
  const comBarra = !receitaAberta && aba === "receitas";
  app.innerHTML = `${cabecalho()}<main class="${comBarra ? "com-barra" : ""}">${conteudo}</main>${rodape()}`;
  const tela = receitaAberta ? `receita-${receitaAberta.id}` : `${aba}-${etapa}`;
  if (tela !== telaAnterior) { telaAnterior = tela; window.scrollTo({ top: 0 }); }
  const campoBusca = document.querySelector<HTMLInputElement>("#busca");
  campoBusca?.addEventListener("input", () => {
    busca = campoBusca.value;
    const cursor = campoBusca.selectionStart;
    renderizar();
    const novoCampo = document.querySelector<HTMLInputElement>("#busca");
    novoCampo?.focus();
    if (cursor !== null) novoCampo?.setSelectionRange(cursor, cursor);
  });
  document.querySelector<HTMLTextAreaElement>("#feedback-texto")?.addEventListener("input", (evento) => {
    feedbackTexto = (evento.target as HTMLTextAreaElement).value;
    const previa = document.querySelector("#feedback-previa-texto");
    if (previa) previa.textContent = textoFeedback();
    const link = document.querySelector<HTMLAnchorElement>("[data-feedback-link]");
    if (link) link.href = linkFeedback();
  });
  document.querySelector<HTMLInputElement>("#novo-item")?.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") document.querySelector<HTMLButtonElement>('[data-acao="adicionar-lista"]')?.click();
  });
  document.querySelector<HTMLInputElement>("#foto")?.addEventListener("change", (evento) => {
    const arquivo = (evento.target as HTMLInputElement).files?.[0];
    if (arquivo) { fotoUrl = URL.createObjectURL(arquivo); mensagem = "Foto carregada para conferência manual."; renderizar(); }
  });
  document.querySelectorAll<HTMLInputElement>("[data-quantidade]").forEach((campo) =>
    campo.addEventListener("change", () => {
      const item = selecionados.get(campo.dataset.quantidade!);
      if (item) item.quantidadeAproximada = campo.value ? Number(campo.value) : undefined;
    }));
  document.querySelectorAll<HTMLInputElement>("[data-vencer]").forEach((campo) =>
    campo.addEventListener("change", () => {
      const item = selecionados.get(campo.dataset.vencer!);
      if (item) item.usarPrimeiro = campo.checked;
    }));
}

/** Entrada por voz com confirmação: reconhece, mostra e só aplica se confirmar. */
function ouvirIngredientes(): void {
  const Reconhecimento = (window as unknown as { webkitSpeechRecognition?: new () => {
    lang: string; start(): void; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
    onerror: (() => void) | null;
  } }).webkitSpeechRecognition;
  if (!Reconhecimento) { mensagem = "Este navegador não suporta voz aqui. Use os chips ou a busca."; renderizar(); return; }
  const reconhecimento = new Reconhecimento();
  reconhecimento.lang = "pt-BR";
  reconhecimento.onresult = (evento) => {
    const texto = normalizarTexto(evento.results[0]![0]!.transcript);
    const achados = INGREDIENTES.filter((i) => texto.includes(normalizarTexto(i.nome)) ||
      (i.sinonimos ?? []).some((s) => texto.includes(normalizarTexto(s))));
    if (achados.length && confirm(`Entendi: ${achados.map((i) => i.nome).join(", ")}. Marcar esses itens?`)) {
      achados.forEach((i) => selecionados.set(i.id, { ingredienteId: i.id }));
      mensagem = "Itens da voz marcados depois da sua confirmação.";
    } else mensagem = "Não confirmei nenhum item da voz. Tente de novo ou use a busca.";
    renderizar();
  };
  reconhecimento.onerror = () => { mensagem = "Não consegui ouvir. Confira a permissão do microfone ou use a busca."; renderizar(); };
  reconhecimento.start();
}

app.addEventListener("click", (evento) => {
  const alvo = (evento.target as HTMLElement).closest<HTMLElement>("[data-acao]");
  if (!alvo) return;
  const acao = alvo.dataset.acao!;
  const valor = alvo.dataset.valor ?? "";
  mensagem = "";
  if (acao === "aba") { aba = valor as Aba; receitaAberta = undefined; }
  if (acao === "ingrediente") selecionados.has(valor) ? selecionados.delete(valor) : selecionados.set(valor, { ingredienteId: valor });
  if (acao === "limpar") selecionados.clear();
  if (acao === "avancar" && etapa === 1 && !selecionados.size) mensagem = "Marca pelo menos 1 item pra continuar.";
  else if (acao === "avancar") {
    if (etapa === 1) registrarEvento("marcou_ingredientes", { quantidade: selecionados.size });
    etapa = Math.min(4, etapa + 1);
    if (etapa === 4) registrarEvento("chegou_resultados", { quantidade_ingredientes: selecionados.size });
  }
  if (acao === "voltar") etapa = Math.max(1, etapa - 1);
  if (acao === "reiniciar") { etapa = 1; selecionados.clear(); }
  if (acao === "refeicao") filtros.refeicao = filtros.refeicao === valor ? undefined : valor as Meal;
  if (acao === "tempo") filtros.minutosMaximos = filtros.minutosMaximos === Number(valor) ? undefined : Number(valor);
  if (acao === "panela") filtros.umaPanelaSo = !filtros.umaPanelaSo;
  if (acao === "surpresa") { const opcoes = RECEITAS.filter((r) => selecionados.has(r.principalId)); receitaAberta = opcoes[Math.floor(Math.random() * opcoes.length)]; passoAtual = 0; }
  if (acao === "dieta") filtros.dieta = filtros.dieta === valor ? undefined : valor as Diet;
  if (acao === "restricao") {
    const restricao = valor as Restriction;
    filtros.restricoes = filtros.restricoes.includes(restricao) ? filtros.restricoes.filter((r) => r !== restricao) : [...filtros.restricoes, restricao];
  }
  if (acao === "fitness") filtros.fitness = filtros.fitness === valor ? undefined : valor as FitnessGoal;
  if (acao === "receita") { receitaAberta = RECEITAS.find((r) => r.id === valor); passoAtual = 0; if (receitaAberta) registrarEvento("abriu_receita"); }
  if (acao === "fechar-receita") receitaAberta = undefined;
  if (acao === "favorita") {
    const adicionando = !favoritas.has(valor);
    adicionando ? favoritas.add(valor) : favoritas.delete(valor);
    salvar("dpf-favoritas", [...favoritas]);
    if (adicionando) registrarEvento("favoritou");
  }
  if (acao === "comprar" && !listaCompras.includes(valor)) { listaCompras.push(valor); salvar("dpf-lista", listaCompras); mensagem = `${valor} entrou na lista.`; registrarEvento("adicionou_lista", { origem: "receita" }); }
  if (acao === "adicionar-lista") {
    const item = document.querySelector<HTMLInputElement>("#novo-item")?.value.trim() ?? "";
    if (item && !listaCompras.includes(item)) { listaCompras.push(item); salvar("dpf-lista", listaCompras); registrarEvento("adicionou_lista", { origem: "manual" }); }
    else if (!item) mensagem = "Escreve o item antes de adicionar.";
  }
  if (acao === "remover-lista") { listaCompras.splice(Number(valor), 1); salvar("dpf-lista", listaCompras); }
  if (acao === "copiar-lista") { void navigator.clipboard?.writeText(listaCompras.join("\n")); mensagem = "Lista copiada."; }
  if (acao === "passo" && receitaAberta) passoAtual = Math.max(0, Math.min(receitaAberta.passos.length - 1, passoAtual + Number(valor)));
  if (acao === "timer") { const minutos = Number(valor); mensagem = `Timer de ${minutos} minutos iniciado.`; timers.push(window.setTimeout(() => alert(`Timer de ${minutos} minutos terminou.`), minutos * 60_000)); }
  if (acao === "maos-livres") { mensagem = "Mãos livres: use Anterior e Próximo; comandos de voz dependem do microfone e do navegador."; void (navigator as Navigator & { wakeLock?: { request(t: string): Promise<unknown> } }).wakeLock?.request("screen").catch(() => undefined); }
  if (acao === "voz") { ouvirIngredientes(); return; }
  if (acao === "fonte-grande") document.body.classList.toggle("fonte-grande");
  if (acao === "contraste") document.body.classList.toggle("alto-contraste");
  if (acao === "semana") { semana = RECEITAS.filter((r) => r.refeicoes.includes("almoco")).slice(0, 7).map((r) => r.id); salvar("dpf-semana", semana); }
  if (acao === "validacao") {
    validacoes.push({ tempo: document.querySelector<HTMLInputElement>("#val-tempo")?.value, travou: document.querySelector<HTMLInputElement>("#val-travou")?.value, nota: document.querySelector<HTMLInputElement>("#val-nota")?.value });
    salvar("dpf-validacoes", validacoes); mensagem = "Sessão de teste salva neste aparelho.";
  }
  if (acao === "feedback-tipo") feedbackTipo = feedbackTipo === valor ? "" : valor;
  if (acao === "feedback-github") registrarEvento("feedback", { tipo: feedbackTipo || "geral", canal: "github" });
  if (acao === "feedback-copiar") {
    void navigator.clipboard?.writeText(textoFeedback());
    feedbackMensagem = "Texto do feedback copiado. É só colar onde quiser enviar.";
    registrarEvento("feedback", { tipo: feedbackTipo || "geral", canal: "copiar" });
  }
  if (acao === "apagar-dados") { ["dpf-favoritas", "dpf-lista", "dpf-validacoes", "dpf-semana"].forEach((c) => localStorage.removeItem(c)); favoritas.clear(); listaCompras = []; validacoes = []; semana = []; mensagem = "Dados salvos apagados deste navegador."; }
  const culinaria = document.querySelector<HTMLSelectElement>("#culinaria")?.value;
  const uf = document.querySelector<HTMLSelectElement>("#uf")?.value;
  const meta = document.querySelector<HTMLInputElement>("#meta-proteina")?.value;
  if (culinaria !== undefined) filtros.culinaria = culinaria || undefined;
  if (uf !== undefined) filtros.uf = uf || undefined;
  if (meta !== undefined) filtros.metaProteinaGramas = meta ? Number(meta) : undefined;
  renderizar();
});

renderizar();

/** PWA: registra o service worker só em contexto seguro (https/localhost). */
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}
