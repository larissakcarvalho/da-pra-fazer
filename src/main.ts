/**
 * Interface do Dá pra Fazer.
 *
 * Fluxo em etapas, cada uma na sua tela: ingredientes, o que quer agora,
 * dieta/restrições/fitness e resultados. Nada vem pré-selecionado.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "./data/ingredients.js";
import { RECEITAS } from "./data/recipes.js";
import {
  BASICOS_COZINHA, PREPAROS, combinarReceitas, itensParaDesbloquear,
  oportunidadePreparo, preparosDaFala, preparosDoIngrediente,
  respeitaDieta, respeitaRestricoes, substituicaoDirigida,
} from "./lib/matching.js";
import { registrarEvento } from "./lib/eventos.js";
import { diaLocal, registrarVisita } from "./lib/retencao.js";
import { ingredientesDoLink } from "./lib/pares.js";
import { imagemReceita } from "./lib/recipe-image.js";
import { reconhecerFotoGeladeira } from "./lib/geladeira-cliente.js";
import { itensParaConfirmacao, type ItemParaConfirmacao } from "./lib/geladeira.js";
import {
  apagarNoServidor, esquecerCodigo, gerarCodigoSecreto, guardarCodigo,
  lerCodigoGuardado, marcarAlteracao, sincronizarAgora,
  type ColecaoSincronizavel,
} from "./lib/sincronizacao.js";
import {
  BASICOS_SUGERIDOS, DIAS_SEMANA, METODO_ESTIMATIVA, alternativasDoDia,
  basicosParaMatching, buscarIngredientes, cartaoCompartilhavel, cronometroZerado, decorridoCronometro, escalarQuantidade,
  feitaEm, formatarCronometro, formatarNumero, gerarSemana, hashDaReceita,
  idDaHash, iniciarCronometro, interpretarComandoVoz, itensDaFala, limparComprados,
  listaDaSemana, migrarLista, migrarSemana, pacoteExportacao, pausarCronometro,
  registrarFeita, removerFeita, rotuloDificuldade, rotuloPanelas, sanitizarHistorico,
  sanitizarPerfil, sanitizarPreferencias, segundosCronometro, textoListaParaEnviar,
  textoValidacoes, unidadeEsperada, type Cronometro, type ItemLista, type Perfil,
  type Preferencias, type RegistroFeita, type Semana, type SessaoValidacao,
} from "./lib/interface.js";
import {
  combinarReceitasImportadas, htmlCartaoReceitaImportada, htmlColecaoImportadas,
  htmlDetalheReceitaImportada, htmlFormularioImportarReceita,
  importarReceitaPorLink, importarReceitaPorTexto, lerReceitasImportadas,
  limparReceitasImportadas, removerReceitaImportada,
  type ReceitaImportada,
} from "./lib/importar-link.js";
import {
  atualizarMinhaReceita, combinarComMinhasReceitas, converterParaReceita,
  criarMinhaReceita,
  ehIdMinhaReceita, exportarMinhasReceitas, fotoDaMinhaReceita,
  importarMinhasReceitas, inserirOuSubstituirMinhaReceita,
  lerMinhasReceitas, receitasComMinhas, reduzirFotoDaReceita,
  removerMinhaReceita, salvarMinhasReceitas, type MinhaReceita,
} from "./lib/minhas-receitas.js";
import type { Diet, FitnessGoal, Meal, Preparo, Recipe, Restriction, SearchFilters, SelectedIngredient } from "./types.js";

type Aba = "receitas" | "favoritas" | "lista" | "mais";
const app = document.querySelector<HTMLDivElement>("#app")!;
const selecionados = new Map<string, SelectedIngredient>();
/**
 * Itens excluídos pela pessoa ("não tenho / não quero X"): receita que
 * contém qualquer um sai dos resultados, essencial ou opcional. Vive só
 * nesta busca, igual aos marcados — nada é salvo nem pré-aplicado.
 */
const excluidos = new Set<string>();
/** Busca própria do painel de exclusão, separada da busca de itens. */
let buscaExclusao = "";
// Básicos de cozinha assumidos por padrão, mas nunca em silêncio: a
// tela de resultados nomeia sal/óleo/alho/cebola e tem interruptor
// para desligar. Nada disso pré-seleciona item na tela de itens.
const filtros: SearchFilters = { restricoes: [], assumirBasicosCozinha: true };
/** Camadas de resultado expandidas além das primeiras receitas. */
const camadasExpandidas = new Set<string>();
// Sugestões de desbloqueio nascem recolhidas (só as primeiras, em chips
// discretos) para não empurrar as receitas; "ver mais" abre o resto.
let desbloqueioExpandido = false;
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
/** Coleção sincronizável de cada chave local (sessões de teste ficam fora). */
const COLECAO_DA_CHAVE: Record<string, ColecaoSincronizavel> = {
  "dpf-favoritas": "favoritas",
  "dpf-lista": "lista",
  "dpf-historico": "historico",
  "dpf-semana": "semana",
  "dpf-perfil": "perfil",
  "dpf-preferencias": "preferencias",
  "dpf-minhas-receitas": "minhas-receitas",
};
/**
 * Salva no navegador e carimba a alteração para a sincronização opcional
 * (última escrita vence por coleção). As migrações de abertura passam
 * `carimbar: false`: abrir o app não é edição e não pode vencer, na
 * mesclagem, uma edição de verdade feita em outro aparelho.
 */
const salvar = (chave: string, valor: unknown, carimbar = true) => {
  localStorage.setItem(chave, JSON.stringify(valor));
  const colecao = COLECAO_DA_CHAVE[chave];
  if (carimbar && colecao) marcarAlteracao(localStorage, colecao);
};
/**
 * Coleções pessoais deste aparelho: receitas cadastradas pela pessoa
 * (minhas receitas, começam vazias) e receitas importadas por link
 * para uso pessoal (nunca entram no catálogo nem na sincronização).
 */
let minhasReceitas: MinhaReceita[] = lerMinhasReceitas(localStorage);
let receitasImportadas: ReceitaImportada[] = lerReceitasImportadas(localStorage);
/** Catálogo + receitas próprias: a lista que matching e telas usam. */
const todasReceitas = (): Recipe[] => receitasComMinhas(RECEITAS, minhasReceitas);
/** Ids conhecidos: catálogo e receitas próprias (favoritas, histórico, semana). */
const idsConhecidos = (): Set<string> =>
  new Set([...RECEITAS.map((r) => r.id), ...minhasReceitas.map((r) => r.id)]);
/** Acha uma receita pelo id, do catálogo ou das próprias. */
const receitaPorId = (id: string): Recipe | undefined =>
  todasReceitas().find((r) => r.id === id);
let favoritas = new Set<string>(ler<string[]>("dpf-favoritas", []));
// Lista: formato antigo (só textos) migra para itens com "comprado".
let listaCompras: ItemLista[] = migrarLista(ler<unknown>("dpf-lista", []));
salvar("dpf-lista", listaCompras, false);
// Histórico "fiz essa": só neste navegador, um registro por receita.
let historico: RegistroFeita[] = sanitizarHistorico(
  ler<unknown>("dpf-historico", []),
  idsConhecidos(),
);
let validacoes = ler<SessaoValidacao[]>("dpf-validacoes", []);
// Semana: migra o formato antigo (lista de ids) para seg–dom com segurança.
let semana: Semana = migrarSemana(ler<unknown>("dpf-semana", null), idsConhecidos());
salvar("dpf-semana", semana, false);
// Perfil opcional: só existe com consentimento explícito (ver aba Mais).
// Ao abrir, ele NUNCA pré-seleciona nada: só aplica se a pessoa pedir.
let perfil: Perfil | undefined = sanitizarPerfil(ler<unknown>("dpf-perfil", null));
let preferencias: Preferencias = sanitizarPreferencias(ler<unknown>("dpf-preferencias", null));

/** Reaplica fonte grande/alto contraste salvos, inclusive ao abrir o app. */
function aplicarPreferencias(): void {
  document.body.classList.toggle("fonte-grande", preferencias.fonteGrande);
  document.body.classList.toggle("alto-contraste", preferencias.altoContraste);
}
aplicarPreferencias();

/** Porções escolhidas no detalhe (1–6); null usa as porções da receita. */
let porcoesDetalhe: number | null = null;
/** Itens entendidos pela voz, aguardando confirmação dentro do app. */
let vozItens: string[] | null = null;
/** Preparos entendidos na fala ("patinho moído"), aguardando confirmação. */
let vozPreparos = new Map<string, Preparo>();
let vozMensagem = "";
/**
 * Foto da geladeira: a foto escolhida só sai do aparelho depois do
 * consentimento explícito na tela; o reconhecimento devolve sugestões
 * para confirmar item a item e nada é marcado sem confirmação. Sem
 * chave, com limite estourado ou sem rede, cai na conferência manual.
 */
type EstadoFoto = "" | "consentimento" | "reconhecendo" | "confirmar" | "manual";
let fotoEstado: EstadoFoto = "";
let fotoArquivo: File | null = null;
let fotoConsentimento = false;
let fotoMensagem = "";
let fotoItens: ItemParaConfirmacao[] | null = null;
/** Caixas marcadas na confirmação (só estas entram, ao confirmar). */
const fotoConfirmados = new Set<string>();
let fotoRestantesHoje: number | undefined;
let fotoCancelamento: AbortController | null = null;
/** Mensagens próprias de cada seção da aba Mais, perto do botão usado. */
let importarMensagem = "";
let importarOcupado = false;
/** Texto digitado no formulário de importação, preservado entre redesenhos. */
let importarLinkTexto = "";
let importarTextoColado = "";
/** Receita importada aberta no detalhe pessoal. */
let importadaAberta: ReceitaImportada | undefined;
let minhasMensagem = "";
let minhasErros: string[] = [];
/** Exclusão de receita própria pede dois toques, dentro do app. */
let confirmarExcluirMinha = "";
let buscaIngredienteMinha = "";
let perfilMensagem = "";
let semanaMensagem = "";
let validacaoMensagem = "";
/**
 * Sincronização opcional por código secreto (aba Mais). Desligada por
 * padrão: sem código guardado, nada sai do aparelho e o app é 100%
 * local. Sem servidor configurado, sincronizar avisa e não apaga nada.
 */
let sincMensagem = "";
let sincOcupado = false;
let sincMostrarCodigo = false;
let sincConfirmarNovoCodigo = false;
let sincConfirmarApagarServidor = false;
let sincConfirmarEsquecer = false;
/** Cronômetro guiado da validação; o relógio atualiza sem redesenhar a tela. */
let cronometro: Cronometro = cronometroZerado();
let cronometroIntervalo: number | null = null;

/** Liga/desliga o tique do relógio conforme o cronômetro roda ou para. */
function sincronizarCronometro(): void {
  if (cronometro.iniciadoEm !== null && cronometroIntervalo === null) {
    cronometroIntervalo = window.setInterval(() => {
      const relogio = document.querySelector("#val-cronometro-relogio");
      if (relogio) relogio.textContent = formatarCronometro(decorridoCronometro(cronometro, Date.now()));
    }, 250);
  } else if (cronometro.iniciadoEm === null && cronometroIntervalo !== null) {
    window.clearInterval(cronometroIntervalo);
    cronometroIntervalo = null;
  }
}
/** Dia da semana com a lista de alternativas aberta para troca. */
let trocandoDia: number | null = null;
/** Categorias de ingredientes expandidas além dos primeiros chips. */
const categoriasExpandidas = new Set<string>();
/** Apagar dados pede confirmação em duas etapas, dentro do app. */
let confirmarApagar = false;

const esc = (texto: string) => texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const nomeIngrediente = (id: string) => INGREDIENTE_POR_ID.get(id)?.nome ?? id;

/** Nome do item marcado com o preparo declarado: "Patinho · moído". */
const nomeComPreparo = (item: SelectedIngredient) =>
  item.preparo
    ? `${nomeIngrediente(item.ingredienteId)} · ${PREPAROS[item.preparo].rotulo}`
    : nomeIngrediente(item.ingredienteId);
const chip = (acao: string, valor: string, rotulo: string, ativo: boolean) =>
  `<button class="chip" data-acao="${acao}" data-valor="${esc(valor)}" aria-pressed="${ativo}">${esc(rotulo)}</button>`;

/** Data curta em pt-BR para o histórico (ex.: 28/12/2026). */
const dataCurta = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");

/** Selo discreto de quem já fez a receita, para cards e detalhe. */
function seloJaFez(receitaId: string): string {
  const quando = feitaEm(historico, receitaId);
  return quando ? `<li class="selo-ja-fez">✓ já fez em ${dataCurta(quando)}</li>` : "";
}


