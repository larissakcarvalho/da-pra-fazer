/**
 * Interface do Dá pra Fazer.
 *
 * Fluxo em etapas, cada uma na sua tela: ingredientes, o que quer agora,
 * dieta/restrições/fitness e resultados. Nada vem pré-selecionado.
 */
import { INGREDIENTES, INGREDIENTE_POR_ID, normalizarTexto } from "./data/ingredients.js";
import { RECEITAS } from "./data/recipes.js";
import { combinarReceitas } from "./lib/matching.js";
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

function cabecalho(): string {
  const abas: [Aba, string][] = [["receitas", "🍳 Receitas"], ["favoritas", "♥ Favoritas"], ["lista", "🧺 Lista"], ["mais", "＋ Mais"]];
  return `<header class="topo"><div class="marca"><img src="./assets/logo.svg" alt="" /> Dá pra Fazer</div>
  <nav class="abas" aria-label="Áreas do aplicativo">${abas.map(([id, rotulo]) =>
    `<button data-acao="aba" data-valor="${id}" aria-current="${aba === id ? "page" : "false"}">${rotulo}</button>`).join("")}</nav></header>`;
}

function rodape(): string {
  return `<footer><p><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong></p>
  <p>Código sob licença MIT. Textos, receitas e documentação originais sob CC BY 4.0, com crédito a Larissa Carvalho.
  Materiais de terceiros, quando existirem, ficam separados no aviso de terceiros do repositório e não são declarados como dela.</p>
  <p><button class="botao claro" data-acao="aba" data-valor="mais">Sobre e licenças</button></p></footer>`;
}

function hero(): string {
  return `<section class="hero"><img src="./assets/logo.svg" alt="Panela sorrindo, ilustração do Dá pra Fazer" />
  <p><strong>Chegou em casa sem fazer compras?</strong></p><h1>O que tem aí hoje?</h1>
  <p>Marca 4 ou 5 itens da geladeira e a gente monta uma receita rápida com o que você já tem. Sem cadastro, sem enrolação.</p></section>`;
}

function indicadorEtapas(): string {
  const nomes = ["1 Ingredientes", "2 O que quer agora", "3 Dieta e fitness", "4 Receitas"];
  return `<div class="etapas" aria-label="Progresso">${nomes.map((nome, i) =>
    `<span class="${etapa === i + 1 ? "atual" : ""}">${nome}</span>`).join("")}</div>
  ${selecionados.size ? `<p class="resumo"><strong>Você marcou:</strong> ${[...selecionados.keys()].map(nomeIngrediente).join(", ")}
  <button class="botao claro" data-acao="limpar">Limpar tudo</button></p>` : ""}`;
}

function etapaIngredientes(): string {
  const categorias = [...new Set(INGREDIENTES.map((i) => i.categoria))];
  const termo = normalizarTexto(busca);
  const visiveis = INGREDIENTES.filter((i) => !termo || normalizarTexto(`${i.nome} ${(i.sinonimos ?? []).join(" ")}`).includes(termo));
  return `${hero()}${indicadorEtapas()}<section class="cartao"><h2>Marca o que tem em casa</h2>
  <p>Começa limpo: só conta o que você tocar aqui. Nada da despensa de ninguém vem pré-marcado.</p>
  <div class="busca"><input id="busca" type="search" placeholder="Digita: tomate, frango, cuscuz…" value="${esc(busca)}" aria-label="Buscar ingrediente" />
  <button class="botao" data-acao="voz">🎙 Falar</button>
  <label class="botao claro" for="foto">📷 Foto da geladeira</label><input id="foto" type="file" accept="image/*" hidden /></div>
  ${fotoUrl ? `<p class="aviso"><img src="${fotoUrl}" alt="Foto enviada para conferência" style="max-width:260px;border-radius:16px" /><br />
  Confira a foto e marque abaixo os itens que você reconhece. Nada é aplicado sem sua confirmação.</p>` : ""}
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  ${categorias.map((categoria) => {
    const itens = visiveis.filter((i) => i.categoria === categoria);
    if (!itens.length) return "";
    return `<h3 class="categoria">${categoria.replaceAll("-", " ")}</h3><div class="chips">${itens.map((i) =>
      chip("ingrediente", i.id, i.nome, selecionados.has(i.id))).join("")}</div>`;
  }).join("")}
  ${selecionados.size ? `<h3>Quantidade aproximada e validade</h3>${[...selecionados.values()].map((item) => `
    <p><strong>${esc(nomeIngrediente(item.ingredienteId))}</strong>
    <label>Quantidade aproximada <input type="number" min="0" step="any" data-quantidade="${item.ingredienteId}" value="${item.quantidadeAproximada ?? ""}" /></label>
    <label><input type="checkbox" data-vencer="${item.ingredienteId}" ${item.usarPrimeiro ? "checked" : ""} /> Usar primeiro, vai vencer</label></p>`).join("")}` : ""}
  </section><div class="barra-acao"><button class="botao laranja" data-acao="avancar" ${selecionados.size ? "" : "disabled"}>Continuar com ${selecionados.size} ${selecionados.size === 1 ? "item" : "itens"}</button></div>`;
}