/** Baixa um arquivo gerado na hora (exportações de perfil e de teste). */
function baixarArquivo(nome: string, conteudo: string, tipo = "application/json"): void {
  const url = URL.createObjectURL(new Blob([conteudo], { type: `${tipo};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Copia texto com retorno honesto quando o navegador não permite. */
async function copiarTexto(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return false;
  }
}

/** Compartilha pelo menu do aparelho; sem suporte, copia como reserva. */
async function compartilharTexto(titulo: string, texto: string, url?: string): Promise<string> {
  if (navigator.share) {
    try {
      await navigator.share(url ? { title: titulo, text: texto, url } : { title: titulo, text: texto });
      return "Compartilhado pelo menu do aparelho.";
    } catch (erro) {
      if ((erro as Error).name === "AbortError") return "";
    }
  }
  return (await copiarTexto(url ?? texto))
    ? "Este navegador não tem menu de compartilhar aqui: copiei para você colar onde quiser."
    : "Não consegui compartilhar nem copiar neste navegador.";
}

/* ---------- Voz: reconhecimento e leitura, com suporte honesto ---------- */

interface ReconhecimentoVoz {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((evento: {
    resultIndex: number;
    results: { length: number; [i: number]: { [j: number]: { transcript: string } } };
  }) => void) | null;
  onerror: ((evento: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function construtorReconhecimento(): (new () => ReconhecimentoVoz) | undefined {
  const janela = window as unknown as {
    SpeechRecognition?: new () => ReconhecimentoVoz;
    webkitSpeechRecognition?: new () => ReconhecimentoVoz;
  };
  return janela.SpeechRecognition ?? janela.webkitSpeechRecognition;
}
const suportaReconhecimento = (): boolean => Boolean(construtorReconhecimento());
const suportaLeitura = (): boolean => "speechSynthesis" in window;

/** Estado do modo mãos livres: voz, comandos e tela acesa. */
let maosLivres = false;
let maosMensagem = "";
let reconhecimentoMaos: ReconhecimentoVoz | null = null;
let travaTela: { release(): Promise<void> } | null = null;

/** Lê o passo atual em voz alta, em pt-BR, quando o navegador suporta. */
function falarPasso(): void {
  if (!receitaAberta || !suportaLeitura()) return;
  try {
    window.speechSynthesis.cancel();
    const passo = receitaAberta.passos[Math.min(passoAtual, receitaAberta.passos.length - 1)]!;
    const fala = new SpeechSynthesisUtterance(
      `Passo ${passoAtual + 1} de ${receitaAberta.passos.length}. ${passo}`,
    );
    fala.lang = "pt-BR";
    const vozPt = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt"));
    if (vozPt) fala.voice = vozPt;
    window.speechSynthesis.speak(fala);
  } catch {
    // Leitura falhou neste navegador: comandos e botões seguem funcionando.
  }
}

/** Para leitura, comandos e trava de tela. Chamado ao sair do modo. */
function pararMaosLivres(): void {
  maosLivres = false;
  if (suportaLeitura()) window.speechSynthesis.cancel();
  reconhecimentoMaos?.stop();
  reconhecimentoMaos = null;
  void travaTela?.release().catch(() => undefined);
  travaTela = null;
}

/**
 * Liga o mãos livres de verdade: lê o passo, ouve "próximo", "anterior",
 * "repetir" e "parar" e mantém a tela acesa. Onde não há suporte, avisa
 * dentro do app e os botões continuam funcionando normalmente.
 */
function iniciarMaosLivres(): void {
  maosLivres = true;
  maosMensagem = "";
  void (navigator as Navigator & {
    wakeLock?: { request(tipo: string): Promise<{ release(): Promise<void> }> };
  }).wakeLock?.request("screen")
    .then((trava) => { travaTela = trava; })
    .catch(() => undefined);
  if (suportaLeitura()) falarPasso();
  const Construtor = construtorReconhecimento();
  if (!Construtor) {
    maosMensagem = "Este navegador não ouve comandos de voz. A leitura em voz alta e os botões Anterior/Próximo continuam funcionando.";
    return;
  }
  const reconhecimento = new Construtor();
  reconhecimento.lang = "pt-BR";
  reconhecimento.continuous = true;
  reconhecimento.interimResults = false;
  reconhecimento.onresult = (evento) => {
    if (!maosLivres || !receitaAberta) return;
    const frase = evento.results[evento.results.length - 1]?.[0]?.transcript ?? "";
    const comando = interpretarComandoVoz(frase);
    if (!comando) return;
    if (comando === "parar") {
      pararMaosLivres();
      maosMensagem = "Mãos livres desligado pelo comando de voz.";
      renderizar();
      return;
    }
    if (comando === "proximo") passoAtual = Math.min(receitaAberta.passos.length - 1, passoAtual + 1);
    if (comando === "anterior") passoAtual = Math.max(0, passoAtual - 1);
    renderizar();
    falarPasso();
  };
  reconhecimento.onerror = (evento) => {
    if (evento.error === "not-allowed" || evento.error === "service-not-allowed") {
      maosMensagem = "Microfone não autorizado: sem comandos de voz. A leitura e os botões continuam funcionando.";
      reconhecimentoMaos = null;
      renderizar();
    }
  };
  reconhecimento.onend = () => {
    // Alguns navegadores encerram sozinhos; religa enquanto o modo estiver ativo.
    if (maosLivres && reconhecimentoMaos === reconhecimento) {
      try { reconhecimento.start(); } catch { /* já ouvindo */ }
    }
  };
  reconhecimentoMaos = reconhecimento;
  try { reconhecimento.start(); } catch { /* permissão pendente */ }
}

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
    `<button data-acao="aba" data-valor="${id}"${aba === id ? ' aria-current="page"' : ""}>${iconeAba(id)}<span>${rotulo}</span></button>`).join("")}</nav></header>`;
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
  Materiais de terceiros, quando existirem, ficam separados e não são declarados como dela.</p>
  <p><button class="rodape-link" data-acao="privacidade">Privacidade e contato</button></p></footer>`;
}

/** Cabeçalho de página das áreas Favoritas, Lista e Mais, como nos prints. */
function paginaCabeca(titulo: string, subtitulo?: string): string {
  return `<div class="pagina-cabeca"><h2>${titulo}</h2>${subtitulo ? `<p>${subtitulo}</p>` : ""}</div>`;
}

/** Card vazio tracejado com a ilustração gastronômica própria do projeto. */
function cardVazio(titulo: string, texto: string, botao = ""): string {
  return `<div class="card-vazio">
  <div class="card-vazio-arte"><img src="./assets/ingredientes.jpg" width="800" height="800" loading="lazy" decoding="async" alt="Foto editorial de tigela verde de massa com tomate e manjericão, ovo frito, cenoura, limão, pimenta e queijo sobre linho creme" /></div>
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

/**
 * Atalho dos itens mais comuns, logo embaixo do hero: quem chegou com
 * ovo, frango e arroz marca em três toques, sem rolar o catálogo
 * inteiro. É o mesmo marcar de sempre (nada pré-selecionado): tocar de
 * novo desmarca, e o item continua aparecendo na categoria dele.
 */
const ITENS_COMUNS = [
  "ovo", "frango", "carne-moida", "arroz", "feijao", "macarrao",
  "tomate", "cebola", "alho", "batata", "cenoura", "leite",
  "queijo-mussarela", "banana",
];
function atalhoComuns(): string {
  return `<section class="atalho-comuns" aria-label="Atalho: itens mais comuns">
  <p class="atalho-titulo">Começa pelos mais comuns:</p>
  <div class="chips atalho-chips">${ITENS_COMUNS
    .filter((id) => INGREDIENTE_POR_ID.has(id))
    .map((id) => chip("ingrediente", id, nomeIngrediente(id), selecionados.has(id)))
    .join("")}</div>
  </section>`;
}

/**
 * Painel "não tenho / não quero": excluir um item tira dos resultados
 * toda receita que o contém, essencial ou opcional. Busca própria para
 * achar o item sem mexer na busca de marcação; tocar de novo desfaz.
 */
function painelExclusao(): string {
  const termo = normalizarTexto(buscaExclusao);
  const candidatos = termo ? buscarIngredientes(INGREDIENTES, buscaExclusao).slice(0, 24) : [];
  return `<div class="exclusao" role="group" aria-label="Excluir ingrediente das receitas">
  <h3>🚫 Não tenho ou não quero algum item?</h3>
  <p>Exclui aqui e nenhuma receita com esse item aparece — nem como
  ingrediente opcional. Vale só para esta busca; tocar de novo desfaz.</p>
  ${excluidos.size ? `<div class="resumo-chips exclusao-chips">${[...excluidos].map((id) =>
    `<button class="resumo-chip resumo-chip-excluido" data-acao="excluir-ingrediente" data-valor="${id}"
      aria-label="Voltar a aceitar ${esc(nomeIngrediente(id))} nas receitas">🚫 ${esc(nomeIngrediente(id))} <span aria-hidden="true">×</span></button>`).join("")}</div>` : ""}
  <div class="busca exclusao-busca">
    <svg class="busca-icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
    <input id="busca-exclusao" type="search" placeholder="Excluir: coentro, leite, ovo…"
      value="${esc(buscaExclusao)}" aria-label="Buscar ingrediente para excluir" autocomplete="off" />
  </div>
  ${termo ? (candidatos.length
    ? `<div class="chips exclusao-candidatos">${candidatos.map((i) =>
        `<button class="chip chip-excluir ${excluidos.has(i.id) ? "chip-excluido" : ""}"
          data-acao="excluir-ingrediente" data-valor="${i.id}" aria-pressed="${excluidos.has(i.id)}">
          ${excluidos.has(i.id) ? "🚫 " : ""}${esc(i.nome)}</button>`).join("")}</div>`
    : `<p class="nota">Nada com esse nome no catálogo. Tenta outro termo.</p>`)
  : `<p class="nota">Digita o nome do item para excluir. Ex.: quem não come coentro exclui e ele some de todas as receitas.</p>`}
  </div>`;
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
    <div class="resumo-chips">${[...selecionados.values()].map((item) =>
      `<button class="resumo-chip" data-acao="ingrediente" data-valor="${item.ingredienteId}" aria-label="Remover ${esc(nomeComPreparo(item))}${item.usarPrimeiro ? " (usar logo)" : ""}">${esc(nomeComPreparo(item))}${item.usarPrimeiro ? ` <span class="resumo-usar-logo">⏰ usar logo</span>` : ""} <span aria-hidden="true">×</span></button>`).join("")}</div>
    <button class="resumo-limpar" data-acao="limpar">Limpar</button></div>` : ""}
  ${excluidos.size ? `<div class="resumo resumo-excluidos"><span class="resumo-titulo">Sem</span>
    <div class="resumo-chips">${[...excluidos].map((id) =>
      `<button class="resumo-chip resumo-chip-excluido" data-acao="excluir-ingrediente" data-valor="${id}" aria-label="Voltar a aceitar ${esc(nomeIngrediente(id))} nas receitas">🚫 ${esc(nomeIngrediente(id))} <span aria-hidden="true">×</span></button>`).join("")}</div>
    <button class="resumo-limpar" data-acao="limpar-excluidos">Limpar</button></div>` : ""}`;
}

/**
 * Painel da foto da geladeira, em etapas na própria tela de itens:
 * consentimento explícito antes de enviar, reconhecimento com cancelar,
 * confirmação item a item (caixa e confiança) e, em qualquer falha ou
 * recusa, a conferência manual de sempre com a foto à vista. Nada é
 * marcado sem a pessoa confirmar.
 */
function painelFoto(): string {
  if (!fotoEstado) return "";
  const previa = fotoUrl
    ? `<img class="foto-previa" src="${fotoUrl}" alt="Foto da sua geladeira escolhida para conferência" />`
    : "";
  if (fotoEstado === "consentimento") {
    return `<div class="foto-painel" role="group" aria-label="Consentimento para reconhecer a foto">
    ${previa}
    <h3>Reconhecer os itens desta foto?</h3>
    <p>Antes de enviar, o combinado, sem letra miúda: a foto é <strong>reduzida no seu
    aparelho</strong> e a versão reduzida é enviada para reconhecimento — ela
    <strong>passa pelo Google</strong> (modelo de visão) só para listar os itens.
    <strong>A gente não guarda a foto</strong>: nem aqui, nem no servidor. O que pode
    ficar é só a lista de itens que você confirmar, igual a marcar na mão.</p>
    <p>Fotografa só a geladeira ou a despensa: a foto pode mostrar mais do que comida
    (pessoas, documentos, a casa).</p>
    <label class="consentimento foto-consentimento">
      <input type="checkbox" id="foto-consentimento" ${fotoConsentimento ? "checked" : ""} />
      <span>Eu consinto em enviar esta foto reduzida para reconhecimento, sabendo que
      ela passa pelo Google e não é armazenada.</span></label>
    <div class="lista-acoes foto-acoes">
      <button class="botao laranja" data-acao="foto-enviar" ${fotoConsentimento ? "" : "disabled"}>Enviar para reconhecer</button>
      <button class="botao claro" data-acao="foto-manual">Não enviar: confiro na mão</button>
    </div>
    ${fotoConsentimento ? "" : `<p class="nota">Marque o consentimento para liberar o envio. Sem ele, a foto não sai do aparelho.</p>`}
    </div>`;
  }
  if (fotoEstado === "reconhecendo") {
    return `<div class="foto-painel" role="group" aria-label="Reconhecendo a foto">
    ${previa}
    <h3>Reconhecendo a foto…</h3>
    <p class="foto-espera" role="status">Reduzindo no aparelho e enviando para reconhecimento.
    Leva alguns segundos — nada é marcado sozinho, você confere item a item depois.</p>
    <div class="lista-acoes foto-acoes">
      <button class="botao claro" data-acao="foto-cancelar-envio">Cancelar envio</button>
    </div></div>`;
  }
  if (fotoEstado === "confirmar" && fotoItens) {
    const novos = fotoItens.filter((item) => !item.jaMarcado);
    const marcados = novos.filter((item) => fotoConfirmados.has(item.id)).length;
    return `<div class="foto-painel" role="group" aria-label="Confirmar itens reconhecidos na foto">
    ${previa}
    <h3>Parece que tem estes itens</h3>
    <p>A confiança é estimativa do reconhecimento, não certeza. Confere um a um:
    só entra o que ficar marcado aqui, e nada foi marcado ainda.</p>
    <ul class="foto-itens">${fotoItens.map((item) => {
      const porcentagem = Math.round(item.confianca * 100);
      return `<li class="foto-item ${item.jaMarcado ? "ja-marcado" : ""}">
      <label class="foto-item-rotulo">
        <input type="checkbox" data-foto-item="${esc(item.id)}"
          ${item.jaMarcado || fotoConfirmados.has(item.id) ? "checked" : ""}
          ${item.jaMarcado ? "disabled" : ""}
          aria-label="Confirmar ${esc(item.nome)} reconhecido na foto" />
        <span class="foto-item-nome">${esc(item.nome)}</span>
        ${item.jaMarcado ? `<span class="foto-ja-marcado">já marcado</span>` : ""}
      </label>
      <span class="foto-confianca" title="Confiança estimada do reconhecimento">
        <span class="foto-confianca-barra" aria-hidden="true"><span style="width:${porcentagem}%"></span></span>
        ${porcentagem}% de confiança</span>
      </li>`;
    }).join("")}</ul>
    ${fotoRestantesHoje !== undefined
      ? `<p class="nota">Restam ${fotoRestantesHoje} ${fotoRestantesHoje === 1 ? "reconhecimento" : "reconhecimentos"} de foto hoje neste endereço.</p>`
      : ""}
    <div class="lista-acoes foto-acoes">
      <button class="botao laranja" id="foto-confirmar" data-acao="foto-confirmar" ${marcados ? "" : "disabled"}>Marcar itens confirmados (${marcados})</button>
      <button class="botao claro" data-acao="foto-descartar">Não marcar nada</button>
    </div></div>`;
  }
  // Conferência manual: recusa, foto vazia, limite, erro ou sem chave.
  return `<div class="aviso foto-aviso">${previa}
  <p>${esc(fotoMensagem || "Confira a foto e marque abaixo os itens que você reconhece. Nada é aplicado sem sua confirmação.")}</p>
  <div class="lista-acoes foto-acoes">
    <button class="botao claro" data-acao="foto-fechar">Fechar a foto</button>
  </div></div>`;
}

/** Limpa a foto e o estado do painel, liberando a prévia da memória. */
function limparFoto(): void {
  if (fotoUrl) URL.revokeObjectURL(fotoUrl);
  fotoUrl = "";
  fotoArquivo = null;
  fotoEstado = "";
  fotoConsentimento = false;
  fotoItens = null;
  fotoConfirmados.clear();
  fotoRestantesHoje = undefined;
  fotoMensagem = "";
}

/**
 * Envia a foto consentida para reconhecimento e organiza a saída:
 * itens para confirmar um a um, ou conferência manual com a mensagem
 * honesta do motivo (sem chave, limite do dia, erro de rede...).
 */
async function enviarFoto(): Promise<void> {
  if (!fotoArquivo || !fotoConsentimento) return;
  fotoEstado = "reconhecendo";
  fotoMensagem = "";
  fotoCancelamento = new AbortController();
  renderizar();
  const resultado = await reconhecerFotoGeladeira(fotoArquivo, {
    sinal: fotoCancelamento.signal,
  });
  const cancelado = fotoCancelamento.signal.aborted;
  fotoCancelamento = null;
  if (cancelado) {
    fotoEstado = "manual";
    fotoMensagem = "Envio cancelado: a foto não foi reconhecida. Confere a foto e marca abaixo os itens que você reconhece — nada foi marcado.";
  } else if (!resultado.ok) {
    fotoEstado = "manual";
    fotoMensagem = `${resultado.mensagem} A foto continua aqui para conferência manual: marca abaixo o que você reconhece — nada foi marcado.`;
  } else if (!resultado.itens.length) {
    fotoEstado = "manual";
    fotoMensagem = "Não reconheci nenhum item do catálogo nessa foto. Confere a foto e marca na mão abaixo — nada foi marcado.";
  } else {
    fotoItens = itensParaConfirmacao(resultado.itens, new Set(selecionados.keys()));
    fotoConfirmados.clear();
    // Caixa nasce marcada só onde a confiança é alta; quem decide é a pessoa.
    fotoItens.forEach((item) => { if (item.sugeridoConfirmado) fotoConfirmados.add(item.id); });
    fotoRestantesHoje = resultado.restantesHoje;
    fotoEstado = "confirmar";
  }
  renderizar();
}

function etapaIngredientes(): string {
  const categorias = ["geladeira-e-freezer", "hortifruti", "despensa", "temperos"];
  const ordemGeladeira = ["ovo", "frango", "peito-frango", "carne-moida", "carne", "contrafile", "patinho", "peixe", "tilapia", "sardinha", "atum", "presunto", "linguica", "queijo-mussarela", "queijo-coalho", "queijo-minas", "requeijao", "leite", "creme-de-leite", "manteiga", "camarao", "sururu", "bacalhau", "carne-de-sol", "bacon", "queijo-parmesao", "iogurte", "tambaqui", "pacu", "leite-condensado"];
  const ordenar = (itens: typeof INGREDIENTES) => [...itens].sort((a, b) => {
    const pa = ordemGeladeira.indexOf(a.id); const pb = ordemGeladeira.indexOf(b.id);
    return (pa === -1 ? 999 : pa) - (pb === -1 ? 999 : pb);
  });
  const termo = normalizarTexto(busca);
  const visiveis = buscarIngredientes(INGREDIENTES, busca);
  return `${indicadorEtapas()}${hero()}${atalhoComuns()}<section class="ingredientes-secao" id="ingredientes">
  <div class="painel-cabeca ingredientes-cabeca"><h2>Marca o que tem em casa</h2></div>
  <div class="busca">
    <svg class="busca-icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
    <input id="busca" type="search" placeholder="Digita: tomate, frango, cuscuz…" value="${esc(busca)}" aria-label="Buscar ingrediente" autocomplete="off" />
  </div>
  <div class="busca-acoes">
    <button class="botao" data-acao="voz"><span aria-hidden="true">🎙</span> Falar itens</button>
    <label class="botao claro" for="foto"><span aria-hidden="true">📷</span> Foto geladeira</label><input id="foto" type="file" accept="image/*" capture="environment" hidden />
  </div>
  <p class="foto-nota">Na foto da geladeira, nada sai do aparelho sem você consentir na tela seguinte:
  a foto é reduzida aqui e enviada para reconhecimento (passa pelo Google). A gente não guarda a foto.</p>
  ${suportaReconhecimento() ? "" : `<p class="aviso" role="status">Falar itens não funciona neste navegador (ele não tem reconhecimento de voz). Use a busca ou os chips abaixo — o resto do app funciona igual.</p>`}
  ${vozMensagem ? `<p class="aviso" role="status">${esc(vozMensagem)}</p>` : ""}
  ${vozItens ? `<div class="voz-confirmacao" role="group" aria-label="Confirmar itens entendidos pela voz">
    <h3>Entendi estes itens</h3>
    <div class="resumo-chips">${vozItens.map((id) => `<span class="resumo-chip">${esc(nomeComPreparo({ ingredienteId: id, preparo: vozPreparos.get(id) }))}</span>`).join("")}</div>
    <p>Nada foi marcado ainda. Confere e decide:</p>
    <div class="lista-acoes">
      <button class="botao laranja" data-acao="voz-marcar">Marcar estes itens</button>
      <button class="botao claro" data-acao="voz-cancelar">Cancelar</button>
    </div></div>` : ""}
  ${perfil && perfil.despensa.length ? `<div class="despensa-banner">
    <p>Você tem uma despensa salva neste navegador (${perfil.despensa.length} ${perfil.despensa.length === 1 ? "item" : "itens"}). Ela <strong>não</strong> entra sozinha: só quando você pedir.</p>
    <button class="botao" data-acao="usar-despensa">Usar minha despensa</button></div>` : ""}
  ${perfil && perfil.basicos.length ? `<div class="despensa-banner basicos-banner">
    <p>Seus básicos de sempre (${perfil.basicos.map(nomeIngrediente).join(", ")}) estão
    <strong>${perfil.basicosAtivos ? "ligados" : "desligados"}</strong>:
    ${perfil.basicosAtivos
      ? "eles contam como marcados nos resultados, sem aparecer pré-selecionados aqui."
      : "eles não contam em nada até você ligar."}</p>
    <button class="botao" data-acao="basicos-alternar" aria-pressed="${perfil.basicosAtivos}">${perfil.basicosAtivos ? "Desligar básicos" : "Ligar básicos"}</button></div>` : ""}
  ${painelFoto()}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <p class="ingredientes-nota">São ${INGREDIENTES.length} itens marcáveis, com cortes de carne e tipos de peixe separados. Só conta o que você marcar aqui — nada vem pré-selecionado. Não achou? Busca pelo nome ou fala os itens.</p>
  ${visiveis.length ? categorias.map((categoria) => {
    const itens = ordenar(visiveis.filter((i) => i.categoria === categoria));
    if (!itens.length) return "";
    const totalCategoria = INGREDIENTES.filter((i) => i.categoria === categoria).length;
    const rotulo = categoria === "geladeira-e-freezer" ? "Geladeira e freezer" : categoria[0]!.toUpperCase() + categoria.slice(1);
    // Com o catálogo grande, a seção mostra os mais comuns primeiro e
    // expande a pedido; item marcado nunca fica escondido, e busca
    // sempre mostra todos os resultados dela.
    const LIMITE_CHIPS = 28;
    const expandida = Boolean(termo) || categoriasExpandidas.has(categoria);
    const mostrados = expandida ? itens
      : itens.filter((i, indice) => indice < LIMITE_CHIPS || selecionados.has(i.id));
    const escondidos = itens.length - mostrados.length;
    const conta = termo ? `${itens.length} de ${totalCategoria}` : `${totalCategoria}`;
    return `<div class="categoria-bloco">
    <h3 class="categoria"><span>${rotulo}</span><span class="categoria-conta">${conta}</span></h3>
    <div class="chips ingredientes-chips">${mostrados.map((i) => chip("ingrediente", i.id, i.nome, selecionados.has(i.id))).join("")}</div>
    ${escondidos > 0 ? `<button class="mini-botao grande mostrar-mais" data-acao="expandir-categoria" data-valor="${categoria}" aria-expanded="false">Mostrar mais ${escondidos} itens de ${rotulo.toLowerCase()}</button>` : ""}
    ${expandida && !termo && itens.length > LIMITE_CHIPS ? `<button class="mini-botao grande mostrar-mais" data-acao="expandir-categoria" data-valor="${categoria}" aria-expanded="true">Mostrar menos</button>` : ""}
    </div>`;
  }).join("") : `<div class="vazio">
    <p><strong>Nada com esse nome por aqui.</strong><br />Tenta outro termo ou limpa a busca pra ver tudo.</p></div>`}
  ${painelExclusao()}
  ${selecionados.size ? `<div class="quantidades"><h3>Quantidade e usar logo</h3>
  <p class="quantidades-dica">Opcional: a quantidade ajuda a acertar a porção. Se marcar
  menos do que uma receita pede (1 ovo para uma receita de 4), ela não entra em
  “dá pra fazer agora” — o card avisa a quantidade curta, com os números. Marca
  <strong>“usar logo”</strong> no que você quer aproveitar primeiro e as receitas com
  esse item sobem no ranking — a gente não adivinha validade, quem sabe é você.</p>
  ${[...selecionados.values()].map((item) => {
    // Unidade esperada: a mesma que as receitas pedem para este item.
    const { unidade, exemplo } = unidadeEsperada(item.ingredienteId, RECEITAS, INGREDIENTES);
    return `
    <div class="quantidade-item"><strong>${esc(nomeIngrediente(item.ingredienteId))}</strong>
    <label class="quantidade-campo"><span>Qtd. aprox. em ${esc(unidade)}</span>
      <input type="number" min="0" step="any" inputmode="decimal" placeholder="${formatarNumero(exemplo)}"
        aria-label="Quantidade aproximada de ${esc(nomeIngrediente(item.ingredienteId))} em ${esc(unidade)}"
        data-quantidade="${item.ingredienteId}" value="${item.quantidadeAproximada ?? ""}" />
      <span class="quantidade-unidade">${esc(unidade)}</span></label>
    <small class="quantidade-exemplo">Ex.: ${formatarNumero(exemplo)} ${esc(unidade)} é o que uma receita típica pede.</small>
    ${preparosDoIngrediente(item.ingredienteId).length ? `<div class="preparo" role="group" aria-label="Preparo de ${esc(nomeIngrediente(item.ingredienteId))}">
      <span class="preparo-rotulo">Como está em casa?</span>
      <button class="preparo-botao" data-acao="preparo" data-valor="${item.ingredienteId}:"
        aria-pressed="${!item.preparo}">inteiro / em pedaço</button>
      ${preparosDoIngrediente(item.ingredienteId).map((preparo) => `<button class="preparo-botao" data-acao="preparo" data-valor="${item.ingredienteId}:${preparo}"
        aria-pressed="${item.preparo === preparo}">${PREPAROS[preparo].rotulo}</button>`).join("")}
      <small class="preparo-dica">${item.preparo
        ? `Conta como ${esc(nomeIngrediente(PREPAROS[item.preparo].satisfazId).toLowerCase())} nas receitas — um item só, sem duplicar.`
        : `Se já está ${PREPAROS[preparosDoIngrediente(item.ingredienteId)[0]!].rotulo}, marca aqui: conta como ${esc(nomeIngrediente(PREPAROS[preparosDoIngrediente(item.ingredienteId)[0]!].satisfazId).toLowerCase())}, sem marcar dois itens.`}</small>
    </div>` : ""}
    <label class="vencer"><input type="checkbox" data-vencer="${item.ingredienteId}" ${item.usarPrimeiro ? "checked" : ""} />
      <span>⏰ Usar logo — prioriza receitas com ${esc(nomeIngrediente(item.ingredienteId).toLowerCase())}</span></label></div>`;
  }).join("")}</div>` : ""}
  </section>
  ${selecionados.size
    ? barraAcao("Marca o que<br />tem aí", "Continuar: o que quero agora")
    // Estado vazio: no laptop os ingredientes ficam abaixo da dobra e um
    // "Continuar" que só mostra aviso fora da vista parece quebrado. O
    // botão diz o que falta e rola até os itens para marcar.
    : barraAcao("Nada marcado<br />ainda", "Marca pelo menos 1 item abaixo", "ir-ingredientes")}`;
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
  ${chip("tempo", "45", "⏱ Até 45 minutos", filtros.minutosMaximos === 45)}
  ${chip("tempo", "60", "⏱ Até 1 hora", filtros.minutosMaximos === 60)}
  ${chip("panela", "1", "🍳 Uma panela só", Boolean(filtros.umaPanelaSo))}
  ${chip("surpresa", "1", "🔀 Não sei o que quero", false)}</div>
  <p class="nota">Sem marcar tempo, vale qualquer duração.</p></div>
  <div class="grupo"><h3>Quanto pode faltar?</h3><div class="chips">
  ${chip("faltantes", "0", "✅ Nada: só com o que tenho", filtros.faltantesMaximos === 0)}
  ${chip("faltantes", "1", "🧺 Falta no máximo 1 item", filtros.faltantesMaximos === 1)}
  ${chip("faltantes", "2", "🧺🧺 Falta no máximo 2 itens", filtros.faltantesMaximos === 2)}
  </div>
  <p class="nota">Sem marcar, mostramos também o que vale comprar um item.</p></div>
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
  <p class="nota">${METODO_ESTIMATIVA}</p></div>
  </section>${barraAcao("Tudo opcional,<br />tudo combinável", "Ver o que dá pra fazer", "avancar", true)}`;
}

/**
 * Foto ilustrativa da receita: a própria do prato quando já existe, senão
 * a da categoria coerente (frango, peixe, massa, doce...). O selo vem de
 * imagemReceita e distingue os dois casos — "foto ilustrativa do prato"
 * × "foto ilustrativa" — para nunca apresentar foto de categoria como se
 * fosse do prato.
 */
function arteReceita(r: Recipe): string {
  // Receita própria com foto do aparelho: a foto é da pessoa, e o
  // selo diz isso ("foto sua"), nunca "foto ilustrativa".
  if (ehIdMinhaReceita(r.id)) {
    const foto = fotoDaMinhaReceita(minhasReceitas, r.id);
    if (foto) {
      return `<div class="receita-arte"><img src="${foto}" alt="Foto sua de ${esc(r.titulo.toLowerCase())}" loading="lazy" /><span class="receita-arte-selo">foto sua</span></div>`;
    }
  }
  const imagem = imagemReceita(r);
  return `<div class="receita-arte"><img src="${imagem.src}" alt="${esc(imagem.alt)}" loading="lazy" /><span class="receita-arte-selo">${esc(imagem.selo)}</span></div>`;
}

function cartaoReceita(resultado: ReturnType<typeof combinarReceitas>[number]): string {
  const r = resultado.receita;
  const selo = resultado.camada === "agora" ? "Dá pra fazer agora" : resultado.camada === "quase-la" ? "Quase lá" : "Vale comprar um item";
  const classe = resultado.camada === "quase-la" ? "quase" : resultado.camada === "vale-comprar" ? "comprar" : "agora";
  const minha = ehIdMinhaReceita(r.id);
  return `<article class="receita ${classe}">${arteReceita(r)}
  <div class="receita-topo"><span class="selo ${classe}">${selo}</span>${minha ? `<span class="selo-sua-receita">Sua receita</span>` : ""}
  <button class="favoritar ${favoritas.has(r.id) ? "ativa" : ""}" data-acao="favorita" data-valor="${r.id}"
    aria-pressed="${favoritas.has(r.id)}" aria-label="${favoritas.has(r.id) ? "Desfavoritar" : "Favoritar"} ${esc(r.titulo)}">${favoritas.has(r.id) ? "♥" : "♡"}</button></div>
  <h3>${esc(r.titulo)}</h3>
  <ul class="meta-pilulas">
    <li>⏱ ${r.minutos} min</li><li>🍽 ${r.porcoes} porç${r.porcoes > 1 ? "ões" : "ão"}</li>
    <li>${rotuloDificuldade(r)}</li><li>🍳 ${rotuloPanelas(r)}</li>
    <li>${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}</li>${r.versaoAdaptada ? "<li>versão adaptada</li>" : ""}${resultado.itensUsarLogo.length ? `<li class="pilula-usar-logo">⏰ usa logo: ${resultado.itensUsarLogo.map((id) => esc(nomeIngrediente(id).toLowerCase())).join(", ")}</li>` : ""}${resultado.quantidadesInsuficientes.map((curta) => `<li class="pilula-quantidade-curta">⚠ quantidade curta: ${esc(nomeIngrediente(curta.marcadoId).toLowerCase())} ${formatarNumero(curta.tem)} de ${formatarNumero(curta.precisa)} ${esc(curta.unidade)}</li>`).join("")}${seloJaFez(r.id)}
  </ul>
  <p class="receita-explicacao">${esc(resultado.explicacao)}</p>
  ${resultado.faltantesEssenciais.length ? `<div class="faltantes-acoes">
    <span class="faltantes-rotulo">Falta, mas se tiver:</span>
    ${resultado.faltantesEssenciais.map((id) => {
      // Corte já marcado sem preparo (patinho) + faltante carne moída:
      // oferece declarar o preparo no item que já existe, em vez de
      // marcar um segundo item e duplicar a quantidade do mesmo pedaço.
      const curta = resultado.quantidadesInsuficientes.find((c) => c.ingredienteId === id);
      if (curta) {
        return `<span class="faltante-item">${esc(nomeIngrediente(id))}
      <span class="faltante-curta">você marcou ${formatarNumero(curta.tem)} de ${formatarNumero(curta.precisa)} ${esc(curta.unidade)}</span></span>`;
      }
      const oportunidade = oportunidadePreparo([...selecionados.values()], id);
      return oportunidade
        ? `<span class="faltante-item">${esc(nomeIngrediente(id))}
      <button class="tenho-botao" data-acao="tenho-preparo" data-valor="${oportunidade.ingredienteId}:${oportunidade.preparo}"
        aria-label="Meu ${esc(nomeIngrediente(oportunidade.ingredienteId).toLowerCase())} está ${PREPAROS[oportunidade.preparo].rotulo}: declarar o preparo e recalcular">Tenho ${PREPAROS[oportunidade.preparo].rotulo}</button></span>`
        : `<span class="faltante-item">${esc(nomeIngrediente(id))}
      <button class="tenho-botao" data-acao="tenho-isso" data-valor="${id}"
        aria-label="Tenho ${esc(nomeIngrediente(id))}: marcar e recalcular">Tenho</button>
      <button class="tenho-botao" data-acao="comprar" data-valor="${esc(nomeIngrediente(id))}" data-camada="${resultado.camada}"
        aria-label="Pôr ${esc(nomeIngrediente(id))} na lista pra comprar depois">Lista pra amanhã</button></span>`;
    }).join("")}
  </div>` : ""}
  ${minha
    ? `<p class="receita-nutri"><small>Receita sua, cadastrada neste aparelho — sem estimativa de calorias.</small></p>`
    : `<p class="receita-nutri"><span><strong>${r.caloriasEstimadas}</strong> kcal</span>
  <span><strong>${r.proteinaEstimadaGramas} g</strong> de proteína</span><small>estimativa por porção</small></p>`}
  <div class="receita-acoes">
    <button class="botao laranja receita-abrir" data-acao="receita" data-valor="${r.id}" data-camada="${resultado.camada}">Ver receita <span aria-hidden="true">→</span></button>
    ${minha ? "" : `<button class="botao claro receita-compartilhar" data-acao="compartilhar-card" data-valor="${r.id}"
      aria-label="Compartilhar card: hoje dá pra fazer ${esc(r.titulo)}">↗ Card</button>`}
  </div></article>`;
}

function etapaResultados(): string {
  // Básicos só entram se a pessoa configurou e ligou no perfil; eles
  // contam no matching sem virar pré-seleção na tela de itens.
  const basicos = basicosParaMatching(perfil)
    .filter((id) => INGREDIENTE_POR_ID.has(id) && !selecionados.has(id))
    .map((ingredienteId) => ({ ingredienteId }));
  const marcados = [...selecionados.values(), ...basicos];
  // Exclusões da busca entram no filtro do motor: receita com item
  // excluído sai, e o desbloqueio nunca sugere o item de volta.
  filtros.excluidos = [...excluidos];
  // Mesmo motor e mesmas regras estritas para catálogo e receitas
  // próprias; o desbloqueio também enxerga as receitas da pessoa.
  const resultados = combinarComMinhasReceitas(RECEITAS, minhasReceitas, marcados, filtros);
  const desbloqueio = itensParaDesbloquear(todasReceitas(), marcados, filtros);
  // Coleção pessoal importada: seção própria, sem misturar no
  // catálogo e sem inventar calorias. Filtro de culinária/estado
  // esconde a seção (importada não tem esses dados); tempo máximo
  // filtra só quem informou o tempo.
  const importadasResultado = filtros.culinaria || filtros.uf
    ? []
    : combinarReceitasImportadas(
        receitasImportadas,
        marcados.map((item) => item.ingredienteId),
        {
          dieta: filtros.dieta,
          restricoes: filtros.restricoes,
          assumirBasicosCozinha: filtros.assumirBasicosCozinha === true,
          excluidos: [...excluidos],
        },
      ).filter(
        (item) =>
          !filtros.minutosMaximos ||
          !item.receita.minutos ||
          item.receita.minutos <= filtros.minutosMaximos,
      );
  const camadas = [["agora", "Dá pra fazer agora"], ["quase-la", "Quase lá"], ["vale-comprar", "Vale comprar um item"]] as const;
  const descricoes: Record<string, string> = {
    "agora": "Só com o que você marcou. É pegar e cozinhar.",
    "quase-la": "Falta pouquinho — dá pra adaptar, completar ou tocar em “Tenho” se tiver em casa.",
    "vale-comprar": "Falta o ingrediente principal: comprando ele, essas destravam.",
  };
  const vazias: Record<string, string> = {
    "agora": "Nenhuma receita fecha só com os itens marcados ainda. Olha o “quase lá” ou acrescenta um item abaixo para desbloquear.",
    "quase-la": "Nenhuma receita está a pouquinhos itens de distância com esses filtros.",
    "vale-comprar": "Nenhuma receita está a um ingrediente principal de distância com esses filtros.",
  };
  const nomesBasicos = BASICOS_COZINHA.map(nomeIngrediente).join(", ");
  return `${indicadorEtapas()}<section class="resultados">
  <div class="painel-cabeca resultados-cabeca"><h2>Olha o que dá pra montar</h2>
  <p>${resultados.length} ideia${resultados.length === 1 ? "" : "s"} a partir dos seus ${selecionados.size} itens${basicos.length ? `, contando seus ${basicos.length} básicos de sempre` : ""}, da mais pronta pra mais distante.${excluidos.size ? ` Receitas com ${[...excluidos].map((id) => esc(nomeIngrediente(id).toLowerCase())).join(", ")} ficaram de fora, como você pediu.` : ""}${importadasResultado.length ? ` Mais ${importadasResultado.length} da sua coleção pessoal, no fim da tela.` : ""}</p>
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <div class="basicos-cozinha" role="group" aria-label="Básicos de cozinha assumidos">
    <p>${filtros.assumirBasicosCozinha
      ? `<strong>Assumindo básicos de cozinha:</strong> ${esc(nomesBasicos)}. Eles não foram marcados por você — se não tiver algum, desliga aqui.`
      : `<strong>Básicos de cozinha desligados:</strong> ${esc(nomesBasicos)} só contam se você marcar. Faltando, eles aparecem como faltante leve nos cards.`}</p>
    <button class="mini-botao grande" data-acao="basicos-cozinha-alternar"
      aria-pressed="${Boolean(filtros.assumirBasicosCozinha)}">${filtros.assumirBasicosCozinha ? "Desligar básicos" : "Assumir básicos"}</button>
  </div>
  <details class="metodo-estimativa"><summary>Como calorias e proteína são estimadas</summary>
  <p>${METODO_ESTIMATIVA}</p></details></div>
  ${desbloqueio.length ? `<section class="desbloqueio" aria-label="Acrescentar para desbloquear">
    <p class="desbloqueio-titulo">🔓 Tem mais alguma coisa aí? <span>Acrescentar desbloqueia:</span></p>
    <ul class="desbloqueio-lista">${(desbloqueioExpandido ? desbloqueio : desbloqueio.slice(0, 4)).map((item) => `<li>
      <span class="desbloqueio-texto"><strong>${esc(nomeIngrediente(item.ingredienteId))}</strong>
      <small>${item.novasAgora ? `+${item.novasAgora} ${item.novasAgora === 1 ? "pronta" : "prontas"}` : ""}${item.novasAgora && item.novasReceitas ? " · " : ""}${item.novasReceitas ? `+${item.novasReceitas} ${item.novasReceitas === 1 ? "ideia" : "ideias"}` : ""}</small></span>
      <button class="tenho-botao" data-acao="tenho-isso" data-valor="${item.ingredienteId}"
        aria-label="Tenho ${esc(nomeIngrediente(item.ingredienteId))}: marcar e recalcular">Tenho</button>
    </li>`).join("")}
    ${desbloqueio.length > 4 ? `<li class="desbloqueio-mais"><button class="desbloqueio-ver-mais" data-acao="expandir-desbloqueio"
      aria-expanded="${desbloqueioExpandido}">${desbloqueioExpandido ? "ver menos" : `ver mais ${desbloqueio.length - 4}`}</button></li>` : ""}
    </ul>
  </section>` : ""}
  ${resultados.length ? camadas.map(([camada, titulo]) => {
    const itens = resultados.filter((r) => r.camada === camada);
    const expandida = camadasExpandidas.has(camada);
    const mostrados = expandida ? itens : itens.slice(0, 12);
    return `<div class="camada">
      <div class="camada-cabeca"><h3>${titulo}</h3><span class="camada-conta">${itens.length}</span></div>
      <p class="camada-desc">${itens.length ? descricoes[camada] : vazias[camada]}</p>
      ${itens.length ? `<div class="grade">${mostrados.map(cartaoReceita).join("")}</div>
      ${itens.length > mostrados.length ? `<button class="mini-botao grande mostrar-mais" data-acao="expandir-camada" data-valor="${camada}" aria-expanded="false">Mostrar as outras ${itens.length - mostrados.length} de ${itens.length} nesta camada</button>` : ""}
      ${expandida && itens.length > 12 ? `<button class="mini-botao grande mostrar-mais" data-acao="expandir-camada" data-valor="${camada}" aria-expanded="true">Mostrar menos nesta camada</button>` : ""}` : ""}
    </div>`;
  }).join("") : ""}
  ${importadasResultado.length ? `<div class="camada colecao-pessoal-resultados">
    <div class="camada-cabeca"><h3>Da sua coleção pessoal</h3><span class="camada-conta">${importadasResultado.length}</span></div>
    <p class="camada-desc">Receitas que você importou por link, cruzadas com os itens marcados. Ficam só neste aparelho, para o seu uso pessoal.</p>
    <div class="grade">${importadasResultado.map((item) => htmlCartaoReceitaImportada(item.receita, item)).join("")}</div>
  </div>` : ""}
  ${!resultados.length && !importadasResultado.length ? `<div class="painel vazio">
  <p><strong>Com esses itens, ainda não fechou uma receita.</strong><br />
  Acrescenta um item no painel acima, relaxa um filtro ou escolhe uma base como ovo, arroz, macarrão ou cuscuz.</p></div>` : ""}
  </section>${barraAcao("Achou alguma<br />pra hoje?", "Nova busca", "reiniciar", true)}`;
}

/**
 * Prévia do card compartilhável "hoje dá pra fazer X": é exatamente o
 * que sai pelo menu de compartilhar (chamada, resumo e link da receita).
 * Nada dos ingredientes marcados nem do perfil entra no card — a nota
 * abaixo do card diz isso para a pessoa compartilhar sem receio.
 */
function secaoCartaoCompartilhavel(r: Recipe): string {
  const cartao = cartaoCompartilhavel(r, linkDaReceita(r));
  const imagem = imagemReceita(r);
  return `<section class="painel detalhe-secao cartao-compartilhavel-secao" aria-labelledby="cartao-compartilhavel-titulo">
  <h3 id="cartao-compartilhavel-titulo">↗ Card pra compartilhar</h3>
  <div class="cartao-compartilhavel">
    <img class="cartao-compartilhavel-foto" src="${imagem.src}" alt="${esc(imagem.alt)}" loading="lazy" />
    <div class="cartao-compartilhavel-corpo">
      <p class="cartao-compartilhavel-marca">Dá pra Fazer</p>
      <p class="cartao-compartilhavel-chamada">Hoje dá pra fazer <strong>${esc(r.titulo)}</strong></p>
      <p class="cartao-compartilhavel-resumo">${esc(cartao.resumo)}</p>
      <p class="cartao-compartilhavel-rodape">Com o que você já tem em casa 🍳</p>
    </div>
  </div>
  <p class="nota">Só vai o nome da receita, esse resumo e o link dela. Seus ingredientes, sua despensa e seus dados ficam com você.</p>
  <div class="cartao-compartilhavel-acoes">
    <button class="botao laranja" data-acao="compartilhar-card" data-valor="${r.id}">Compartilhar card</button>
    <button class="botao claro" data-acao="copiar-link-receita">Copiar link</button>
  </div>
  </section>`;
}

function detalheReceita(r: Recipe): string {
  const passo = r.passos[Math.min(passoAtual, r.passos.length - 1)]!;
  const porcoes = porcoesDetalhe ?? r.porcoes;
  const minha = ehIdMinhaReceita(r.id);
  return `<article class="detalhe">
  <div class="detalhe-hero">
    <button class="detalhe-voltar" data-acao="fechar-receita"><span aria-hidden="true">←</span> Receitas</button>
    <button class="favoritar ${favoritas.has(r.id) ? "ativa" : ""}" data-acao="favorita" data-valor="${r.id}"
      aria-pressed="${favoritas.has(r.id)}" aria-label="${favoritas.has(r.id) ? "Desfavoritar" : "Favoritar"} ${esc(r.titulo)}">${favoritas.has(r.id) ? "♥" : "♡"}</button>
    <div class="detalhe-arte">${arteReceita(r)}</div>
    <p class="detalhe-culinaria">${minha ? `<span class="selo-sua-receita">Sua receita</span> ` : ""}${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}${r.versaoAdaptada ? " · versão adaptada" : ""}</p>
    <h2>${esc(r.titulo)}</h2>
    <ul class="meta-pilulas claras">
      <li>⏱ ${r.minutos} min</li><li>🍽 ${porcoes} porç${porcoes > 1 ? "ões" : "ão"}</li>
      <li>${rotuloDificuldade(r)}</li><li>🍳 ${rotuloPanelas(r)}</li>
      ${minha ? "" : `<li>${r.caloriasEstimadas} kcal</li><li>${r.proteinaEstimadaGramas} g de proteína</li>`}${seloJaFez(r.id)}
    </ul>
    <div class="detalhe-acoes">
      ${feitaEm(historico, r.id)
        ? `<button class="mini-botao grande" data-acao="desfazer-feita" data-valor="${r.id}">✓ Você fez em ${dataCurta(feitaEm(historico, r.id)!)} — desfazer</button>`
        : `<button class="mini-botao grande" data-acao="fiz-essa" data-valor="${r.id}">✓ Fiz essa</button>`}
      ${minha
        ? `<button class="mini-botao grande" data-acao="minha-editar" data-valor="${r.id}">Editar minha receita</button>`
        : `<button class="mini-botao grande" data-acao="compartilhar-card" data-valor="${r.id}">↗ Compartilhar card</button>
      <button class="mini-botao grande" data-acao="copiar-link-receita">Copiar link</button>`}
    </div>
  </div>
  ${minha ? "" : secaoCartaoCompartilhavel(r)}
  ${r.observacao ? `<p class="aviso">${esc(r.observacao)}</p>` : ""}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <section class="painel detalhe-secao"><h3>Ingredientes</h3>
  <div class="porcoes" role="group" aria-label="Ajustar porções">
    <span>Porções</span>
    <button class="mini-botao" data-acao="porcoes" data-valor="-1" ${porcoes <= 1 ? "disabled" : ""} aria-label="Diminuir porções">−</button>
    <strong aria-live="polite">${porcoes}</strong>
    <button class="mini-botao" data-acao="porcoes" data-valor="1" ${porcoes >= 6 ? "disabled" : ""} aria-label="Aumentar porções">+</button>
    <small>quantidades ajustadas de 1 a 6 porções (receita original: ${r.porcoes})</small>
  </div>
  <ul class="checklist">${r.ingredientes.map((i) => {
    // Substituto explícito marcado também conta como "você tem", com o
    // nome do que a pessoa realmente marcou (ex.: patinho por carne).
    const substitutoMarcado = (i.substitutos ?? []).find((id) => selecionados.has(id));
    // Preparo declarado também: patinho moído aparece como ele mesmo,
    // nomeado, no lugar da carne moída — nunca como troca silenciosa.
    const porPreparo = [...selecionados.values()].find(
      (item) => item.preparo && PREPAROS[item.preparo].satisfazId === i.ingredienteId
        && PREPAROS[item.preparo].cortes.includes(item.ingredienteId),
    );
    // Básico ligado no perfil também conta como "você tem", identificado.
    const basicoAtivo = basicosParaMatching(perfil).includes(i.ingredienteId);
    // Substituição dirigida marcada também conta, sempre nomeada como
    // troca ("trocando X por Y" + nota), nunca em silêncio — e nunca
    // para o principal, igual ao motor de matching.
    const troca = !selecionados.has(i.ingredienteId) && i.ingredienteId !== r.principalId
      ? substituicaoDirigida(i.ingredienteId, new Set(selecionados.keys()), excluidos)
      : undefined;
    const tem = selecionados.has(i.ingredienteId) || Boolean(substitutoMarcado) || Boolean(porPreparo) || basicoAtivo || Boolean(troca);
    const quantidade = escalarQuantidade(i.quantidade, r.porcoes, porcoes, i.unidade);
    // Quantidade curta também no detalhe: marcou 1 ovo e aqui pede 4,
    // o "você tem" sozinho enganava. Compara com a quantidade já
    // escalada para as porções escolhidas na tela.
    const selecaoDoItem = selecionados.get(i.ingredienteId) ?? porPreparo
      ?? (substitutoMarcado ? selecionados.get(substitutoMarcado) : undefined)
      ?? (troca ? selecionados.get(troca.paraId) : undefined);
    const curta = selecaoDoItem?.quantidadeAproximada !== undefined
      && selecaoDoItem.quantidadeAproximada < quantidade
      ? selecaoDoItem.quantidadeAproximada
      : undefined;
    return `<li class="${tem && curta === undefined ? "tem" : "falta"}"><span class="check" aria-hidden="true">${tem && curta === undefined ? "✓" : "!"}</span>
    <span class="check-texto"><strong>${esc(nomeIngrediente(i.ingredienteId))}</strong>
    <small>${formatarNumero(quantidade)} ${esc(i.unidade)}${i.essencial ? "" : " · opcional"}${curta !== undefined ? ` · quantidade curta: você marcou ${formatarNumero(curta)} ${esc(i.unidade)} — reduz as porções ou completa` : tem ? ` · você tem${porPreparo && !selecionados.has(i.ingredienteId) ? ` (${esc(nomeIngrediente(porPreparo.ingredienteId))} ${PREPAROS[porPreparo.preparo!].rotulo})` : substitutoMarcado && !selecionados.has(i.ingredienteId) ? ` (${esc(nomeIngrediente(substitutoMarcado))})` : troca ? ` (trocando ${esc(nomeIngrediente(troca.deId).toLowerCase())} por ${esc(nomeIngrediente(troca.paraId).toLowerCase())}${troca.nota ? ` — ${esc(troca.nota)}` : ""})` : basicoAtivo && !selecionados.has(i.ingredienteId) ? " (básico de sempre)" : ""}` : " · falta"}</small></span>
    ${tem ? "" : `<button class="mini-botao" data-acao="comprar" data-valor="${esc(nomeIngrediente(i.ingredienteId))}">Pôr na lista</button>`}</li>`;
  }).join("")}</ul>
  ${minha ? `<p class="nota">Receita sua: o app não inventa estimativa de calorias nem de proteína para ela.</p>` : `<details class="metodo-estimativa"><summary>Calorias e proteína: estimativa por porção</summary>
  <p>${METODO_ESTIMATIVA}</p></details>`}</section>
  <section class="painel detalhe-secao"><h3>Temperos</h3>
  ${r.temperos.length ? `<ul class="temperos">${r.temperos.map((t) => `<li>
    <div class="tempero-topo"><strong>${esc(t.nome)}</strong>
    <span class="tempero-tag ${t.essencial ? "essencial" : ""}">${t.essencial ? "essencial" : "opcional"}</span></div>
    <p>${esc(t.quantidade)} · ${esc(t.momento)}</p>
    <p class="tempero-sub">Sem ele? ${esc(t.substituicao)}.</p></li>`).join("")}</ul>` : `<p class="nota">Você não cadastrou temperos nesta receita. Temperar do seu jeito, como sempre fez.</p>`}</section>
  <section class="painel detalhe-secao cozinhar"><h3>Modo de cozinhar</h3>
  <div class="passo-progresso" aria-hidden="true">${r.passos.map((_, i) =>
    `<span class="${i <= passoAtual ? "ativo" : ""}"></span>`).join("")}</div>
  <p class="passo"><span class="passo-numero">Passo ${passoAtual + 1} de ${r.passos.length}</span>${esc(passo)}</p>
  <div class="passo-botoes">
    <button class="botao claro" data-acao="passo" data-valor="-1" ${passoAtual === 0 ? "disabled" : ""}><span aria-hidden="true">←</span> Anterior</button>
    <button class="botao laranja" data-acao="passo" data-valor="1" ${passoAtual >= r.passos.length - 1 ? "disabled" : ""}>Próximo passo <span aria-hidden="true">→</span></button>
  </div>
  <div class="maos-livres ${maosLivres ? "ativo" : ""}">
    <div class="maos-livres-cabeca">
      <strong>🎙 Mãos livres</strong>
      <button class="botao ${maosLivres ? "claro" : "laranja"}" data-acao="maos-livres" aria-pressed="${maosLivres}">
        ${maosLivres ? "Desligar" : "Ligar mãos livres"}</button>
    </div>
    <p>${maosLivres
      ? "Ligado: lê cada passo em voz alta e ouve os comandos <strong>“próximo”</strong>, <strong>“anterior”</strong>, <strong>“repetir”</strong> e <strong>“parar”</strong>. A tela fica acesa enquanto você cozinha."
      : "Lê o passo em voz alta, aceita comandos de voz (próximo, anterior, repetir, parar) e mantém a tela acesa."}</p>
    ${!suportaLeitura() ? `<p class="maos-aviso">Este navegador não lê em voz alta. Os botões Anterior/Próximo e os timers funcionam normalmente.</p>` : ""}
    ${!suportaReconhecimento() ? `<p class="maos-aviso">Este navegador não ouve comandos de voz (sem reconhecimento de voz). A leitura em voz alta e os botões continuam funcionando.</p>` : ""}
    ${maosMensagem ? `<p class="maos-aviso" role="status">${esc(maosMensagem)}</p>` : ""}
    <div class="cozinhar-extras">
      <button class="mini-botao grande" data-acao="ouvir-passo" ${suportaLeitura() ? "" : "disabled"}>🔊 Ouvir este passo</button>
      <button class="mini-botao grande" data-acao="parar-leitura">Parar leitura</button>
      <button class="mini-botao grande" data-acao="timer" data-valor="5">⏲ Timer 5 min</button>
      <button class="mini-botao grande" data-acao="timer" data-valor="10">⏲ Timer 10 min</button>
    </div>
  </div>
  <p class="nota">Confira validade e ponto seguro dos alimentos.</p>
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
  const itens = todasReceitas().filter((r) => favoritas.has(r.id));
  const feitas = historico
    .map((registro) => ({ registro, receita: receitaPorId(registro.receitaId) }))
    .filter((item): item is { registro: RegistroFeita; receita: Recipe } => Boolean(item.receita));
  return `<section class="resultados">
  ${paginaCabeca("Favoritas")}
  ${itens.length ? `<div class="grade">${itens.map((r) =>
    `<article class="receita agora">${arteReceita(r)}<div class="receita-topo"><span class="selo agora">Favorita</span>${ehIdMinhaReceita(r.id) ? `<span class="selo-sua-receita">Sua receita</span>` : ""}
    <button class="favoritar ativa" data-acao="favorita" data-valor="${r.id}" aria-pressed="true"
      aria-label="Desfavoritar ${esc(r.titulo)}">♥</button></div>
    <h3>${esc(r.titulo)}</h3>
    <ul class="meta-pilulas"><li>⏱ ${r.minutos} min</li><li>${rotuloDificuldade(r)}</li><li>🍳 ${rotuloPanelas(r)}</li><li>${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""}</li></ul>
    <button class="botao laranja receita-abrir" data-acao="receita" data-valor="${r.id}">Abrir receita <span aria-hidden="true">→</span></button></article>`).join("")}</div>`
    : cardVazio("Nenhuma favorita ainda",
      "Toca no coração de uma receita e ela fica guardada aqui, pra achar rapidinho depois.",
      `<button class="botao card-vazio-botao" data-acao="aba" data-valor="receitas">Ver receitas</button>`)}
  <div class="painel historico">
  <h3>✓ Já fiz</h3>
  ${feitas.length ? `<p class="nota">Seu histórico fica ${lerCodigoGuardado(localStorage) ? "neste navegador e na cópia de sincronização, quando você sincronizar" : "só neste navegador"}. Dá para abrir de novo ou excluir qualquer registro.</p>
  <ul class="historico-lista">${feitas.map(({ registro, receita }) => `<li>
    <button class="historico-receita" data-acao="receita" data-valor="${receita.id}">${esc(receita.titulo)}</button>
    <span class="historico-data">feita em ${dataCurta(registro.feitaEm)}</span>
    <button class="mini-botao" data-acao="desfazer-feita" data-valor="${receita.id}"
      aria-label="Excluir ${esc(receita.titulo)} do histórico">Excluir</button></li>`).join("")}</ul>`
  : `<p class="nota">Nenhuma receita marcada como feita ainda. Quando cozinhar uma, toca em <strong>“✓ Fiz essa”</strong> no detalhe dela e ela aparece aqui com a data.</p>`}
  </div></section>`;
}

function telaLista(): string {
  // WhatsApp/copiar levam só o que ainda falta comprar.
  const texto = textoListaParaEnviar(listaCompras);
  const pendentes = listaCompras.filter((item) => !item.comprado).length;
  const comprados = listaCompras.length - pendentes;
  return `<section class="resultados">
  ${paginaCabeca("Lista de compras", "O que falta para as receitas que você escolheu — e o que mais você quiser anotar.")}
  <div class="lista-adicionar">
    <input id="novo-item" type="text" placeholder="Adicionar item: café, queijo" aria-label="Adicionar item à lista" autocomplete="off" />
    <button class="botao laranja" data-acao="adicionar-lista"><span aria-hidden="true">+</span> Adicionar</button>
  </div>
  ${listaCompras.length ? `<div class="painel">
  <p class="nota">${pendentes} ${pendentes === 1 ? "item para comprar" : "itens para comprar"}${comprados ? ` · ${comprados} já ${comprados === 1 ? "comprado" : "comprados"}` : ""}. Toca no item para marcar como comprado.</p>
  <ul class="lista-itens">${listaCompras.map((item, i) => `<li class="${item.comprado ? "comprado" : ""}">
    <label class="lista-check"><input type="checkbox" data-comprado="${i}" ${item.comprado ? "checked" : ""}
      aria-label="Marcar ${esc(item.texto)} como comprado" />
    <strong>${esc(item.texto)}</strong></label>
    <button class="mini-botao" data-acao="remover-lista" data-valor="${i}" aria-label="Remover ${esc(item.texto)} da lista">Remover</button></li>`).join("")}</ul>
  <div class="lista-acoes">
  ${pendentes ? `<a class="botao laranja" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Lista do Dá pra Fazer:\n${texto}`)}">Enviar no WhatsApp (só pendentes)</a>
  <button class="botao claro" data-acao="copiar-lista">Copiar pendentes</button>` : `<p class="nota">Tudo comprado por aqui. 🎉</p>`}
  ${comprados ? `<button class="botao claro" data-acao="limpar-comprados">Limpar comprados (${comprados})</button>` : ""}
  </div></div>`
  : cardVazio("Lista vazia por aqui",
      "Quando uma receita pedir algo que você não tem, adiciona os faltantes direto dela.")}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}</section>`;
}


/* ---------- Minhas receitas e coleção pessoal importada ---------- */

/**
 * Grava as receitas próprias e carimba a alteração para a
 * sincronização opcional (a foto nunca viaja; ver sincronizacao.ts).
 * Devolve falso com a mensagem pronta quando o aparelho recusa.
 */
function gravarMinhasReceitas(lista: MinhaReceita[]): boolean {
  const resultado = salvarMinhasReceitas(localStorage, lista);
  if (!resultado.ok) {
    minhasMensagem = resultado.mensagem;
    return false;
  }
  minhasReceitas = lerMinhasReceitas(localStorage);
  marcarAlteracao(localStorage, "minhas-receitas");
  return true;
}

/** Rascunho do formulário de receita própria: vive só na tela até salvar. */
interface RascunhoMinhaReceita {
  editandoId?: string;
  titulo: string;
  minutos: string;
  porcoes: string;
  dificuldade: "facil" | "media";
  panelas: string;
  refeicoes: Set<Meal>;
  ingredientes: {
    ingredienteId: string;
    quantidade: string;
    unidade: string;
    essencial: boolean;
  }[];
  principalId: string;
  passos: string;
  observacao: string;
  fotoDataUrl?: string;
}
let rascunhoMinha: RascunhoMinhaReceita | null = null;

/** Rascunho novo (vazio, começo limpo) ou preenchido para editar. */
function novoRascunhoMinha(existente?: MinhaReceita): RascunhoMinhaReceita {
  if (!existente) {
    return {
      titulo: "", minutos: "20", porcoes: "2", dificuldade: "facil",
      panelas: "1", refeicoes: new Set(), ingredientes: [],
      principalId: "", passos: "", observacao: "",
    };
  }
  return {
    editandoId: existente.id,
    titulo: existente.titulo,
    minutos: String(existente.minutos),
    porcoes: String(existente.porcoes),
    dificuldade: existente.dificuldade,
    panelas: String(existente.panelas),
    refeicoes: new Set(existente.refeicoes),
    ingredientes: existente.ingredientes.map((item) => ({
      ingredienteId: item.ingredienteId,
      quantidade: String(item.quantidade).replace(".", ","),
      unidade: item.unidade,
      essencial: item.essencial,
    })),
    principalId: existente.principalId,
    passos: existente.passos.join("\n"),
    observacao: existente.observacao ?? "",
    ...(existente.fotoDataUrl ? { fotoDataUrl: existente.fotoDataUrl } : {}),
  };
}

/** Formulário completo de receita própria, com ingredientes do catálogo. */
function formularioMinhaReceita(): string {
  const rascunho = rascunhoMinha!;
  const refeicoes: [Meal, string][] = [
    ["cafe-da-manha", "☕ Café da manhã"], ["almoco", "🍽 Almoço"],
    ["lanche", "🥪 Lanche"], ["janta", "🌙 Janta"], ["doce", "🍮 Doce"],
  ];
  const termo = normalizarTexto(buscaIngredienteMinha);
  const comuns = ["ovo", "frango", "arroz", "feijao", "macarrao", "tomate", "cebola", "alho", "batata", "cenoura", "queijo-mussarela", "leite", "farinha-trigo", "cuscuz", "tapioca", "banana", "carne-moida", "atum", "sardinha", "azeite-oleo"];
  const candidatos = termo
    ? buscarIngredientes(INGREDIENTES, buscaIngredienteMinha).slice(0, 30)
    : comuns
        .map((id) => INGREDIENTE_POR_ID.get(id))
        .filter((i): i is NonNullable<typeof i> => Boolean(i));
  const naReceita = new Set(rascunho.ingredientes.map((i) => i.ingredienteId));
  return `<div class="minha-formulario" role="group" aria-label="${rascunho.editandoId ? "Editar receita" : "Nova receita"}">
  <h4>${rascunho.editandoId ? "Editar receita" : "Nova receita sua"}</h4>
  <label class="campo"><span>Nome da receita</span>
  <input id="minha-titulo" type="text" maxlength="80" placeholder="Ex.: Bolo de cenoura da Manu" value="${esc(rascunho.titulo)}" /></label>
  <div class="selecoes minha-numeros">
    <label class="campo"><span>Tempo (minutos)</span>
    <input id="minha-minutos" type="number" min="1" max="1440" inputmode="numeric" value="${esc(rascunho.minutos)}" /></label>
    <label class="campo"><span>Porções</span>
    <input id="minha-porcoes" type="number" min="1" max="50" inputmode="numeric" value="${esc(rascunho.porcoes)}" /></label>
    <label class="campo"><span>Panelas</span>
    <input id="minha-panelas" type="number" min="1" max="10" inputmode="numeric" value="${esc(rascunho.panelas)}" /></label>
    <label class="campo"><span>Dificuldade</span>
    <select id="minha-dificuldade">
      <option value="facil" ${rascunho.dificuldade === "facil" ? "selected" : ""}>Fácil</option>
      <option value="media" ${rascunho.dificuldade === "media" ? "selected" : ""}>Média</option>
    </select></label>
  </div>
  <div class="grupo"><h3>Refeições (opcional)</h3>
  <p class="nota">Sem marcar nenhuma, a receita entra em qualquer horário.</p>
  <div class="chips">${refeicoes.map(([id, rotulo]) =>
    chip("minha-refeicao", id, rotulo, rascunho.refeicoes.has(id))).join("")}</div></div>
  <div class="grupo"><h3>Ingredientes</h3>
  <p class="nota">Só itens do catálogo do app (${INGREDIENTES.length} itens): é isso que faz a receita
  entrar no matching com o que você marcar em casa. Marca o <strong>principal</strong> e o que é
  <strong>essencial</strong> — sem o principal marcado, ela nunca entra em “dá pra fazer agora”.</p>
  <div class="busca minha-busca">
    <svg class="busca-icone" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
    <input id="minha-busca-ingrediente" type="search" placeholder="Buscar ingrediente: ovo, cuscuz…"
      value="${esc(buscaIngredienteMinha)}" aria-label="Buscar ingrediente para a receita" autocomplete="off" />
  </div>
  <div class="chips minha-candidatos">${candidatos.map((i) =>
    chip("minha-ingrediente", i.id, i.nome, naReceita.has(i.id))).join("")}</div>
  ${termo && !candidatos.length ? `<p class="nota">Nada com esse nome no catálogo. Tenta outro termo.</p>` : ""}
  ${rascunho.ingredientes.length ? `<ul class="minha-ingredientes">${rascunho.ingredientes.map((item) => {
    const ingrediente = INGREDIENTE_POR_ID.get(item.ingredienteId)!;
    return `<li class="minha-ingrediente-item">
    <strong>${esc(ingrediente.nome)}</strong>
    <label class="minha-quantidade"><span>Qtd.</span>
      <input type="text" inputmode="decimal" data-minha-quantidade="${item.ingredienteId}"
        value="${esc(item.quantidade)}" aria-label="Quantidade de ${esc(ingrediente.nome)}" /></label>
    <label class="minha-unidade"><span>Unidade</span>
      <input type="text" maxlength="30" data-minha-unidade="${item.ingredienteId}"
        value="${esc(item.unidade)}" aria-label="Unidade de ${esc(ingrediente.nome)}" /></label>
    <label class="minha-essencial"><input type="checkbox" data-minha-essencial="${item.ingredienteId}"
      ${item.essencial ? "checked" : ""} /><span>Essencial</span></label>
    <label class="minha-principal"><input type="radio" name="minha-principal" data-minha-principal="${item.ingredienteId}"
      ${rascunho.principalId === item.ingredienteId ? "checked" : ""} /><span>Principal</span></label>
    <button type="button" class="mini-botao" data-acao="minha-remover-ingrediente" data-valor="${item.ingredienteId}"
      aria-label="Tirar ${esc(ingrediente.nome)} da receita">Tirar</button>
    </li>`;
  }).join("")}</ul>` : `<p class="nota">Nenhum ingrediente ainda. Toca nos itens acima para montar a receita.</p>`}
  </div>
  <label class="campo"><span>Modo de preparo (um passo por linha)</span>
  <textarea id="minha-passos" rows="6" placeholder="Misture os secos numa tigela.&#10;Bata os ovos com o leite e junte aos poucos.&#10;Asse a 180 °C por 35 minutos.">${esc(rascunho.passos)}</textarea></label>
  <label class="campo"><span>Observação (opcional)</span>
  <input id="minha-observacao" type="text" maxlength="300" placeholder="Ex.: fica melhor no dia seguinte" value="${esc(rascunho.observacao)}" /></label>
  <div class="grupo"><h3>Foto da receita (opcional)</h3>
  <p class="nota">Foto do seu aparelho, reduzida aqui mesmo e guardada só neste navegador.
  Ela não vai para a sincronização nem sai daqui.</p>
  ${rascunho.fotoDataUrl ? `<img class="minha-foto-previa" src="${rascunho.fotoDataUrl}" alt="Foto sua da receita" />
  <div class="lista-acoes"><button type="button" class="botao claro" data-acao="minha-foto-remover">Tirar a foto</button></div>` : ""}
  <label class="botao claro minha-foto-botao" for="minha-foto">${rascunho.fotoDataUrl ? "Trocar a foto" : "Escolher foto do aparelho"}</label>
  <input id="minha-foto" type="file" accept="image/*" hidden /></div>
  ${minhasErros.length ? `<div class="aviso minha-erros" role="alert"><strong>Confere aqui:</strong>
  <ul>${minhasErros.map((erro) => `<li>${esc(erro)}</li>`).join("")}</ul></div>` : ""}
  <div class="lista-acoes minha-acoes">
    <button type="button" class="botao laranja" data-acao="minha-salvar">${rascunho.editandoId ? "Salvar alterações" : "Guardar minha receita"}</button>
    <button type="button" class="botao claro" data-acao="minha-cancelar">Cancelar</button>
  </div></div>`;
}

/**
 * Minhas receitas: cadastro da própria pessoa, começando vazio.
 * Entram nos resultados pelo mesmo matching estrito do catálogo,
 * sem calorias inventadas e com o selo "Sua receita".
 */
function secaoMinhasReceitas(icone: (caminho: string) => string): string {
  const rotuloRefeicao: Record<Meal, string> = {
    "cafe-da-manha": "café da manhã", almoco: "almoço", lanche: "lanche",
    janta: "janta", doce: "doce",
  };
  return `<div class="painel secao-mais minhas-receitas">
  <h3>${icone('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>')} Minhas receitas</h3>
  <p>Suas receitas de casa, cadastradas por você: começam <strong>vazias</strong> (nada pré-carregado),
  ficam <strong>neste aparelho</strong> e entram nos resultados junto com o catálogo, pelo mesmo
  matching estrito — sem o ingrediente principal marcado, não entram em “dá pra fazer agora”.
  O app não inventa calorias para elas. Se você ativar a sincronização, elas viajam
  <strong>sem a foto</strong>, que fica só aqui.</p>
  ${rascunhoMinha ? formularioMinhaReceita() : `
  ${minhasReceitas.length ? `<ul class="minhas-lista">${minhasReceitas.map((minha) => `
    <li class="minha-receita-item">
      <div class="minha-thumb">${arteReceita(converterParaReceita(minha))}</div>
      <div class="minha-resumo">
        <strong>${esc(minha.titulo)}</strong> <span class="selo-sua-receita">Sua receita</span>
        <ul class="meta-pilulas">
          <li>⏱ ${minha.minutos} min</li>
          <li>🍽 ${minha.porcoes} porç${minha.porcoes > 1 ? "ões" : "ão"}</li>
          <li>${minha.ingredientes.length} ingrediente${minha.ingredientes.length === 1 ? "" : "s"}</li>
          ${minha.refeicoes.length ? `<li>${minha.refeicoes.map((r) => rotuloRefeicao[r]).join(", ")}</li>` : "<li>qualquer horário</li>"}
        </ul>
        <div class="lista-acoes minha-item-acoes">
          <button type="button" class="botao laranja" data-acao="receita" data-valor="${minha.id}">Abrir</button>
          <button type="button" class="botao claro" data-acao="minha-editar" data-valor="${minha.id}">Editar</button>
          ${confirmarExcluirMinha === minha.id
            ? `<button type="button" class="botao claro minha-excluir-confirmar" data-acao="minha-excluir" data-valor="${minha.id}">Confirmar exclusão</button>
               <button type="button" class="mini-botao" data-acao="minha-excluir-cancelar">Cancelar</button>`
            : `<button type="button" class="mini-botao" data-acao="minha-excluir" data-valor="${minha.id}"
                aria-label="Excluir ${esc(minha.titulo)}">Excluir</button>`}
        </div>
        ${confirmarExcluirMinha === minha.id ? `<p class="nota">Excluir “${esc(minha.titulo)}” deste aparelho? Toca de novo para confirmar — não dá para desfazer.</p>` : ""}
      </div>
    </li>`).join("")}</ul>`
  : `<p class="nota">Nenhuma receita sua ainda. Cadastra a primeira: ela passa a aparecer nos
  resultados quando você marcar os ingredientes que tem em casa.</p>`}
  <div class="lista-acoes minhas-acoes">
    <button type="button" class="botao laranja" data-acao="minha-nova">Cadastrar minha receita</button>
    <button type="button" class="botao claro" data-acao="minhas-exportar" ${minhasReceitas.length ? "" : "disabled"}>Exportar (JSON)</button>
    <label class="botao claro" for="minhas-importar-arquivo">Importar (JSON)</label>
    <input id="minhas-importar-arquivo" type="file" accept="application/json,.json" hidden />
  </div>`}
  ${minhasMensagem ? `<p class="aviso" role="status">${esc(minhasMensagem)}</p>` : ""}
  </div>`;
}

/**
 * Importar receita por link, para uso pessoal: formulário e coleção
 * vêm prontos de importar-link.ts; aqui só ligamos nos eventos.
 */
function secaoImportarReceita(): string {
  return `<div class="importar-secao ${importarOcupado ? "importar-ocupado" : ""}">
  ${htmlFormularioImportarReceita({
    mensagem: importarOcupado ? "Importando a receita do link…" : importarMensagem,
  })}
  ${htmlColecaoImportadas(receitasImportadas)}
  </div>`;
}

/** Detalhe da receita importada, com volta para a aba Mais. */
function detalheImportada(receita: ReceitaImportada): string {
  return `<article class="detalhe importada-detalhe-pagina">
  <button class="detalhe-voltar" data-acao="fechar-importada"><span aria-hidden="true">←</span> Mais</button>
  ${htmlDetalheReceitaImportada(receita)}
  </article>`;
}

/** Rascunho do perfil: vive só na tela até consentir e salvar. */
interface RascunhoPerfil {
  despensa: Set<string>;
  basicos: Set<string>;
  basicosAtivos: boolean;
  dieta?: Diet | undefined;
  restricoes: Set<Restriction>;
  meta?: number | undefined;
}
let rascunhoPerfil: RascunhoPerfil | null = null;
let consentimentoMarcado = false;
/** Categorias da despensa abertas, para não fechar a cada toque. */
const despensaAbertas = new Set<string>();

function rascunhoAtual(): RascunhoPerfil {
  if (!rascunhoPerfil) {
    rascunhoPerfil = {
      despensa: new Set(perfil?.despensa ?? []),
      basicos: new Set(perfil?.basicos ?? []),
      basicosAtivos: perfil?.basicosAtivos ?? false,
      dieta: perfil?.dieta,
      restricoes: new Set(perfil?.restricoes ?? []),
      meta: perfil?.metaProteinaGramas,
    };
  }
  return rascunhoPerfil;
}

/**
 * Perfil e despensa opcionais, com consentimento explícito (LGPD).
 * Sem consentimento, nada é salvo: o rascunho fica só nesta tela e some
 * ao fechar. Com perfil salvo, a pessoa vê, edita, exporta e exclui
 * aqui mesmo — e a despensa só entra na busca quando ela pede.
 */
function secaoPerfil(icone: (caminho: string) => string): string {
  const rascunho = rascunhoAtual();
  const dietas: [Diet, string][] = [["vegetariano", "🥦 Vegetariano"], ["vegano", "🌱 Vegano"], ["pescetariano", "🐟 Pescetariano"]];
  const restricoes: [Restriction, string][] = [["sem-gluten", "🌾 Sem glúten"], ["sem-leite", "🥛 Sem leite"], ["sem-lactose", "🧀 Sem lactose"], ["sem-ovo", "🥚 Sem ovo"], ["sem-acucar", "🍬 Sem açúcar"]];
  const categorias: [string, string][] = [
    ["geladeira-e-freezer", "Geladeira e freezer"], ["hortifruti", "Hortifruti"],
    ["despensa", "Despensa"], ["temperos", "Temperos"],
  ];
  const dataConsentimento = perfil
    ? new Date(perfil.consentimentoEm).toLocaleDateString("pt-BR")
    : "";
  // Com a sincronização ativada, o texto deixa de prometer "servidor
  // nenhum": o perfil só sai quando a pessoa sincroniza, com o código.
  const sincronizacaoAtiva = Boolean(lerCodigoGuardado(localStorage));
  return `<div class="painel secao-mais perfil">
  <h3>${icone('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/>')} Perfil e despensa (opcional)</h3>
  <p>Sem conta e sem cadastro. Se você quiser, o app guarda <strong>só neste navegador</strong>
  (no armazenamento local do aparelho): os itens que você costuma ter em casa, seus básicos de sempre, sua dieta,
  suas restrições e sua meta de proteína. Serve para aplicar tudo de uma vez quando você
  tocar em <strong>“Usar minha despensa”</strong> — nunca pré-seleciona nada sozinho ao abrir.
  ${sincronizacaoAtiva
    ? "Como você ativou a sincronização abaixo, o perfil só sai daqui quando você tocar em “Sincronizar agora”, ligado ao seu código secreto, sem nome nem e-mail."
    : "Nada disso é enviado para servidor nenhum; a sincronização opcional abaixo é a única exceção, e só se você ativar e pedir."}</p>
  <p>Isso é dado pessoal guardado com o seu <strong>consentimento</strong>, como pede a LGPD.
  Você pode ver, editar, exportar e excluir tudo aqui nesta seção, a qualquer hora,
  sem precisar pedir para ninguém.</p>
  ${perfil ? `<p class="perfil-estado" role="status">✓ Perfil salvo neste navegador desde ${dataConsentimento},
    com ${perfil.despensa.length} ${perfil.despensa.length === 1 ? "item" : "itens"} na despensa.</p>
  <div class="lista-acoes perfil-acoes">
    <button class="botao laranja" data-acao="usar-despensa">Usar minha despensa</button>
    <button class="botao claro" data-acao="exportar-dados">Exportar meus dados (JSON)</button>
  </div>` : `<p class="perfil-estado">Nenhum perfil salvo. Monte o rascunho abaixo: ele fica só nesta tela e <strong>nada é gravado</strong> até você consentir e salvar.</p>`}
  <div class="grupo"><h3>Sua despensa</h3>
  ${rascunho.despensa.size ? `<div class="resumo-chips perfil-despensa-chips">${[...rascunho.despensa].map((id) =>
    `<button class="resumo-chip" data-acao="perfil-despensa" data-valor="${id}" aria-label="Tirar ${esc(nomeIngrediente(id))} da despensa">${esc(nomeIngrediente(id))} <span aria-hidden="true">×</span></button>`).join("")}</div>`
    : `<p class="nota">Nenhum item marcado ainda. Abra uma categoria e marque o que você costuma ter.</p>`}
  ${categorias.map(([categoria, rotulo]) => `<details class="despensa-categoria" data-categoria="${categoria}" ${despensaAbertas.has(categoria) ? "open" : ""}>
    <summary>${rotulo}</summary>
    <div class="chips">${INGREDIENTES.filter((i) => i.categoria === categoria)
      .map((i) => chip("perfil-despensa", i.id, i.nome, rascunho.despensa.has(i.id))).join("")}</div>
  </details>`).join("")}</div>
  <div class="grupo basicos-grupo"><h3>Básicos que sempre tenho em casa</h3>
  <p class="nota">Sal, óleo, alho e companhia: marca o que você <strong>sempre</strong> tem.
  Com os básicos <strong>ligados</strong>, eles contam nos resultados sem você marcar toda vez —
  mas nunca vêm pré-selecionados por padrão, e desligar volta ao começo limpo.</p>
  <div class="chips">${BASICOS_SUGERIDOS.filter((id) => INGREDIENTE_POR_ID.has(id))
    .map((id) => chip("perfil-basico", id, nomeIngrediente(id), rascunho.basicos.has(id))).join("")}</div>
  ${rascunho.basicos.size ? `<div class="resumo-chips perfil-despensa-chips">${[...rascunho.basicos]
    .filter((id) => !(BASICOS_SUGERIDOS as readonly string[]).includes(id))
    .map((id) => `<button class="resumo-chip" data-acao="perfil-basico" data-valor="${id}" aria-label="Tirar ${esc(nomeIngrediente(id))} dos básicos">${esc(nomeIngrediente(id))} <span aria-hidden="true">×</span></button>`).join("")}</div>` : ""}
  <label class="consentimento basicos-ligar">
    <input type="checkbox" id="perfil-basicos-ativos" ${rascunho.basicosAtivos ? "checked" : ""} ${rascunho.basicos.size ? "" : "disabled"} />
    <span><strong>Ligar meus básicos nos resultados.</strong> Só vale depois de salvar o perfil;
    você pode desligar quando quiser, aqui ou na tela de itens.</span></label>
  </div>
  <div class="grupo"><h3>Dieta</h3><div class="chips">${dietas.map(([id, r]) =>
    chip("perfil-dieta", id, r, rascunho.dieta === id)).join("")}</div></div>
  <div class="grupo"><h3>Restrições</h3><div class="chips">${restricoes.map(([id, r]) =>
    chip("perfil-restricao", id, r, rascunho.restricoes.has(id))).join("")}</div></div>
  <label class="campo"><span>Meta de proteína por refeição, em gramas (opcional)</span>
  <input id="perfil-meta" type="number" min="0" inputmode="numeric" placeholder="Ex.: 30" value="${rascunho.meta ?? ""}" /></label>
  ${perfil ? `<div class="lista-acoes perfil-acoes">
      <button class="botao" data-acao="perfil-salvar">Salvar alterações</button>
      <button class="botao claro" data-acao="copiar-dados">Copiar dados (JSON)</button>
    </div>
    <button class="botao claro perfil-excluir" data-acao="perfil-excluir">Excluir meu perfil</button>`
  : `<label class="consentimento">
      <input type="checkbox" id="perfil-consentimento" ${consentimentoMarcado ? "checked" : ""} />
      <span>Eu consinto em guardar minha despensa, meus básicos de sempre, dieta, restrições e meta de proteína
      <strong>somente neste navegador</strong>${sincronizacaoAtiva ? " (e na cópia de sincronização, só quando eu sincronizar)" : ""},
      para aplicar quando eu pedir.
      Sei que posso exportar e excluir quando quiser, aqui nesta seção.</span></label>
    <button class="botao laranja perfil-salvar" data-acao="perfil-salvar" ${consentimentoMarcado ? "" : "disabled"}>
      Consentir e salvar meu perfil</button>
    ${consentimentoMarcado ? "" : `<p class="nota">Marque o consentimento acima para liberar o salvamento. Sem ele, nada é gravado.</p>`}`}
  ${perfilMensagem ? `<p class="aviso" role="status">${esc(perfilMensagem)}</p>` : ""}
  </div>`;
}

/**
 * Cardápio da semana de verdade: seg–dom com variedade, troca por dia
 * com alternativas e lista de compras agregada para a aba Lista.
 */
function secaoSemana(icone: (caminho: string) => string): string {
  const temSemana = semana.dias.some(Boolean);
  return `<div class="painel secao-mais">
  <h3>${icone('<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')} Cardápio da semana</h3>
  <p>Uma receita por dia, de segunda a domingo, variando ingrediente principal e culinária
  para não repetir o mesmo prato em dias seguidos.${perfil ? " Respeita a dieta e as restrições do seu perfil." : ""}</p>
  ${temSemana ? `<ol class="semana-dias">${semana.dias.map((id, dia) => {
    const receita = id ? receitaPorId(id) : undefined;
    if (!receita) return `<li class="semana-dia livre"><span class="semana-dia-nome">${DIAS_SEMANA[dia]}</span>
      <p>Dia livre — sem receita.</p></li>`;
    return `<li class="semana-dia">
      <span class="semana-dia-nome">${DIAS_SEMANA[dia]}</span>
      <button class="semana-receita" data-acao="receita" data-valor="${receita.id}">${esc(receita.titulo)}</button>
      <ul class="meta-pilulas"><li>⏱ ${receita.minutos} min</li><li>${rotuloDificuldade(receita)}</li>
      <li>🍳 ${rotuloPanelas(receita)}</li><li>${esc(receita.culinaria)}</li></ul>
      <button class="mini-botao" data-acao="semana-trocar" data-valor="${dia}" aria-expanded="${trocandoDia === dia}">
        ${trocandoDia === dia ? "Fechar alternativas" : "Trocar receita"}</button>
      ${trocandoDia === dia ? `<div class="semana-alternativas">
        <p>Alternativas para ${DIAS_SEMANA[dia]!.toLowerCase()}, combinando com os dias vizinhos:</p>
        ${alternativasDoDia(todasReceitas(), semana, dia, {
          aceita: (r) => respeitaDieta(r, perfil?.dieta) && respeitaRestricoes(r, perfil?.restricoes ?? []),
        }).map((alternativa) => `<button class="semana-alternativa" data-acao="semana-escolher" data-valor="${dia}:${alternativa.id}">
          <strong>${esc(alternativa.titulo)}</strong>
          <small>⏱ ${alternativa.minutos} min · ${rotuloDificuldade(alternativa)} · ${esc(alternativa.culinaria)}</small>
        </button>`).join("")}
      </div>` : ""}
    </li>`;
  }).join("")}</ol>
  <div class="lista-acoes semana-acoes">
    <button class="botao laranja" data-acao="semana-lista">Gerar lista de compras da semana</button>
    <button class="botao claro" data-acao="semana">Refazer semana</button>
  </div>`
  : `<button class="botao" data-acao="semana">Gerar meu cardápio da semana</button>`}
  ${semanaMensagem ? `<p class="aviso" role="status">${esc(semanaMensagem)}</p>` : ""}
  </div>`;
}

/** Nome legível de cada coleção, para as mensagens de sincronização. */
const NOME_COLECAO: Record<ColecaoSincronizavel, string> = {
  favoritas: "favoritas",
  lista: "lista de compras",
  historico: "histórico",
  semana: "cardápio da semana",
  perfil: "perfil",
  preferencias: "preferências",
  "minhas-receitas": "minhas receitas",
};

/** Agrupa o código em blocos de 4 para ler, copiar e digitar sem erro. */
const agruparCodigo = (codigo: string) => codigo.replace(/(.{4})(?=.)/g, "$1-");

/**
 * Relê do armazenamento as coleções que a sincronização aplicou, para a
 * tela mostrar o que veio do outro aparelho sem precisar reabrir o app.
 */
function relerColecoesAplicadas(aplicadas: ColecaoSincronizavel[]): void {
  for (const colecao of aplicadas) {
    if (colecao === "favoritas") {
      favoritas = new Set(ler<unknown[]>("dpf-favoritas", [])
        .filter((id): id is string => typeof id === "string"));
    } else if (colecao === "lista") {
      listaCompras = migrarLista(ler<unknown>("dpf-lista", []));
    } else if (colecao === "minhas-receitas") {
      // A foto local já foi preservada na aplicação do pacote.
      minhasReceitas = lerMinhasReceitas(localStorage);
      if (receitaAberta && ehIdMinhaReceita(receitaAberta.id)) {
        receitaAberta = receitaPorId(receitaAberta.id);
        if (!receitaAberta) fecharReceita();
      }
    } else if (colecao === "historico") {
      historico = sanitizarHistorico(
        ler<unknown>("dpf-historico", []),
        idsConhecidos(),
      );
    } else if (colecao === "semana") {
      semana = migrarSemana(ler<unknown>("dpf-semana", null), idsConhecidos());
      trocandoDia = null;
    } else if (colecao === "perfil") {
      perfil = sanitizarPerfil(ler<unknown>("dpf-perfil", null));
      rascunhoPerfil = null;
      consentimentoMarcado = false;
    } else if (colecao === "preferencias") {
      preferencias = sanitizarPreferencias(ler<unknown>("dpf-preferencias", null));
      aplicarPreferencias();
    }
  }
}

/**
 * Sincronização opcional por código secreto, sem cadastro: desligada por
 * padrão e 100% local até a pessoa gerar (ou colar) um código e pedir
 * para sincronizar. Código perdido = sem recuperação, dito sem suavizar.
 */
function secaoSincronizacao(icone: (caminho: string) => string): string {
  const codigo = lerCodigoGuardado(localStorage);
  const codigoAgrupado = codigo ? agruparCodigo(codigo) : "";
  return `<div class="painel secao-mais sincronizacao">
  <h3>${icone('<path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v4h-4"/>')} Sincronizar entre aparelhos (opcional, sem cadastro)</h3>
  <p>Por padrão está <strong>desligada</strong>: nada sai deste aparelho e o app segue
  <strong>100% local</strong>. Se você ativar, uma cópia das suas <strong>favoritas, lista de
  compras, histórico, cardápio da semana, perfil</strong> (incluindo dieta e restrições, se
  houver), <strong>preferências e minhas receitas</strong> (sem a foto delas, que fica só
  neste aparelho) fica no servidor, ligada só a um
  <strong>código secreto</strong> — sem nome, sem e-mail, sem conta. As sessões de teste
  nunca sincronizam. A sincronização só acontece quando você toca em
  <strong>“Sincronizar agora”</strong>; sem servidor configurado ou sem conexão, ela avisa
  e seus dados continuam neste aparelho, sem apagar nada.</p>
  <p class="sinc-aviso"><strong>Código perdido = sem recuperação.</strong> Não existe
  “esqueci minha senha”, porque não há cadastro para provar quem é você. Quem tiver o
  código acessa os dados sincronizados: trate o código como senha e guarde em lugar
  seguro (gerenciador de senhas, papel em casa).</p>
  ${codigo ? `<p class="perfil-estado" role="status">✓ Sincronização ativada neste aparelho.
    ${sincMostrarCodigo ? "Seu código secreto é:" : "O código fica guardado aqui; mostre só quando for ligar outro aparelho."}</p>
  ${sincMostrarCodigo ? `<p class="sinc-codigo" aria-label="Seu código secreto de sincronização">${esc(codigoAgrupado)}</p>
  <div class="lista-acoes sinc-acoes">
    <button class="botao claro" data-acao="sinc-copiar">Copiar código</button>
    <button class="botao claro" data-acao="sinc-esconder">Esconder código</button>
  </div>` : ""}
  <div class="lista-acoes sinc-acoes">
    <button class="botao laranja" data-acao="sinc-agora" ${sincOcupado ? "disabled" : ""}>${sincOcupado ? "Sincronizando…" : "Sincronizar agora"}</button>
    ${sincMostrarCodigo ? "" : `<button class="botao claro" data-acao="sinc-mostrar">Mostrar meu código</button>`}
  </div>
  ${sincConfirmarNovoCodigo ? `<div class="apagar-confirmacao" role="group" aria-label="Confirmar gerar um código novo">
    <p><strong>Gerar um código novo?</strong> O código atual para de valer neste aparelho e a
    cópia ligada a ele fica no servidor sem acesso por aqui. Os dados deste aparelho não mudam.</p>
    <div class="lista-acoes">
      <button class="botao laranja" data-acao="sinc-gerar">Sim, gerar código novo</button>
      <button class="botao claro" data-acao="sinc-cancelar">Cancelar</button>
    </div></div>`
  : `<button class="mini-botao grande sinc-secundario" data-acao="sinc-gerar-pedir">Gerar um código novo</button>`}
  ${sincConfirmarEsquecer ? `<div class="apagar-confirmacao" role="group" aria-label="Confirmar esquecer o código neste aparelho">
    <p><strong>Esquecer o código neste aparelho?</strong> Os dados daqui ficam, e a cópia no
    servidor continua existindo — para removê-la, apague do servidor antes de esquecer.</p>
    <div class="lista-acoes">
      <button class="botao laranja" data-acao="sinc-esquecer">Sim, esquecer aqui</button>
      <button class="botao claro" data-acao="sinc-cancelar">Cancelar</button>
    </div></div>`
  : `<button class="mini-botao grande sinc-secundario" data-acao="sinc-esquecer-pedir">Esquecer neste aparelho</button>`}
  ${sincConfirmarApagarServidor ? `<div class="apagar-confirmacao" role="group" aria-label="Confirmar apagar do servidor">
    <p><strong>Apagar a cópia do servidor?</strong> Favoritas, lista, histórico, cardápio,
    perfil, preferências e minhas receitas ligados a este código são removidos de lá. Os dados deste
    aparelho ficam. Se sincronizar de novo depois, uma cópia nova volta para o servidor.</p>
    <div class="lista-acoes">
      <button class="botao laranja" data-acao="sinc-apagar-servidor" ${sincOcupado ? "disabled" : ""}>${sincOcupado ? "Apagando…" : "Sim, apagar do servidor"}</button>
      <button class="botao claro" data-acao="sinc-cancelar">Cancelar</button>
    </div></div>`
  : `<button class="botao claro sinc-apagar" data-acao="sinc-apagar-pedir">Apagar do servidor</button>`}`
  : `<div class="lista-acoes sinc-acoes">
    <button class="botao laranja" data-acao="sinc-gerar">Gerar meu código</button>
  </div>
  <p class="nota">Gerando aqui, você recebe o código para guardar e usar nos outros aparelhos.
  Depois, toque em “Sincronizar agora” para enviar a primeira cópia.</p>`}
  <div class="grupo sinc-colar">
    <label class="campo"><span>Já tenho um código de outro aparelho</span>
    <input id="sinc-codigo-colado" type="text" inputmode="text" autocomplete="off"
      autocapitalize="characters" spellcheck="false"
      placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" aria-label="Colar código secreto de outro aparelho" /></label>
    <button class="botao claro" data-acao="sinc-colar">Usar este código</button>
    <p class="nota">Colar o código só guarda ele aqui: nada é baixado nem enviado até você
    tocar em “Sincronizar agora”. Na mesclagem, por coleção, vence a alteração mais recente.</p>
  </div>
  ${sincMensagem ? `<p class="aviso" role="status">${esc(sincMensagem)}</p>` : ""}
  </div>`;
}

/**
 * Sincroniza agora e traduz o resultado em mensagem honesta: sucesso com
 * o que foi atualizado aqui, ou somente-local sem tratar como erro grave
 * (servidor desligado/sem conexão não apaga nada).
 */
async function sincronizarPelaTela(): Promise<void> {
  const codigo = lerCodigoGuardado(localStorage);
  if (!codigo || sincOcupado) return;
  sincOcupado = true;
  sincMensagem = "";
  renderizar();
  const resultado = await sincronizarAgora(localStorage, codigo);
  sincOcupado = false;
  if (resultado.aplicadas.length) relerColecoesAplicadas(resultado.aplicadas);
  const atualizadas = resultado.aplicadas.map((colecao) => NOME_COLECAO[colecao]).join(", ");
  if (resultado.estado === "sincronizado") {
    const hora = new Date(resultado.sincronizadoEm).toLocaleTimeString("pt-BR", {
      hour: "2-digit", minute: "2-digit",
    });
    sincMensagem = resultado.aplicadas.length
      ? `Sincronizado às ${hora}. Atualizado neste aparelho: ${atualizadas}.`
      : `Sincronizado às ${hora}. Já estava tudo igual nos aparelhos.`;
  } else if (resultado.motivo === "pacote-grande-demais") {
    sincMensagem = "Seus dados ficaram grandes demais para sincronizar de uma vez. Nada foi enviado nem apagado; eles continuam neste aparelho.";
  } else if (resultado.motivo === "codigo-invalido") {
    sincMensagem = "O código guardado não confere. Cola o código de novo ou gera um novo — nada foi enviado.";
  } else {
    sincMensagem = `Sem conexão com o servidor de sincronização (ele pode estar desligado ou você pode estar sem rede). Seus dados continuam neste aparelho, 100% locais — tenta de novo depois.${resultado.aplicadas.length ? ` O que já tinha baixado foi aplicado aqui: ${atualizadas}.` : ""}`;
  }
  renderizar();
}

/** Apaga a cópia do servidor, com o retorno honesto de cada caso. */
async function apagarServidorPelaTela(): Promise<void> {
  const codigo = lerCodigoGuardado(localStorage);
  if (!codigo || sincOcupado) return;
  sincOcupado = true;
  sincMensagem = "";
  renderizar();
  const resultado = await apagarNoServidor(codigo);
  sincOcupado = false;
  sincConfirmarApagarServidor = false;
  sincMensagem = resultado.estado === "apagado"
    ? "Cópia apagada do servidor. Os dados deste aparelho ficaram; se sincronizar de novo, uma cópia nova é enviada."
    : "Não consegui falar com o servidor de sincronização (ele pode estar desligado ou você pode estar sem rede). Nada foi apagado de lá nem daqui — tenta de novo depois.";
  renderizar();
}

function telaMais(): string {
  // Ordem e textos dos prints: Sobre e licenças primeiro, depois o resto.
  const icone = (caminho: string) =>
    `<svg class="secao-icone" viewBox="0 0 24 24" aria-hidden="true">${caminho}</svg>`;
  const sincronizacaoAtiva = Boolean(lerCodigoGuardado(localStorage));
  return `<section class="resultados">
  ${paginaCabeca("Mais", "Suas receitas, importação por link para uso pessoal, perfil opcional, sincronização sem cadastro, acessibilidade, cardápio da semana e teste com pessoas de verdade.")}
  <div class="mais-grade">
  <div class="painel secao-mais sobre">
  <h3>${icone('<circle cx="12" cy="12" r="9"/><path d="M15.5 9.5A4.2 4.2 0 1 0 15.5 14.5"/>')} Sobre e licenças</h3>
  <p class="sobre-autoria"><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong></p>
  <p>O projeto, os textos e as receitas originais são de autoria de <strong>Larissa Carvalho</strong>.</p>
  <p><strong>Código:</strong> licença MIT. <strong>Textos, receitas e documentação originais:</strong> CC BY 4.0, com atribuição à autora.</p>
  <p>Fotos, bibliotecas e outros materiais de terceiros não são declarados como dela: eles mantêm os créditos, avisos e licenças próprios, separados das licenças acima.</p></div>
  ${secaoMinhasReceitas(icone)}
  ${secaoImportarReceita()}
  ${secaoPerfil(icone)}
  ${secaoSincronizacao(icone)}
  ${secaoFeedback()}
  <div class="painel secao-mais"><h3>${icone('<circle cx="12" cy="5" r="2"/><path d="M4 10h16M12 10v5M12 15l-3 6M12 15l3 6"/>')} Acessibilidade</h3>
  <p>Fonte grande e alto contraste ficam salvos neste navegador e voltam sozinhos quando você abrir o app de novo. Animações respeitam a preferência de movimento reduzido do aparelho.</p>
  <div class="chips">
  <button class="botao ${preferencias.fonteGrande ? "" : "claro"}" data-acao="fonte-grande" aria-pressed="${preferencias.fonteGrande}">Fonte grande ${preferencias.fonteGrande ? "✓" : ""}</button>
  <button class="botao ${preferencias.altoContraste ? "" : "claro"}" data-acao="contraste" aria-pressed="${preferencias.altoContraste}">Alto contraste ${preferencias.altoContraste ? "✓" : ""}</button></div></div>
  ${secaoSemana(icone)}
  <div class="painel secao-mais"><h3>${icone('<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M16 5.4a3.2 3.2 0 0 1 0 5.9M17.8 15.3c1.7.7 2.7 2.2 3.1 4.7"/>')} Teste com pessoas</h3>
  <p>Tarefa: chegar em casa com 5 itens e achar uma receita. Registre tempo, onde travou e se cozinharia.</p>
  <div class="cronometro" role="group" aria-label="Cronômetro guiado da sessão de teste">
    <p class="cronometro-relogio" id="val-cronometro-relogio" aria-live="off">${formatarCronometro(decorridoCronometro(cronometro, Date.now()))}</p>
    <p class="nota">${cronometro.iniciadoEm !== null
      ? "Cronômetro rodando: entrega o celular para a pessoa e deixa ela procurar a receita."
      : decorridoCronometro(cronometro, Date.now()) > 0
        ? `Parado em ${segundosCronometro(cronometro, Date.now())} segundos — esse tempo entra sozinho na sessão ao salvar.`
        : "Inicia quando a pessoa pegar o celular; para quando ela achar a receita."}</p>
    <div class="lista-acoes cronometro-acoes">
      ${cronometro.iniciadoEm !== null
        ? `<button class="botao laranja" data-acao="cronometro-pausar">⏸ Pausar</button>`
        : `<button class="botao laranja" data-acao="cronometro-iniciar">${decorridoCronometro(cronometro, Date.now()) > 0 ? "▶ Retomar" : "▶ Iniciar cronômetro"}</button>`}
      <button class="botao claro" data-acao="cronometro-parar" ${decorridoCronometro(cronometro, Date.now()) > 0 ? "" : "disabled"}>⏹ Parar e usar o tempo</button>
      <button class="botao claro" data-acao="cronometro-zerar" ${decorridoCronometro(cronometro, Date.now()) > 0 ? "" : "disabled"}>Zerar</button>
    </div>
  </div>
  <div class="selecoes">
  <label class="campo"><span>Tempo em segundos</span><input id="val-tempo" type="number" min="0" inputmode="numeric"
    value="${decorridoCronometro(cronometro, Date.now()) > 0 && cronometro.iniciadoEm === null ? segundosCronometro(cronometro, Date.now()) : ""}"
    placeholder="preenchido pelo cronômetro" /></label>
  <label class="campo"><span>Nota de 1 a 5</span><input id="val-nota" type="number" min="1" max="5" inputmode="numeric" /></label></div>
  <label class="campo"><span>Onde travou</span><input id="val-travou" type="text" /></label>
  <button class="botao" data-acao="validacao">Salvar sessão de teste</button>
  <p class="nota">${validacoes.length} sessão(ões) registrada(s) neste aparelho.</p>
  <div class="lista-acoes validacao-acoes">
    <button class="botao claro" data-acao="validacao-copiar">Copiar resultado</button>
    <button class="botao claro" data-acao="validacao-baixar">Baixar arquivo</button>
    <button class="botao claro" data-acao="validacao-compartilhar">Compartilhar resultado</button>
  </div>
  ${validacaoMensagem ? `<p class="aviso" role="status">${esc(validacaoMensagem)}</p>` : ""}</div>
  <div class="painel secao-mais" id="privacidade"><h3>${icone('<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6l7-3Z"/><path d="m9 12 2 2 4-4.5"/>')} Privacidade e contato</h3>
  <p>Sem cadastro e sem conta: favoritos, histórico do que você já fez, lista, cardápio, preferências, testes,
  suas receitas cadastradas, sua coleção pessoal importada e — só com o seu
  consentimento — o perfil ${sincronizacaoAtiva
    ? "ficam neste navegador e, porque você ativou a sincronização, uma cópia de favoritas, lista, histórico, cardápio, perfil, preferências e minhas receitas (sem a foto delas) fica no servidor ligada só ao seu código secreto, sem nome nem e-mail. Testes e a coleção pessoal importada nunca saem daqui. Dá para apagar a cópia do servidor na seção de sincronização, acima."
    : "ficam só neste navegador. A sincronização opcional acima é a única exceção, e só se você ativar com um código secreto e pedir para sincronizar — e mesmo assim a coleção pessoal importada e a foto das suas receitas nunca saem daqui."}</p>
  <h4>📷 Foto da geladeira</h4>
  <p>A foto só sai do aparelho com o seu <strong>consentimento explícito</strong>, marcado na
  tela antes de qualquer envio — sem ele, nada é enviado. Com o consentimento, a foto é
  <strong>reduzida no seu aparelho</strong> e a versão reduzida é enviada ao servidor do app,
  que a repassa ao <strong>Google (modelo de visão Gemini)</strong> só para listar os itens.
  <strong>A gente não armazena a foto</strong>: nem no aparelho depois da conferência, nem no
  servidor. O que volta é uma lista de sugestões para você <strong>confirmar item a item</strong> —
  nada é marcado sem a sua confirmação, e recusar o envio cai na conferência manual, com a
  foto só na sua tela. Fotografa só a geladeira ou a despensa: a foto pode mostrar mais do
  que comida (pessoas, documentos, a casa).</p>
  <h4>🎙 Voz, importação e contagens de uso</h4>
  <p>“Falar itens” e o mãos livres usam o reconhecimento de voz do seu navegador, que pode
  processar o áudio no fornecedor do navegador (no Chrome, o Google) — só enquanto você
  usa o recurso, nunca em segundo plano. Importar receita por link faz o servidor do app
  buscar a página que você colou, e a foto dessa receita carrega do site de origem quando
  você abre a coleção. Para saber se o app está ajudando, medimos apenas contagens de uso —
  visitas, quantos ingredientes foram marcados (nunca quais), chegada aos resultados,
  abertura de receita, favoritar, pôr na lista, feedback, se você voltou outro dia (só a faixa de dias, guardada neste aparelho, sem data enviada) e, no “quase lá”, se abriu a receita ou pôs o faltante na lista — sem nome, e-mail, texto livre nem quais ingredientes.
  A fonte do app é servida pelo próprio site: abrir o Dá pra Fazer não carrega recurso do
  Google nem de terceiros antes de você pedir um recurso que precise disso.</p>
  <h4>💬 Contato</h4>
  <p>Achou um erro, quer sugerir receita ou falar de privacidade? Usa a seção
  <strong>“Contar como foi”</strong> aqui na aba Mais: você confere o texto antes e escolhe
  abrir uma issue pública no GitHub do projeto ou copiar e enviar por onde quiser.
  O feedback só sai daqui se você abrir o GitHub ou copiar o texto, sempre vendo antes o
  que vai — não coloque dados pessoais.</p>
  <div class="lista-acoes">
    <button class="botao claro" data-acao="exportar-dados">Exportar meus dados (JSON)</button>
    <button class="botao claro" data-acao="copiar-dados">Copiar dados (JSON)</button>
  </div>
  ${confirmarApagar ? `<div class="apagar-confirmacao" role="group" aria-label="Confirmar apagar dados">
    <p><strong>Apagar tudo deste navegador?</strong> Favoritas, histórico, lista, cardápio, perfil,
    preferências de acessibilidade, sessões de teste, suas receitas cadastradas e sua coleção
    pessoal importada. Não dá para desfazer.
    ${sincronizacaoAtiva
      ? "O código de sincronização também é esquecido aqui; a cópia no servidor continua existindo — se quiser removê-la, cancela e apaga do servidor na seção de sincronização antes."
      : ""}</p>
    <div class="lista-acoes">
      <button class="botao laranja" data-acao="apagar-dados">Sim, apagar tudo</button>
      <button class="botao claro" data-acao="apagar-cancelar">Cancelar</button>
    </div></div>`
  : `<button class="botao claro apagar-dados" data-acao="apagar-pedir">Apagar dados salvos</button>`}</div>
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}</div></section>`;
}

/** Tela anterior, para voltar ao topo só quando a pessoa muda de etapa ou aba. */
let telaAnterior = "";

function renderizar(): void {
  let conteudo = "";
  if (importadaAberta) conteudo = detalheImportada(importadaAberta);
  else if (receitaAberta) conteudo = detalheReceita(receitaAberta);
  else if (aba === "favoritas") conteudo = telaFavoritas();
  else if (aba === "lista") conteudo = telaLista();
  else if (aba === "mais") conteudo = telaMais();
  else conteudo = etapa === 1 ? etapaIngredientes() : etapa === 2 ? etapaAgora() : etapa === 3 ? etapaDieta() : etapaResultados();
  const comBarra = !receitaAberta && !importadaAberta && aba === "receitas";
  app.innerHTML = `<a class="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>${cabecalho()}<main id="conteudo" tabindex="-1" class="${comBarra ? "com-barra" : ""}">${conteudo}</main>${rodape()}`;
  const tela = importadaAberta
    ? `importada-${importadaAberta.id}`
    : receitaAberta ? `receita-${receitaAberta.id}` : `${aba}-${etapa}`;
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
  const campoExclusao = document.querySelector<HTMLInputElement>("#busca-exclusao");
  campoExclusao?.addEventListener("input", () => {
    buscaExclusao = campoExclusao.value;
    const cursor = campoExclusao.selectionStart;
    renderizar();
    const novoCampo = document.querySelector<HTMLInputElement>("#busca-exclusao");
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
    if (!arquivo) return;
    // Escolher a foto não envia nada: primeiro o aviso de privacidade e
    // o consentimento explícito; só depois o reconhecimento.
    limparFoto();
    fotoArquivo = arquivo;
    fotoUrl = URL.createObjectURL(arquivo);
    fotoEstado = "consentimento";
    mensagem = "";
    renderizar();
  });
  document.querySelector<HTMLInputElement>("#foto-consentimento")?.addEventListener("change", (evento) => {
    fotoConsentimento = (evento.target as HTMLInputElement).checked;
    renderizar();
  });
  // Caixas da confirmação: atualiza o conjunto e o contador do botão sem
  // redesenhar a tela (para não perder a posição nem o foco).
  document.querySelectorAll<HTMLInputElement>("[data-foto-item]").forEach((caixa) =>
    caixa.addEventListener("change", () => {
      const id = caixa.dataset.fotoItem!;
      if (caixa.checked) fotoConfirmados.add(id);
      else fotoConfirmados.delete(id);
      const botao = document.querySelector<HTMLButtonElement>("#foto-confirmar");
      if (botao) {
        botao.textContent = `Marcar itens confirmados (${fotoConfirmados.size})`;
        botao.disabled = fotoConfirmados.size === 0;
      }
    }));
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
  // Perfil: consentimento e meta vivem no rascunho até salvar de verdade.
  document.querySelector<HTMLInputElement>("#perfil-consentimento")?.addEventListener("change", (evento) => {
    consentimentoMarcado = (evento.target as HTMLInputElement).checked;
    renderizar();
  });
  document.querySelector<HTMLInputElement>("#perfil-meta")?.addEventListener("change", (evento) => {
    const valor = (evento.target as HTMLInputElement).value;
    rascunhoAtual().meta = valor ? Number(valor) : undefined;
  });
  document.querySelector<HTMLInputElement>("#perfil-basicos-ativos")?.addEventListener("change", (evento) => {
    rascunhoAtual().basicosAtivos = (evento.target as HTMLInputElement).checked;
  });
  // Lista: marcar comprado risca o item e tira do envio, sem apagar.
  document.querySelectorAll<HTMLInputElement>("[data-comprado]").forEach((campo) =>
    campo.addEventListener("change", () => {
      const item = listaCompras[Number(campo.dataset.comprado)];
      if (item) {
        item.comprado = campo.checked;
        salvar("dpf-lista", listaCompras);
        renderizar();
      }
    }));
  document.querySelectorAll<HTMLDetailsElement>(".despensa-categoria").forEach((detalhe) =>
    detalhe.addEventListener("toggle", () => {
      const categoria = detalhe.dataset.categoria!;
      if (detalhe.open) despensaAbertas.add(categoria);
      else despensaAbertas.delete(categoria);
    }));
  // Importar por link: o texto digitado sobrevive aos redesenhos.
  const campoLink = document.querySelector<HTMLInputElement>("#importar-link");
  if (campoLink) {
    campoLink.value = importarLinkTexto;
    campoLink.addEventListener("input", () => { importarLinkTexto = campoLink.value; });
    campoLink.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") {
        document.querySelector<HTMLButtonElement>('[data-acao="importar-link"]')?.click();
      }
    });
  }
  const campoTextoImportar = document.querySelector<HTMLTextAreaElement>("#importar-texto");
  if (campoTextoImportar) {
    campoTextoImportar.value = importarTextoColado;
    campoTextoImportar.addEventListener("input", () => {
      importarTextoColado = campoTextoImportar.value;
    });
  }
  // Formulário de receita própria: cada campo grava no rascunho na
  // hora, para o redesenho da tela nunca apagar o que foi digitado.
  if (rascunhoMinha) {
    const rascunho = rascunhoMinha;
    const ligarTexto = (seletor: string, aplicar: (valor: string) => void) => {
      document.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(seletor)
        ?.addEventListener("input", (evento) => {
          aplicar((evento.target as HTMLInputElement).value);
        });
    };
    ligarTexto("#minha-titulo", (v) => { rascunho.titulo = v; });
    ligarTexto("#minha-minutos", (v) => { rascunho.minutos = v; });
    ligarTexto("#minha-porcoes", (v) => { rascunho.porcoes = v; });
    ligarTexto("#minha-panelas", (v) => { rascunho.panelas = v; });
    ligarTexto("#minha-passos", (v) => { rascunho.passos = v; });
    ligarTexto("#minha-observacao", (v) => { rascunho.observacao = v; });
    document.querySelector<HTMLSelectElement>("#minha-dificuldade")
      ?.addEventListener("change", (evento) => {
        rascunho.dificuldade =
          (evento.target as HTMLSelectElement).value === "media" ? "media" : "facil";
      });
    document.querySelectorAll<HTMLInputElement>("[data-minha-quantidade]").forEach((campo) =>
      campo.addEventListener("input", () => {
        const item = rascunho.ingredientes.find(
          (i) => i.ingredienteId === campo.dataset.minhaQuantidade,
        );
        if (item) item.quantidade = campo.value;
      }));
    document.querySelectorAll<HTMLInputElement>("[data-minha-unidade]").forEach((campo) =>
      campo.addEventListener("input", () => {
        const item = rascunho.ingredientes.find(
          (i) => i.ingredienteId === campo.dataset.minhaUnidade,
        );
        if (item) item.unidade = campo.value;
      }));
    document.querySelectorAll<HTMLInputElement>("[data-minha-essencial]").forEach((campo) =>
      campo.addEventListener("change", () => {
        const item = rascunho.ingredientes.find(
          (i) => i.ingredienteId === campo.dataset.minhaEssencial,
        );
        if (item) item.essencial = campo.checked;
      }));
    document.querySelectorAll<HTMLInputElement>("[data-minha-principal]").forEach((campo) =>
      campo.addEventListener("change", () => {
        if (campo.checked) rascunho.principalId = campo.dataset.minhaPrincipal!;
      }));
    const campoBuscaMinha = document.querySelector<HTMLInputElement>("#minha-busca-ingrediente");
    campoBuscaMinha?.addEventListener("input", () => {
      buscaIngredienteMinha = campoBuscaMinha.value;
      const cursor = campoBuscaMinha.selectionStart;
      renderizar();
      const novoCampo = document.querySelector<HTMLInputElement>("#minha-busca-ingrediente");
      novoCampo?.focus();
      if (cursor !== null) novoCampo?.setSelectionRange(cursor, cursor);
    });
    document.querySelector<HTMLInputElement>("#minha-foto")
      ?.addEventListener("change", (evento) => {
        const arquivo = (evento.target as HTMLInputElement).files?.[0];
        if (!arquivo) return;
        void reduzirFotoDaReceita(arquivo).then((resultado) => {
          if (resultado.ok) {
            rascunho.fotoDataUrl = resultado.fotoDataUrl;
            minhasMensagem = "Foto reduzida e pronta para guardar com a receita.";
          } else {
            minhasMensagem = resultado.mensagem;
          }
          renderizar();
        });
      });
  }
  // Importar minhas receitas de um JSON exportado pelo app.
  document.querySelector<HTMLInputElement>("#minhas-importar-arquivo")
    ?.addEventListener("change", (evento) => {
      const arquivo = (evento.target as HTMLInputElement).files?.[0];
      if (!arquivo) return;
      void arquivo.text().then((texto) => {
        const resultado = importarMinhasReceitas(texto, minhasReceitas);
        if (!resultado.ok) {
          minhasMensagem = resultado.mensagem;
        } else if (gravarMinhasReceitas(resultado.receitas)) {
          minhasMensagem =
            `Importação pronta: ${resultado.importadas} nova(s), ` +
            `${resultado.atualizadas} atualizada(s), ${resultado.ignoradas} ignorada(s).`;
        }
        renderizar();
      }).catch(() => {
        minhasMensagem = "Não deu para ler esse arquivo. Confere se é o JSON exportado pelo app.";
        renderizar();
      });
    });
}

/**
 * Entrada por voz com confirmação dentro do app: reconhece, mostra os
 * itens entendidos num card e só marca se a pessoa tocar em "Marcar".
 * Sem suporte no navegador, avisa com clareza e não finge que ouviu.
 */
function ouvirIngredientes(): void {
  const Construtor = construtorReconhecimento();
  if (!Construtor) {
    vozMensagem = "Este navegador não suporta falar itens (sem reconhecimento de voz). Use a busca ou os chips — o resto funciona igual.";
    renderizar();
    return;
  }
  const reconhecimento = new Construtor();
  reconhecimento.lang = "pt-BR";
  reconhecimento.continuous = false;
  reconhecimento.interimResults = false;
  vozMensagem = "Ouvindo… fala os itens que você tem em casa.";
  renderizar();
  reconhecimento.onresult = (evento) => {
    const frase = evento.results[0]?.[0]?.transcript ?? "";
    const achados = itensDaFala(frase, INGREDIENTES);
    if (achados.length) {
      vozItens = achados;
      // "Patinho moído" falado declara o preparo no mesmo item; a
      // confirmação mostra "Patinho · moído" antes de marcar.
      vozPreparos = preparosDaFala(frase, achados);
      vozMensagem = "";
    } else {
      vozItens = null;
      vozPreparos = new Map();
      vozMensagem = `Ouvi “${frase}”, mas não reconheci nenhum item do catálogo. Tenta de novo ou usa a busca.`;
    }
    renderizar();
  };
  reconhecimento.onerror = (evento) => {
    vozMensagem = evento.error === "not-allowed"
      ? "Microfone não autorizado neste navegador. Libera a permissão ou usa a busca e os chips."
      : "Não consegui ouvir. Confira a permissão do microfone ou use a busca.";
    renderizar();
  };
  reconhecimento.onend = null;
  try { reconhecimento.start(); } catch { /* permissão pendente */ }
}