function etapaAgora(): string {
  const refeicoes: [Meal, string][] = [["cafe-da-manha", "☕ Café da manhã"], ["almoco", "🍽 Almoço"], ["lanche", "🥪 Lanche"], ["janta", "🌙 Janta"], ["doce", "🍮 Doce"]];
  const culinarias = [...new Set(RECEITAS.map((r) => r.culinaria))].sort();
  const ufs = [...new Set(RECEITAS.map((r) => r.uf).filter(Boolean))].sort();
  return `${indicadorEtapas()}<section class="cartao"><h2>O que quer agora?</h2>
  <h3>Refeição</h3><div class="chips">${refeicoes.map(([id, rotulo]) => chip("refeicao", id, rotulo, filtros.refeicao === id)).join("")}</div>
  <h3>Pressa e praticidade</h3><div class="chips">
  ${chip("tempo", "15", "⏱ Só 15 minutos", filtros.minutosMaximos === 15)}
  ${chip("tempo", "30", "⏱ Até 30 minutos", filtros.minutosMaximos === 30)}
  ${chip("panela", "1", "🍳 Uma panela só", Boolean(filtros.umaPanelaSo))}
  ${chip("surpresa", "1", "🔀 Não sei o que quero", false)}</div>
  <label>Culinária <select id="culinaria"><option value="">Todas</option>${culinarias.map((c) =>
    `<option ${filtros.culinaria === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
  <label>Estado brasileiro <select id="uf"><option value="">Todos</option>${ufs.map((uf) =>
    `<option ${filtros.uf === uf ? "selected" : ""}>${uf}</option>`).join("")}</select></label>
  </section><div class="barra-acao"><button class="botao claro" data-acao="voltar">Voltar</button>
  <button class="botao laranja" data-acao="avancar">Continuar</button></div>`;
}

function etapaDieta(): string {
  const dietas: [Diet, string][] = [["vegetariano", "🥦 Vegetariano"], ["vegano", "🌱 Vegano"], ["pescetariano", "🐟 Pescetariano"]];
  const restricoes: [Restriction, string][] = [["sem-gluten", "🌾 Sem glúten"], ["sem-leite", "🥛 Sem leite"], ["sem-lactose", "🧀 Sem lactose"], ["sem-ovo", "🥚 Sem ovo"], ["sem-acucar", "🍬 Sem açúcar"]];
  const fitness: [FitnessGoal, string][] = [["emagrecer", "🔥 Emagrecer"], ["ganhar-massa", "💪 Ganhar massa"], ["comer-melhor", "🥗 Comer melhor"]];
  return `${indicadorEtapas()}<section class="cartao"><h2>Dieta, restrições e fitness</h2>
  <p>Tudo opcional e combinável. Ícone sempre com texto, pra ninguém precisar adivinhar.</p>
  <h3>Dieta</h3><div class="chips">${dietas.map(([id, r]) => chip("dieta", id, r, filtros.dieta === id)).join("")}</div>
  <h3>Restrições</h3><div class="chips">${restricoes.map(([id, r]) => chip("restricao", id, r, filtros.restricoes.includes(id))).join("")}</div>
  <h3>Fitness</h3><div class="chips">${fitness.map(([id, r]) => chip("fitness", id, r, filtros.fitness === id)).join("")}</div>
  <label>Meta de proteína por refeição, em gramas (opcional)
  <input id="meta-proteina" type="number" min="0" value="${filtros.metaProteinaGramas ?? ""}" /></label>
  <p>Calorias e proteína são <strong>estimativas por porção</strong>, calculadas pelo ingrediente principal e pelo tipo de preparo. Não são prescrição de dieta.</p>
  </section><div class="barra-acao"><button class="botao claro" data-acao="voltar">Voltar</button>
  <button class="botao laranja" data-acao="avancar">Ver o que dá pra fazer</button></div>`;
}

function cartaoReceita(resultado: ReturnType<typeof combinarReceitas>[number]): string {
  const r = resultado.receita;
  const selo = resultado.camada === "agora" ? "Dá pra fazer agora" : resultado.camada === "quase-la" ? "Quase lá" : "Vale comprar um item";
  return `<article class="receita"><span class="selo ${resultado.camada === "quase-la" ? "quase" : resultado.camada === "vale-comprar" ? "comprar" : ""}">${selo}</span>
  <h3>${esc(r.titulo)}</h3><p class="meta">${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""} · ${r.minutos} min · ${r.porcoes} porções${r.versaoAdaptada ? " · versão adaptada" : ""}</p>
  <p>${esc(resultado.explicacao)}</p><p class="meta">Estimativa: ${r.caloriasEstimadas} kcal · ${r.proteinaEstimadaGramas} g de proteína por porção</p>
  <button class="botao laranja" data-acao="receita" data-valor="${r.id}">Ver receita</button>
  <button class="botao claro" data-acao="favorita" data-valor="${r.id}">${favoritas.has(r.id) ? "♥ Favoritada" : "♡ Favoritar"}</button></article>`;
}

function etapaResultados(): string {
  const resultados = combinarReceitas(RECEITAS, [...selecionados.values()], filtros);
  const camadas = [["agora", "Dá pra fazer agora"], ["quase-la", "Quase lá"], ["vale-comprar", "Vale comprar um item"]] as const;
  return `${indicadorEtapas()}<section><h2>Olha o que dá pra montar</h2>
  ${resultados.length ? camadas.map(([camada, titulo]) => {
    const itens = resultados.filter((r) => r.camada === camada);
    return itens.length ? `<h3>${titulo} (${itens.length})</h3><div class="grade">${itens.slice(0, 18).map(cartaoReceita).join("")}</div>` : "";
  }).join("") : `<div class="cartao"><h3>Com esses itens, ainda não fechou uma receita.</h3>
  <p>Volte e marque mais um item, relaxe um filtro ou escolha uma base como ovo, arroz, macarrão ou cuscuz.</p></div>`}
  </section><div class="barra-acao"><button class="botao claro" data-acao="voltar">Voltar</button>
  <button class="botao laranja" data-acao="reiniciar">Nova busca</button></div>`;
}

function detalheReceita(r: Recipe): string {
  const passo = r.passos[Math.min(passoAtual, r.passos.length - 1)]!;
  return `<section class="cartao"><button class="botao claro" data-acao="fechar-receita">← Voltar às receitas</button>
  <h2>${esc(r.titulo)}</h2><p class="meta">${esc(r.culinaria)}${r.uf ? ` · ${r.uf}` : ""} · ${r.minutos} min · ${r.porcoes} porções</p>
  ${r.observacao ? `<p class="aviso">${esc(r.observacao)}</p>` : ""}
  <h3>Ingredientes</h3><ul>${r.ingredientes.map((i) => `<li>${selecionados.has(i.ingredienteId) ? "✓" : "○"} ${esc(nomeIngrediente(i.ingredienteId))} — ${i.quantidade} ${esc(i.unidade)}${i.essencial ? "" : " (opcional)"}
  ${selecionados.has(i.ingredienteId) ? "" : `<button class="botao claro" data-acao="comprar" data-valor="${esc(nomeIngrediente(i.ingredienteId))}">Pôr na lista</button>`}</li>`).join("")}</ul>
  <h3>Temperos</h3><ul>${r.temperos.map((t) => `<li><strong>${esc(t.nome)}</strong> — ${esc(t.quantidade)}, ${esc(t.momento)}${t.essencial ? " (essencial)" : " (opcional)"}. Substituição: ${esc(t.substituicao)}.</li>`).join("")}</ul>
  <h3>Modo de cozinhar</h3><p class="passo"><strong>Passo ${passoAtual + 1} de ${r.passos.length}.</strong> ${esc(passo)}</p>
  <div class="chips"><button class="botao claro" data-acao="passo" data-valor="-1">Anterior</button>
  <button class="botao" data-acao="passo" data-valor="1">Próximo passo</button>
  <button class="botao claro" data-acao="maos-livres">🎙 Mãos livres</button>
  <button class="botao claro" data-acao="timer" data-valor="5">Timer 5 min</button>
  <button class="botao claro" data-acao="timer" data-valor="10">Timer 10 min</button></div>
  ${mensagem ? `<p class="aviso" role="status">${esc(mensagem)}</p>` : ""}
  <p class="meta">Estimativas por porção: ${r.caloriasEstimadas} kcal e ${r.proteinaEstimadaGramas} g de proteína. Confira validade e ponto seguro dos alimentos.</p>
  </section>`;
}

function telaFavoritas(): string {
  const itens = RECEITAS.filter((r) => favoritas.has(r.id));
  return `<section class="cartao"><h2>Favoritas</h2>${itens.length ? `<div class="grade">${itens.map((r) =>
    `<article class="receita"><h3>${esc(r.titulo)}</h3><p class="meta">${r.minutos} min · ${esc(r.culinaria)}</p>
    <button class="botao laranja" data-acao="receita" data-valor="${r.id}">Abrir</button></article>`).join("")}</div>`
    : "<p>Nenhuma favorita ainda. Toque no coração de uma receita pra guardar aqui.</p>"}</section>`;
}

function telaLista(): string {
  const texto = listaCompras.map((item) => `• ${item}`).join("\n");
  return `<section class="cartao"><h2>Lista de compras</h2>
  ${listaCompras.length ? `<ul>${listaCompras.map((item, i) => `<li>${esc(item)} <button class="botao claro" data-acao="remover-lista" data-valor="${i}">Remover</button></li>`).join("")}</ul>
  <div class="chips"><a class="botao laranja" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Lista do Dá pra Fazer:\n${texto}`)}">Enviar no WhatsApp</a>
  <button class="botao claro" data-acao="copiar-lista">Copiar lista</button></div>` : "<p>Sua lista está vazia.</p>"}
  ${mensagem ? `<p class="aviso">${esc(mensagem)}</p>` : ""}</section>`;
}