/** Abre uma receita e reflete no link (#receita=<id>) para compartilhar. */
function abrirReceita(receita: Recipe | undefined): void {
  if (!receita) return;
  pararMaosLivres();
  maosMensagem = "";
  receitaAberta = receita;
  passoAtual = 0;
  porcoesDetalhe = null;
  history.replaceState(null, "", hashDaReceita(receita.id));
  registrarEvento("abriu_receita");
}

/** Fecha a receita, para a voz e limpa o hash do link. */
function fecharReceita(): void {
  pararMaosLivres();
  receitaAberta = undefined;
  history.replaceState(null, "", `${location.pathname}${location.search}`);
}

/** Link direto e compartilhável da receita aberta. */
function linkDaReceita(r: Recipe): string {
  return `${location.origin}${location.pathname}${hashDaReceita(r.id)}`;
}

/** JSON com tudo que está salvo neste navegador, para exportar (LGPD). */
function jsonExportacao(): string {
  return JSON.stringify(pacoteExportacao({
    perfil,
    favoritas: [...favoritas],
    historico,
    lista: listaCompras,
    semana,
    preferencias,
    validacoes,
    minhasReceitas,
    exportadoEm: new Date().toISOString(),
  }), null, 2);
}

app.addEventListener("click", (evento) => {
  const alvo = (evento.target as HTMLElement).closest<HTMLElement>("[data-acao]");
  if (!alvo) return;
  const acao = alvo.dataset.acao!;
  const valor = alvo.dataset.valor ?? "";
  mensagem = "";
  let falarAposRender = false;
  if (acao === "aba") { fecharReceita(); importadaAberta = undefined; aba = valor as Aba; }
  if (acao === "privacidade") {
    // Rodapé: abre a aba Mais já na seção de privacidade e contato.
    fecharReceita();
    importadaAberta = undefined;
    aba = "mais";
    requestAnimationFrame(() => {
      document.getElementById("privacidade")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    });
  }
  if (acao === "ingrediente") {
    if (selecionados.has(valor)) selecionados.delete(valor);
    else {
      selecionados.set(valor, { ingredienteId: valor });
      // Marcar é o contrário de excluir: o item volta a poder aparecer.
      excluidos.delete(valor);
    }
  }
  // "Não tenho / não quero X": exclui o item de todas as receitas
  // (essencial ou opcional); tocar de novo volta a aceitar.
  if (acao === "excluir-ingrediente" && INGREDIENTE_POR_ID.has(valor)) {
    if (excluidos.has(valor)) {
      excluidos.delete(valor);
      mensagem = `${nomeIngrediente(valor)} voltou a poder aparecer nas receitas.`;
    } else {
      excluidos.add(valor);
      // Excluído não fica marcado: sairia dos resultados de qualquer jeito.
      selecionados.delete(valor);
      mensagem = `Sem ${nomeIngrediente(valor).toLowerCase()}: nenhuma receita com esse item vai aparecer nesta busca.`;
    }
  }
  if (acao === "limpar-excluidos") {
    excluidos.clear();
    mensagem = "Exclusões limpas: todos os itens voltaram a poder aparecer.";
  }
  if (acao === "expandir-categoria") categoriasExpandidas.has(valor) ? categoriasExpandidas.delete(valor) : categoriasExpandidas.add(valor);
  if (acao === "limpar") selecionados.clear();
  // "Tenho isso" do painel de desbloqueio e dos cards: marca o item e
  // recalcula os resultados na hora, sem sair da etapa de receitas.
  if (acao === "tenho-isso" && INGREDIENTE_POR_ID.has(valor)) {
    selecionados.set(valor, { ingredienteId: valor });
    excluidos.delete(valor);
    mensagem = `${nomeIngrediente(valor)} marcado. Recalculei as receitas com ele.`;
  }
  // Preparo declarado na tela de itens: atributo do item que já está
  // marcado (patinho moído), nunca um segundo ingrediente.
  if (acao === "preparo") {
    const [id, preparo] = valor.split(":");
    const item = id ? selecionados.get(id) : undefined;
    if (item && id) {
      item.preparo = preparo && preparosDoIngrediente(id).includes(preparo as Preparo)
        ? preparo as Preparo
        : undefined;
    }
  }
  // "Tenho moído" no card: declara o preparo no corte já marcado e
  // recalcula, sem marcar carne moída como item duplicado.
  if (acao === "tenho-preparo") {
    const [id, preparo] = valor.split(":");
    const item = id ? selecionados.get(id) : undefined;
    if (item && id && preparo && preparosDoIngrediente(id).includes(preparo as Preparo)) {
      item.preparo = preparo as Preparo;
      mensagem = `${nomeComPreparo(item)} declarado. Recalculei as receitas com ele — um item só.`;
    }
  }
  if (acao === "basicos-cozinha-alternar") {
    filtros.assumirBasicosCozinha = !filtros.assumirBasicosCozinha;
    mensagem = filtros.assumirBasicosCozinha
      ? "Básicos de cozinha assumidos: sal, óleo/azeite, alho e cebola."
      : "Básicos desligados: só conta o que você marcar.";
  }
  if (acao === "expandir-camada") camadasExpandidas.has(valor) ? camadasExpandidas.delete(valor) : camadasExpandidas.add(valor);
  if (acao === "expandir-desbloqueio") desbloqueioExpandido = !desbloqueioExpandido;
  if (acao === "ir-ingredientes") {
    // Rola até a lista (abaixo da dobra no laptop), para a pessoa marcar
    // sem caçar onde os ingredientes estão.
    requestAnimationFrame(() => {
      document.getElementById("ingredientes")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    });
  }
  if (acao === "avancar" && etapa === 1 && !selecionados.size) mensagem = "Marca pelo menos 1 item pra continuar.";
  else if (acao === "avancar") {
    if (etapa === 1) registrarEvento("marcou_ingredientes", { quantidade: selecionados.size });
    etapa = Math.min(4, etapa + 1);
    if (etapa === 4) registrarEvento("chegou_resultados", { quantidade_ingredientes: selecionados.size });
  }
  if (acao === "voltar") etapa = Math.max(1, etapa - 1);
  if (acao === "reiniciar") { etapa = 1; selecionados.clear(); excluidos.clear(); buscaExclusao = ""; }
  if (acao === "refeicao") filtros.refeicao = filtros.refeicao === valor ? undefined : valor as Meal;
  if (acao === "tempo") filtros.minutosMaximos = filtros.minutosMaximos === Number(valor) ? undefined : Number(valor);
  if (acao === "faltantes") filtros.faltantesMaximos = filtros.faltantesMaximos === Number(valor) ? undefined : Number(valor);
  if (acao === "panela") filtros.umaPanelaSo = !filtros.umaPanelaSo;
  if (acao === "surpresa") {
    const opcoes = todasReceitas().filter((r) => selecionados.has(r.principalId)
      || (r.ingredientes.find((i) => i.ingredienteId === r.principalId)?.substitutos ?? [])
        .some((id) => selecionados.has(id)));
    abrirReceita(opcoes[Math.floor(Math.random() * opcoes.length)]);
  }
  if (acao === "dieta") filtros.dieta = filtros.dieta === valor ? undefined : valor as Diet;
  if (acao === "restricao") {
    const restricao = valor as Restriction;
    filtros.restricoes = filtros.restricoes.includes(restricao) ? filtros.restricoes.filter((r) => r !== restricao) : [...filtros.restricoes, restricao];
  }
  if (acao === "fitness") filtros.fitness = filtros.fitness === valor ? undefined : valor as FitnessGoal;
  if (acao === "receita") {
    const camada = alvo.dataset.camada;
    if (camada === "quase-la" || camada === "vale-comprar") {
      registrarEvento("quase_la_escolha", { escolha: "cozinhar", camada });
    }
    abrirReceita(receitaPorId(valor));
  }
  if (acao === "fechar-receita") fecharReceita();
  if (acao === "porcoes" && receitaAberta) {
    porcoesDetalhe = Math.max(1, Math.min(6, (porcoesDetalhe ?? receitaAberta.porcoes) + Number(valor)));
  }
  // Card compartilhável a partir do resultado ou do detalhe: Web Share
  // API com o texto do card + link da receita; sem menu de compartilhar
  // no navegador, a reserva copia o link (compartilharTexto cuida disso).
  // Receita própria não tem card: o link dela não abre no aparelho de
  // outra pessoa, então nem o botão aparece para ela.
  if (acao === "compartilhar-card") {
    const receita = receitaPorId(valor);
    if (receita && !ehIdMinhaReceita(receita.id)) {
      const cartao = cartaoCompartilhavel(receita, linkDaReceita(receita));
      void compartilharTexto(cartao.chamada, cartao.texto, cartao.url)
        .then((retorno) => { mensagem = retorno; renderizar(); });
    }
    return;
  }
  if (acao === "copiar-link-receita" && receitaAberta) {
    const link = linkDaReceita(receitaAberta);
    void copiarTexto(link).then((copiou) => {
      mensagem = copiou ? `Link copiado: ${link}` : `Não consegui copiar. O link é: ${link}`;
      renderizar();
    });
    return;
  }
  if (acao === "fiz-essa") {
    historico = registrarFeita(historico, valor, new Date().toISOString());
    salvar("dpf-historico", historico);
    mensagem = "Marcada como feita hoje. Fica no seu histórico, na aba Favoritas.";
  }
  if (acao === "desfazer-feita") {
    historico = removerFeita(historico, valor);
    salvar("dpf-historico", historico);
    mensagem = "Registro removido do histórico.";
  }
  if (acao === "favorita") {
    const adicionando = !favoritas.has(valor);
    adicionando ? favoritas.add(valor) : favoritas.delete(valor);
    salvar("dpf-favoritas", [...favoritas]);
    if (adicionando) registrarEvento("favoritou");
  }
  if (acao === "comprar" && !listaCompras.some((item) => item.texto === valor)) { listaCompras.push({ texto: valor, comprado: false }); salvar("dpf-lista", listaCompras); mensagem = `${valor} entrou na lista.`; registrarEvento("adicionou_lista", { origem: "receita" });
    const camadaLista = alvo.dataset.camada;
    if (camadaLista === "quase-la" || camadaLista === "vale-comprar") {
      registrarEvento("quase_la_escolha", { escolha: "lista_amanha", camada: camadaLista });
    }
  }
  if (acao === "adicionar-lista") {
    const item = document.querySelector<HTMLInputElement>("#novo-item")?.value.trim() ?? "";
    if (item && !listaCompras.some((existente) => existente.texto === item)) { listaCompras.push({ texto: item, comprado: false }); salvar("dpf-lista", listaCompras); registrarEvento("adicionou_lista", { origem: "manual" }); }
    else if (!item) mensagem = "Escreve o item antes de adicionar.";
  }
  if (acao === "remover-lista") { listaCompras.splice(Number(valor), 1); salvar("dpf-lista", listaCompras); }
  if (acao === "limpar-comprados") {
    const antes = listaCompras.length;
    listaCompras = limparComprados(listaCompras);
    salvar("dpf-lista", listaCompras);
    mensagem = `${antes - listaCompras.length} ${antes - listaCompras.length === 1 ? "item comprado removido" : "itens comprados removidos"} da lista.`;
  }
  if (acao === "copiar-lista") {
    void copiarTexto(textoListaParaEnviar(listaCompras)).then((copiou) => {
      mensagem = copiou ? "Pendentes copiados (comprados ficam de fora)." : "Não consegui copiar neste navegador.";
      renderizar();
    });
    return;
  }
  if (acao === "passo" && receitaAberta) {
    passoAtual = Math.max(0, Math.min(receitaAberta.passos.length - 1, passoAtual + Number(valor)));
    falarAposRender = maosLivres;
  }
  if (acao === "timer") {
    const minutos = Number(valor);
    mensagem = `Timer de ${minutos} minutos iniciado.`;
    timers.push(window.setTimeout(() => {
      if (maosLivres && suportaLeitura()) {
        const fala = new SpeechSynthesisUtterance(`Timer de ${minutos} minutos terminou.`);
        fala.lang = "pt-BR";
        window.speechSynthesis.speak(fala);
      } else alert(`Timer de ${minutos} minutos terminou.`);
    }, minutos * 60_000));
  }
  if (acao === "maos-livres") {
    if (maosLivres) { pararMaosLivres(); maosMensagem = "Mãos livres desligado. Leitura e comandos pararam."; }
    else iniciarMaosLivres();
  }
  if (acao === "ouvir-passo") falarPasso();
  if (acao === "parar-leitura" && suportaLeitura()) window.speechSynthesis.cancel();
  if (acao === "voz") { ouvirIngredientes(); return; }
  if (acao === "voz-marcar" && vozItens) {
    vozItens.forEach((id) => {
      selecionados.set(id, {
        ingredienteId: id,
        ...(vozPreparos.get(id) ? { preparo: vozPreparos.get(id) } : {}),
      });
      excluidos.delete(id);
    });
    vozMensagem = "Itens da voz marcados depois da sua confirmação.";
    vozItens = null;
    vozPreparos = new Map();
  }
  if (acao === "voz-cancelar") { vozItens = null; vozPreparos = new Map(); vozMensagem = "Nada foi marcado. Você pode falar de novo ou usar a busca."; }
  // Foto da geladeira: consentir, enviar, confirmar item a item ou cair
  // na conferência manual. Nada entra na seleção sem confirmação.
  if (acao === "foto-manual") {
    fotoEstado = "manual";
    fotoMensagem = "Foto não enviada. Confira a foto e marque abaixo os itens que você reconhece. Nada é aplicado sem sua confirmação.";
  }
  if (acao === "foto-enviar") { void enviarFoto(); return; }
  if (acao === "foto-cancelar-envio") fotoCancelamento?.abort();
  if (acao === "foto-confirmar" && fotoItens) {
    const confirmados = fotoItens.filter(
      (item) => !item.jaMarcado && fotoConfirmados.has(item.id),
    );
    confirmados.forEach((item) => {
      selecionados.set(item.id, { ingredienteId: item.id });
      excluidos.delete(item.id);
    });
    mensagem = confirmados.length
      ? `${confirmados.length} ${confirmados.length === 1 ? "item marcado" : "itens marcados"} depois da sua confirmação: ${confirmados.map((item) => item.nome).join(", ")}.`
      : "Nenhum item confirmado, nada foi marcado.";
    limparFoto();
  }
  if (acao === "foto-descartar") {
    limparFoto();
    mensagem = "Nada foi marcado a partir da foto. Você pode marcar na mão ou tentar outra foto.";
  }
  if (acao === "foto-fechar") limparFoto();
  // Sincronização por código secreto: gerar, colar, mostrar, sincronizar,
  // esquecer neste aparelho e apagar do servidor (confirmações em 2 etapas).
  if (acao === "sinc-gerar") {
    const codigo = gerarCodigoSecreto();
    if (guardarCodigo(localStorage, codigo)) {
      sincMostrarCodigo = true;
      sincConfirmarNovoCodigo = false;
      sincMensagem = "Código gerado e guardado neste aparelho. Guarda ele em lugar seguro agora — código perdido = sem recuperação. Depois, toca em “Sincronizar agora” para enviar a primeira cópia.";
    } else {
      sincMensagem = "Não consegui gerar o código neste navegador. Nada mudou: o app continua 100% local.";
    }
  }
  if (acao === "sinc-gerar-pedir") sincConfirmarNovoCodigo = true;
  if (acao === "sinc-mostrar") sincMostrarCodigo = true;
  if (acao === "sinc-esconder") sincMostrarCodigo = false;
  if (acao === "sinc-copiar") {
    const codigo = lerCodigoGuardado(localStorage);
    if (codigo) {
      void copiarTexto(agruparCodigo(codigo)).then((copiou) => {
        sincMensagem = copiou
          ? "Código copiado. Cola num lugar seguro — quem tiver o código acessa os dados sincronizados."
          : "Não consegui copiar neste navegador. Anota o código da tela em lugar seguro.";
        renderizar();
      });
      return;
    }
  }
  if (acao === "sinc-colar") {
    const colado = document.querySelector<HTMLInputElement>("#sinc-codigo-colado")?.value ?? "";
    if (guardarCodigo(localStorage, colado)) {
      sincMostrarCodigo = false;
      sincConfirmarNovoCodigo = false;
      sincConfirmarApagarServidor = false;
      sincConfirmarEsquecer = false;
      sincMensagem = "Código guardado neste aparelho. Nada foi baixado ainda: toca em “Sincronizar agora” para mesclar com o outro aparelho.";
    } else {
      sincMensagem = "Esse código não confere — confere os caracteres e tenta de novo. Nada foi guardado nem enviado.";
    }
  }
  if (acao === "sinc-agora") { void sincronizarPelaTela(); return; }
  if (acao === "sinc-esquecer-pedir") sincConfirmarEsquecer = true;
  if (acao === "sinc-esquecer") {
    esquecerCodigo(localStorage);
    sincMostrarCodigo = false;
    sincConfirmarEsquecer = false;
    sincMensagem = "Código esquecido neste aparelho. Seus dados daqui ficaram, e a cópia no servidor continua existindo para quem tiver o código.";
  }
  if (acao === "sinc-apagar-pedir") sincConfirmarApagarServidor = true;
  if (acao === "sinc-apagar-servidor") { void apagarServidorPelaTela(); return; }
  if (acao === "sinc-cancelar") {
    sincConfirmarNovoCodigo = false;
    sincConfirmarApagarServidor = false;
    sincConfirmarEsquecer = false;
  }
  // Perfil e despensa: só salvam com consentimento; só aplicam a pedido.
  if (acao === "perfil-despensa") {
    const rascunho = rascunhoAtual();
    rascunho.despensa.has(valor) ? rascunho.despensa.delete(valor) : rascunho.despensa.add(valor);
  }
  if (acao === "perfil-basico") {
    const rascunho = rascunhoAtual();
    rascunho.basicos.has(valor) ? rascunho.basicos.delete(valor) : rascunho.basicos.add(valor);
    if (!rascunho.basicos.size) rascunho.basicosAtivos = false;
  }
  if (acao === "basicos-alternar" && perfil) {
    perfil = { ...perfil, basicosAtivos: !perfil.basicosAtivos && perfil.basicos.length > 0 };
    salvar("dpf-perfil", perfil);
    if (rascunhoPerfil) rascunhoPerfil.basicosAtivos = perfil.basicosAtivos;
    mensagem = perfil.basicosAtivos
      ? "Básicos ligados: eles contam nos resultados."
      : "Básicos desligados: só conta o que você marcar.";
  }
  if (acao === "perfil-dieta") {
    const rascunho = rascunhoAtual();
    rascunho.dieta = rascunho.dieta === valor ? undefined : valor as Diet;
  }
  if (acao === "perfil-restricao") {
    const rascunho = rascunhoAtual();
    const restricao = valor as Restriction;
    rascunho.restricoes.has(restricao) ? rascunho.restricoes.delete(restricao) : rascunho.restricoes.add(restricao);
  }
  if (acao === "perfil-salvar") {
    if (!perfil && !consentimentoMarcado) {
      perfilMensagem = "Sem o consentimento marcado, nada é salvo. Marque a caixa acima se quiser guardar o perfil neste navegador.";
    } else {
      const rascunho = rascunhoAtual();
      const metaCampo = document.querySelector<HTMLInputElement>("#perfil-meta")?.value;
      if (metaCampo !== undefined) rascunho.meta = metaCampo ? Number(metaCampo) : undefined;
      perfil = {
        consentimentoEm: perfil?.consentimentoEm ?? new Date().toISOString(),
        despensa: [...rascunho.despensa],
        basicos: [...rascunho.basicos],
        basicosAtivos: rascunho.basicosAtivos && rascunho.basicos.size > 0,
        restricoes: [...rascunho.restricoes],
        ...(rascunho.dieta ? { dieta: rascunho.dieta } : {}),
        ...(rascunho.meta ? { metaProteinaGramas: rascunho.meta } : {}),
      };
      salvar("dpf-perfil", perfil);
      perfilMensagem = lerCodigoGuardado(localStorage)
        ? "Perfil salvo neste navegador. Ele só entra na busca quando você tocar em “Usar minha despensa”, e só vai para outro aparelho quando você sincronizar."
        : "Perfil salvo só neste navegador. Ele só entra na busca quando você tocar em “Usar minha despensa”.";
    }
  }
  if (acao === "perfil-excluir") {
    localStorage.removeItem("dpf-perfil");
    // Carimbo da exclusão: na próxima sincronização ela vale também nos
    // outros aparelhos, em vez de o perfil voltar de lá.
    marcarAlteracao(localStorage, "perfil");
    perfil = undefined;
    rascunhoPerfil = null;
    consentimentoMarcado = false;
    perfilMensagem = lerCodigoGuardado(localStorage)
      ? "Perfil excluído deste navegador. Na próxima sincronização, a exclusão vale nos outros aparelhos também."
      : "Perfil excluído deste navegador. Nada ficou guardado.";
  }
  if (acao === "usar-despensa" && perfil) {
    selecionados.clear();
    perfil.despensa
      .filter((id) => INGREDIENTE_POR_ID.has(id))
      .forEach((id) => {
        selecionados.set(id, { ingredienteId: id });
        excluidos.delete(id);
      });
    filtros.dieta = perfil.dieta;
    filtros.restricoes = [...perfil.restricoes];
    filtros.metaProteinaGramas = perfil.metaProteinaGramas;
    fecharReceita();
    aba = "receitas";
    etapa = 1;
    mensagem = "Despensa aplicada porque você pediu. Confere os itens e ajusta o que mudou hoje.";
  }
  if (acao === "exportar-dados") {
    baixarArquivo("da-pra-fazer-meus-dados.json", jsonExportacao());
    perfilMensagem = "Arquivo com seus dados baixado (JSON).";
    mensagem = perfilMensagem;
  }
  if (acao === "copiar-dados") {
    void copiarTexto(jsonExportacao()).then((copiou) => {
      perfilMensagem = copiou ? "Dados copiados em JSON. É só colar onde quiser guardar." : "Não consegui copiar neste navegador. Usa o botão de baixar.";
      mensagem = perfilMensagem;
      renderizar();
    });
    return;
  }
  if (acao === "fonte-grande" || acao === "contraste") {
    if (acao === "fonte-grande") preferencias.fonteGrande = !preferencias.fonteGrande;
    else preferencias.altoContraste = !preferencias.altoContraste;
    salvar("dpf-preferencias", preferencias);
    aplicarPreferencias();
  }
  if (acao === "semana") {
    semana = gerarSemana(todasReceitas(), {
      semente: Math.floor(Math.random() * 100_000),
      aceita: (r) => respeitaDieta(r, perfil?.dieta) && respeitaRestricoes(r, perfil?.restricoes ?? []),
    });
    salvar("dpf-semana", semana);
    trocandoDia = null;
    semanaMensagem = "Cardápio gerado com variedade para os 7 dias. Dá para trocar qualquer dia.";
  }
  if (acao === "semana-trocar") trocandoDia = trocandoDia === Number(valor) ? null : Number(valor);
  if (acao === "semana-escolher") {
    const [dia, id] = valor.split(":");
    if (dia !== undefined && id && receitaPorId(id)) {
      semana.dias[Number(dia)] = id;
      salvar("dpf-semana", semana);
      semanaMensagem = `${DIAS_SEMANA[Number(dia)]} atualizado.`;
    }
    trocandoDia = null;
  }
  if (acao === "semana-lista") {
    const receitasSemana = semana.dias
      .map((id) => (id ? receitaPorId(id) : undefined))
      .filter((r): r is Recipe => Boolean(r));
    const novos = listaDaSemana(receitasSemana, nomeIngrediente, listaCompras.map((item) => item.texto));
    if (novos.length) {
      listaCompras = [...listaCompras, ...novos.map((texto) => ({ texto, comprado: false }))];
      salvar("dpf-lista", listaCompras);
      semanaMensagem = `${novos.length} ${novos.length === 1 ? "item entrou" : "itens entraram"} na aba Lista, já somados e sem duplicar o que estava lá.`;
    } else {
      semanaMensagem = "Tudo da semana já estava na sua lista — nada foi duplicado.";
    }
  }
  if (acao === "cronometro-iniciar") {
    cronometro = iniciarCronometro(cronometro, Date.now());
    sincronizarCronometro();
  }
  if (acao === "cronometro-pausar" || acao === "cronometro-parar") {
    cronometro = pausarCronometro(cronometro, Date.now());
    sincronizarCronometro();
    if (acao === "cronometro-parar") {
      validacaoMensagem = `Cronômetro parado em ${segundosCronometro(cronometro, Date.now())} segundos. Esse tempo entra na sessão ao salvar.`;
    }
  }
  if (acao === "cronometro-zerar") {
    cronometro = cronometroZerado();
    sincronizarCronometro();
    validacaoMensagem = "Cronômetro zerado.";
  }
  if (acao === "validacao") {
    // Cronômetro rodando ou parado com tempo preenche a sessão sozinho;
    // campo digitado à mão continua valendo quando não há cronômetro.
    if (cronometro.iniciadoEm !== null) {
      cronometro = pausarCronometro(cronometro, Date.now());
      sincronizarCronometro();
    }
    const tempoCronometro = decorridoCronometro(cronometro, Date.now()) > 0
      ? String(segundosCronometro(cronometro, Date.now()))
      : undefined;
    validacoes.push({
      tempo: tempoCronometro ?? document.querySelector<HTMLInputElement>("#val-tempo")?.value,
      travou: document.querySelector<HTMLInputElement>("#val-travou")?.value,
      nota: document.querySelector<HTMLInputElement>("#val-nota")?.value,
      quando: new Date().toLocaleString("pt-BR"),
    });
    salvar("dpf-validacoes", validacoes);
    cronometro = cronometroZerado();
    sincronizarCronometro();
    validacaoMensagem = "Sessão de teste salva neste aparelho. Dá para copiar, baixar ou compartilhar o resultado abaixo.";
  }
  if (acao === "validacao-copiar") {
    void copiarTexto(textoValidacoes(validacoes)).then((copiou) => {
      validacaoMensagem = copiou ? "Resultado do teste copiado." : "Não consegui copiar neste navegador. Usa o botão de baixar.";
      renderizar();
    });
    return;
  }
  if (acao === "validacao-baixar") {
    baixarArquivo("da-pra-fazer-teste-validacao.txt", textoValidacoes(validacoes), "text/plain");
    validacaoMensagem = "Arquivo com o resultado do teste baixado.";
  }
  if (acao === "validacao-compartilhar") {
    void compartilharTexto("Dá pra Fazer — teste de validação", textoValidacoes(validacoes))
      .then((retorno) => { validacaoMensagem = retorno; renderizar(); });
    return;
  }
  if (acao === "feedback-tipo") feedbackTipo = feedbackTipo === valor ? "" : valor;
  if (acao === "feedback-github") registrarEvento("feedback", { tipo: feedbackTipo || "geral", canal: "github" });
  if (acao === "feedback-copiar") {
    void navigator.clipboard?.writeText(textoFeedback());
    feedbackMensagem = "Texto do feedback copiado. É só colar onde quiser enviar.";
    registrarEvento("feedback", { tipo: feedbackTipo || "geral", canal: "copiar" });
  }
  if (acao === "apagar-pedir") confirmarApagar = true;
  if (acao === "apagar-cancelar") confirmarApagar = false;
  if (acao === "apagar-dados") {
    pararMaosLivres();
    ["dpf-favoritas", "dpf-historico", "dpf-lista", "dpf-validacoes", "dpf-semana", "dpf-perfil", "dpf-preferencias", "dpf-minhas-receitas"]
      .forEach((chave) => localStorage.removeItem(chave));
    limparReceitasImportadas(localStorage);
    // Apagar tudo daqui também esquece o código e os carimbos, para a
    // sincronização não trazer os dados de volta neste aparelho. A cópia
    // no servidor continua (o aviso de confirmação diz isso antes).
    esquecerCodigo(localStorage);
    sincMostrarCodigo = false;
    sincConfirmarNovoCodigo = false;
    sincConfirmarApagarServidor = false;
    sincConfirmarEsquecer = false;
    sincMensagem = "";
    favoritas.clear();
    historico = [];
    listaCompras = [];
    cronometro = cronometroZerado();
    sincronizarCronometro();
    validacoes = [];
    semana = { versao: 2, dias: Array.from({ length: 7 }, () => null) };
    perfil = undefined;
    rascunhoPerfil = null;
    consentimentoMarcado = false;
    preferencias = { fonteGrande: false, altoContraste: false };
    aplicarPreferencias();
    confirmarApagar = false;
    perfilMensagem = "";
    semanaMensagem = "";
    validacaoMensagem = "";
    minhasReceitas = [];
    receitasImportadas = [];
    importadaAberta = undefined;
    rascunhoMinha = null;
    minhasMensagem = "";
    minhasErros = [];
    confirmarExcluirMinha = "";
    importarMensagem = "";
    importarLinkTexto = "";
    importarTextoColado = "";
    mensagem = "Tudo apagado deste navegador: favoritas, histórico, lista, cardápio, perfil, preferências, testes, suas receitas e sua coleção pessoal importada.";
  }

  /* --- Minhas receitas --- */
  if (acao === "minha-nova") {
    rascunhoMinha = novoRascunhoMinha();
    minhasErros = [];
    minhasMensagem = "";
    buscaIngredienteMinha = "";
    confirmarExcluirMinha = "";
  }
  if (acao === "minha-editar") {
    const existente = minhasReceitas.find((r) => r.id === valor);
    if (existente) {
      fecharReceita();
      importadaAberta = undefined;
      aba = "mais";
      rascunhoMinha = novoRascunhoMinha(existente);
      minhasErros = [];
      minhasMensagem = "";
      buscaIngredienteMinha = "";
      confirmarExcluirMinha = "";
    }
  }
  if (acao === "minha-cancelar") {
    rascunhoMinha = null;
    minhasErros = [];
  }
  if (acao === "minha-refeicao" && rascunhoMinha) {
    const refeicao = valor as Meal;
    if (rascunhoMinha.refeicoes.has(refeicao)) rascunhoMinha.refeicoes.delete(refeicao);
    else rascunhoMinha.refeicoes.add(refeicao);
  }
  if (acao === "minha-ingrediente" && rascunhoMinha) {
    const ingrediente = INGREDIENTE_POR_ID.get(valor);
    if (ingrediente) {
      const jaTem = rascunhoMinha.ingredientes.some((i) => i.ingredienteId === valor);
      if (jaTem) {
        rascunhoMinha.ingredientes = rascunhoMinha.ingredientes
          .filter((i) => i.ingredienteId !== valor);
        if (rascunhoMinha.principalId === valor) rascunhoMinha.principalId = "";
      } else {
        rascunhoMinha.ingredientes.push({
          ingredienteId: valor,
          quantidade: String(ingrediente.quantidadeExemplo).replace(".", ","),
          unidade: ingrediente.unidade,
          essencial: true,
        });
        // Primeiro ingrediente vira o principal sugerido; dá para trocar.
        if (!rascunhoMinha.principalId) rascunhoMinha.principalId = valor;
      }
    }
  }
  if (acao === "minha-remover-ingrediente" && rascunhoMinha) {
    rascunhoMinha.ingredientes = rascunhoMinha.ingredientes
      .filter((i) => i.ingredienteId !== valor);
    if (rascunhoMinha.principalId === valor) rascunhoMinha.principalId = "";
  }
  if (acao === "minha-foto-remover" && rascunhoMinha) {
    delete rascunhoMinha.fotoDataUrl;
  }
  if (acao === "minha-salvar" && rascunhoMinha) {
    const rascunho = rascunhoMinha;
    const entrada = {
      titulo: rascunho.titulo,
      minutos: Number(rascunho.minutos),
      porcoes: Number(rascunho.porcoes),
      dificuldade: rascunho.dificuldade,
      panelas: Number(rascunho.panelas),
      refeicoes: [...rascunho.refeicoes],
      principalId: rascunho.principalId,
      ingredientes: rascunho.ingredientes.map((item) => ({
        ingredienteId: item.ingredienteId,
        quantidade: Number(item.quantidade.replace(",", ".")),
        unidade: item.unidade,
        essencial: item.essencial,
      })),
      passos: rascunho.passos.split("\n"),
      observacao: rascunho.observacao,
      ...(rascunho.fotoDataUrl ? { fotoDataUrl: rascunho.fotoDataUrl } : {}),
    };
    const existente = rascunho.editandoId
      ? minhasReceitas.find((r) => r.id === rascunho.editandoId)
      : undefined;
    const resultado = existente
      ? atualizarMinhaReceita(existente, entrada)
      : criarMinhaReceita(entrada);
    if (!resultado.ok) {
      minhasErros = resultado.erros.map((erro) => erro.mensagem);
      minhasMensagem = "";
    } else if (gravarMinhasReceitas(
      inserirOuSubstituirMinhaReceita(minhasReceitas, resultado.receita),
    )) {
      minhasErros = [];
      minhasMensagem = existente
        ? `“${resultado.receita.titulo}” atualizada.`
        : `“${resultado.receita.titulo}” guardada. Ela já entra nos resultados quando você marcar os ingredientes.`;
      rascunhoMinha = null;
      buscaIngredienteMinha = "";
    }
  }
  if (acao === "minha-excluir") {
    if (confirmarExcluirMinha !== valor) {
      // Primeiro toque só arma a confirmação, dentro do app.
      confirmarExcluirMinha = valor;
    } else {
      const excluida = minhasReceitas.find((r) => r.id === valor);
      if (gravarMinhasReceitas(removerMinhaReceita(minhasReceitas, valor))) {
        // Limpa referências para a receita não virar fantasma nas telas.
        if (favoritas.delete(valor)) salvar("dpf-favoritas", [...favoritas]);
        if (semana.dias.includes(valor)) {
          semana = { ...semana, dias: semana.dias.map((id) => (id === valor ? null : id)) };
          salvar("dpf-semana", semana);
        }
        if (historico.some((registro) => registro.receitaId === valor)) {
          historico = historico.filter((registro) => registro.receitaId !== valor);
          salvar("dpf-historico", historico);
        }
        if (receitaAberta?.id === valor) fecharReceita();
        minhasMensagem = excluida
          ? `“${excluida.titulo}” excluída deste aparelho.`
          : "Receita excluída deste aparelho.";
      }
      confirmarExcluirMinha = "";
    }
  }
  if (acao === "minha-excluir-cancelar") confirmarExcluirMinha = "";
  if (acao === "minhas-exportar") {
    baixarArquivo("da-pra-fazer-minhas-receitas.json", exportarMinhasReceitas(minhasReceitas));
    minhasMensagem = "Arquivo com suas receitas baixado (JSON), foto incluída.";
  }

  /* --- Coleção pessoal importada por link --- */
  if (acao === "importar-link") {
    if (!importarOcupado) {
      importarOcupado = true;
      importarMensagem = "";
      renderizar();
      void importarReceitaPorLink(importarLinkTexto, { armazenamento: localStorage })
        .then((resultado) => {
          importarOcupado = false;
          receitasImportadas = lerReceitasImportadas(localStorage);
          if (resultado.ok) {
            importarLinkTexto = "";
            importarMensagem =
              `“${resultado.receita.titulo}” guardada na sua coleção pessoal. ` +
              "Ela aparece nos resultados quando você marcar os ingredientes.";
          } else {
            importarMensagem = resultado.mensagem;
          }
          renderizar();
        });
    }
    return;
  }
  if (acao === "importar-texto") {
    const resultado = importarReceitaPorTexto(importarTextoColado, {
      armazenamento: localStorage,
    });
    receitasImportadas = lerReceitasImportadas(localStorage);
    if (resultado.ok) {
      importarTextoColado = "";
      importarMensagem =
        `“${resultado.receita.titulo}” guardada na sua coleção pessoal. ` +
        "Ela aparece nos resultados quando você marcar os ingredientes.";
    } else {
      importarMensagem = resultado.mensagem;
    }
  }
  if (acao === "receita-importada") {
    const receita = receitasImportadas.find((r) => r.id === valor);
    if (receita) {
      fecharReceita();
      importadaAberta = receita;
    }
  }
  if (acao === "fechar-importada") {
    importadaAberta = undefined;
    aba = "mais";
  }
  if (acao === "remover-importada") {
    const removida = receitasImportadas.find((r) => r.id === valor);
    removerReceitaImportada(localStorage, valor);
    receitasImportadas = lerReceitasImportadas(localStorage);
    if (importadaAberta?.id === valor) importadaAberta = undefined;
    importarMensagem = removida
      ? `“${removida.titulo}” removida da sua coleção pessoal.`
      : "Receita removida da sua coleção pessoal.";
  }
  const culinaria = document.querySelector<HTMLSelectElement>("#culinaria")?.value;
  const uf = document.querySelector<HTMLSelectElement>("#uf")?.value;
  const meta = document.querySelector<HTMLInputElement>("#meta-proteina")?.value;
  if (culinaria !== undefined) filtros.culinaria = culinaria || undefined;
  if (uf !== undefined) filtros.uf = uf || undefined;
  if (meta !== undefined) filtros.metaProteinaGramas = meta ? Number(meta) : undefined;
  renderizar();
  if (falarAposRender) falarPasso();
});

/**
 * Link direto de receita (#receita=<id>): abre no detalhe ao carregar e
 * quando o hash muda (link compartilhado colado na barra de endereço).
 */
function sincronizarComHash(): void {
  const id = idDaHash(location.hash);
  if (id && receitaAberta?.id !== id) {
    const receita = receitaPorId(id);
    if (receita) {
      pararMaosLivres();
      receitaAberta = receita;
      passoAtual = 0;
      porcoesDetalhe = null;
    }
  } else if (!id && receitaAberta) {
    pararMaosLivres();
    receitaAberta = undefined;
  }
}
/**
 * Link de página de par (/?ingredientes=frango,ovo): a pessoa clicou em
 * "ver receitas com frango e ovo", então os dois itens já entram marcados
 * e a tela abre nos resultados. É a única exceção ao começo limpo, e só
 * vale para ids que existem no catálogo. Abrir o app sem o parâmetro
 * continua sem nada pré-selecionado.
 */
const itensDoLink = ingredientesDoLink(location.search, INGREDIENTES);
if (itensDoLink.length) {
  for (const id of itensDoLink) selecionados.set(id, { ingredienteId: id });
  etapa = 4;
}
sincronizarComHash();
window.addEventListener("hashchange", () => { sincronizarComHash(); renderizar(); });

// Retenção "segunda noite": guarda só primeira/última data neste aparelho
// e, se voltou outro dia, manda a faixa de distância — sem data, sem id.
try {
  const visita = registrarVisita(ler<unknown>("dpf-visitas", null), diaLocal());
  salvar("dpf-visitas", visita.guardar, false);
  if (visita.faixa !== "primeira_vez" && visita.faixa !== "mesmo_dia") {
    registrarEvento("voltou_outro_dia", { faixa: visita.faixa });
  }
} catch { /* medição nunca quebra o app */ }

renderizar();

/** PWA: registra o service worker só em contexto seguro (https/localhost). */
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("./sw.js").catch(() => undefined);
  });
}