function telaMais(): string {
  return `<section class="cartao"><h2>Mais</h2>
  <h3>Acessibilidade</h3><div class="chips">
  <button class="botao claro" data-acao="fonte-grande">Fonte grande</button>
  <button class="botao claro" data-acao="contraste">Alto contraste</button></div>
  <h3>Cardápio da semana</h3><p>Uma sugestão simples com receitas da base, sem cobrança nesta versão.</p>
  <button class="botao" data-acao="semana">Sugerir minha semana</button>
  ${semana.length ? `<ol>${semana.map((id) => `<li>${esc(RECEITAS.find((r) => r.id === id)?.titulo ?? id)}</li>`).join("")}</ol>` : ""}
  <h3>Teste com pessoas</h3><p>Tarefa: chegar em casa com 5 itens e achar uma receita. Registre tempo, onde travou e se cozinharia.</p>
  <label>Tempo em segundos <input id="val-tempo" type="number" min="0" /></label>
  <label>Onde travou <input id="val-travou" type="text" /></label>
  <label>Nota de 1 a 5 <input id="val-nota" type="number" min="1" max="5" /></label>
  <button class="botao" data-acao="validacao">Salvar sessão de teste</button>
  <p>${validacoes.length} sessão(ões) registrada(s) neste aparelho.</p>
  <h3>Privacidade</h3><p>Perfil e despensa salvos só com consentimento explícito. Nesta versão, favoritos, lista e testes ficam neste navegador; não há conta nem sincronização externa.</p>
  <button class="botao claro" data-acao="apagar-dados">Apagar dados salvos</button>
  <h3>Sobre e licenças</h3>
  <p><strong>© 2026 Larissa Carvalho. Dá pra Fazer.</strong></p>
  <p>Todos os direitos autorais do projeto pertencem a Larissa Carvalho. O código é licenciado sob a licença MIT.
  Os textos, receitas e a documentação originais são licenciados sob Creative Commons Atribuição 4.0 Internacional (CC BY 4.0),
  com crédito a Larissa Carvalho. Materiais de terceiros, quando existirem, permanecem sob as licenças dos respectivos titulares
  e são separados no aviso de terceiros do repositório.</p>
  ${mensagem ? `<p class="aviso">${esc(mensagem)}</p>` : ""}</section>`;
}

function renderizar(): void {
  let conteudo = "";
  if (receitaAberta) conteudo = detalheReceita(receitaAberta);
  else if (aba === "favoritas") conteudo = telaFavoritas();
  else if (aba === "lista") conteudo = telaLista();
  else if (aba === "mais") conteudo = telaMais();
  else conteudo = etapa === 1 ? etapaIngredientes() : etapa === 2 ? etapaAgora() : etapa === 3 ? etapaDieta() : etapaResultados();
  app.innerHTML = `${cabecalho()}<main>${conteudo}</main>${rodape()}`;
  const campoBusca = document.querySelector<HTMLInputElement>("#busca");
  campoBusca?.addEventListener("input", () => { busca = campoBusca.value; renderizar(); document.querySelector<HTMLInputElement>("#busca")?.focus(); });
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
  if (acao === "avancar") etapa = Math.min(4, etapa + 1);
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
  if (acao === "receita") { receitaAberta = RECEITAS.find((r) => r.id === valor); passoAtual = 0; }
  if (acao === "fechar-receita") receitaAberta = undefined;
  if (acao === "favorita") { favoritas.has(valor) ? favoritas.delete(valor) : favoritas.add(valor); salvar("dpf-favoritas", [...favoritas]); }
  if (acao === "comprar" && !listaCompras.includes(valor)) { listaCompras.push(valor); salvar("dpf-lista", listaCompras); mensagem = `${valor} entrou na lista.`; }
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
