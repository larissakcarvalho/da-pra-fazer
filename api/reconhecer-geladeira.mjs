/**
 * Reconhecimento de foto da geladeira (função serverless da Vercel).
 *
 * Por que .mjs autossuficiente, sem nenhum import: o tsconfig do projeto
 * só inclui src/ e tests/, então um arquivo TypeScript aqui não seria
 * conferido pelo `npm run typecheck` nem pelo build, e importar de
 * ../src/... dependeria de como a Vercel transpila arquivos fora de api/.
 * Em .mjs puro, a função roda do jeito que está no repositório, sem etapa
 * de compilação. O preço é o catálogo de ingredientes embutido abaixo;
 * um teste (tests/geladeira.test.ts) compara esta lista com
 * src/data/ingredients.ts e falha se as duas divergirem.
 *
 * Privacidade: a foto reduzida chega, é repassada ao modelo de visão do
 * Google e descartada. Nada é gravado em disco, banco ou log — este
 * arquivo não tem nenhum console.log.
 *
 * Variáveis de ambiente (só no servidor, nunca no cliente):
 * - GEMINI_API_KEY (obrigatória): chave da API do Gemini. Sem ela, a rota
 *   responde 503 "indisponivel" e a interface cai na conferência manual.
 * - GEMINI_MODEL (opcional): troca o modelo sem mudar código.
 */

/** Modelo de visão padrão: a linha Flash-Lite, a mais barata com visão. */
export const MODELO_PADRAO = "gemini-3.5-flash-lite";

/** Tamanho máximo da foto decodificada: 1,5 MiB. */
export const TAMANHO_MAXIMO_FOTO_BYTES = Math.floor(1.5 * 1024 * 1024);

/** Teto diário somando todos os IPs, por instância (freio de custo). */
export const LIMITE_GLOBAL_DIARIO = 200;
/** Reconhecimentos por dia e por IP. */
export const LIMITE_DIARIO_POR_IP = 10;

/** Tipos de imagem aceitos. O cliente sempre manda JPEG reduzido. */
const TIPOS_ACEITOS = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Catálogo de ingredientes (id e nome) embutido, espelho de
 * src/data/ingredients.ts. Se um ingrediente entrar ou sair do catálogo,
 * atualize aqui também: o teste de paridade aponta a divergência.
 */
export const CATALOGO_GELADEIRA = [
  { id: "frango", nome: "Frango" },
  { id: "carne-moida", nome: "Carne moída" },
  { id: "carne", nome: "Carne (qualquer corte)" },
  { id: "carne-de-sol", nome: "Carne de sol / charque" },
  { id: "linguica", nome: "Linguiça / calabresa" },
  { id: "presunto", nome: "Presunto" },
  { id: "bacon", nome: "Bacon" },
  { id: "peixe", nome: "Peixe (qualquer tipo)" },
  { id: "sardinha", nome: "Sardinha (lata)" },
  { id: "atum", nome: "Atum (lata)" },
  { id: "camarao", nome: "Camarão" },
  { id: "sururu", nome: "Sururu" },
  { id: "bacalhau", nome: "Bacalhau (dessalgado)" },
  { id: "tambaqui", nome: "Tambaqui" },
  { id: "pacu", nome: "Pacu" },
  { id: "ovo", nome: "Ovo" },
  { id: "leite", nome: "Leite" },
  { id: "queijo-mussarela", nome: "Queijo mussarela" },
  { id: "queijo-coalho", nome: "Queijo coalho" },
  { id: "queijo-parmesao", nome: "Queijo parmesão" },
  { id: "requeijao", nome: "Requeijão" },
  { id: "creme-de-leite", nome: "Creme de leite" },
  { id: "manteiga", nome: "Manteiga" },
  { id: "margarina", nome: "Margarina" },
  { id: "iogurte", nome: "Iogurte natural" },
  { id: "leite-condensado", nome: "Leite condensado" },
  { id: "contrafile", nome: "Contrafilé" },
  { id: "alcatra", nome: "Alcatra" },
  { id: "patinho", nome: "Patinho" },
  { id: "acem", nome: "Acém" },
  { id: "musculo", nome: "Músculo" },
  { id: "costela-bovina", nome: "Costela bovina" },
  { id: "fraldinha", nome: "Fraldinha" },
  { id: "picanha", nome: "Picanha" },
  { id: "file-mignon", nome: "Filé mignon" },
  { id: "figado", nome: "Fígado" },
  { id: "coracao", nome: "Coração (frango ou boi)" },
  { id: "frango-inteiro", nome: "Frango inteiro" },
  { id: "peito-frango", nome: "Peito de frango" },
  { id: "coxa-frango", nome: "Coxa de frango" },
  { id: "sobrecoxa", nome: "Sobrecoxa de frango" },
  { id: "asa-frango", nome: "Asa de frango" },
  { id: "frango-desfiado", nome: "Frango desfiado" },
  { id: "peru", nome: "Peru" },
  { id: "pato", nome: "Pato" },
  { id: "lombo-suino", nome: "Lombo suíno" },
  { id: "pernil", nome: "Pernil suíno" },
  { id: "costelinha-suina", nome: "Costelinha suína" },
  { id: "bisteca-suina", nome: "Bisteca suína" },
  { id: "paio", nome: "Paio" },
  { id: "cordeiro", nome: "Cordeiro / carneiro" },
  { id: "bode", nome: "Bode / cabrito" },
  { id: "tilapia", nome: "Tilápia" },
  { id: "salmao", nome: "Salmão" },
  { id: "pirarucu", nome: "Pirarucu" },
  { id: "pescada", nome: "Pescada" },
  { id: "lula", nome: "Lula" },
  { id: "polvo", nome: "Polvo" },
  { id: "marisco", nome: "Marisco" },
  { id: "caranguejo", nome: "Caranguejo / siri" },
  { id: "queijo-minas", nome: "Queijo minas" },
  { id: "queijo-prato", nome: "Queijo prato" },
  { id: "ricota", nome: "Ricota" },
  { id: "peito-peru-fatiado", nome: "Peito de peru fatiado" },
  { id: "mortadela", nome: "Mortadela" },
  { id: "salsicha", nome: "Salsicha" },
  { id: "tofu", nome: "Tofu" },
  { id: "leite-sem-lactose", nome: "Leite sem lactose" },
  { id: "tomate", nome: "Tomate" },
  { id: "cebola", nome: "Cebola" },
  { id: "alho", nome: "Alho" },
  { id: "batata", nome: "Batata" },
  { id: "batata-doce", nome: "Batata-doce" },
  { id: "cenoura", nome: "Cenoura" },
  { id: "abobora", nome: "Abóbora" },
  { id: "mandioca", nome: "Mandioca / macaxeira" },
  { id: "quiabo", nome: "Quiabo" },
  { id: "pimentao", nome: "Pimentão" },
  { id: "cheiro-verde", nome: "Cheiro-verde" },
  { id: "limao", nome: "Limão" },
  { id: "banana", nome: "Banana" },
  { id: "banana-da-terra", nome: "Banana-da-terra" },
  { id: "maca", nome: "Maçã" },
  { id: "abacate", nome: "Abacate" },
  { id: "alface", nome: "Alface" },
  { id: "pepino", nome: "Pepino" },
  { id: "couve", nome: "Couve" },
  { id: "espinafre", nome: "Espinafre" },
  { id: "cogumelo", nome: "Cogumelo" },
  { id: "milho", nome: "Milho" },
  { id: "ervilha", nome: "Ervilha" },
  { id: "jambu", nome: "Jambu" },
  { id: "pequi", nome: "Pequi" },
  { id: "cuxa", nome: "Vinagreira (cuxá)" },
  { id: "abobrinha", nome: "Abobrinha" },
  { id: "berinjela", nome: "Berinjela" },
  { id: "chuchu", nome: "Chuchu" },
  { id: "beterraba", nome: "Beterraba" },
  { id: "vagem", nome: "Vagem" },
  { id: "brocolis", nome: "Brócolis" },
  { id: "couve-flor", nome: "Couve-flor" },
  { id: "repolho", nome: "Repolho" },
  { id: "rucula", nome: "Rúcula" },
  { id: "alho-poro", nome: "Alho-poró" },
  { id: "gengibre", nome: "Gengibre" },
  { id: "pimenta-dedo-de-moca", nome: "Pimenta dedo-de-moça" },
  { id: "cebolinha", nome: "Cebolinha" },
  { id: "laranja", nome: "Laranja" },
  { id: "mexerica", nome: "Mexerica / tangerina" },
  { id: "maracuja", nome: "Maracujá" },
  { id: "manga", nome: "Manga" },
  { id: "abacaxi", nome: "Abacaxi" },
  { id: "mamao", nome: "Mamão" },
  { id: "morango", nome: "Morango" },
  { id: "uva", nome: "Uva" },
  { id: "pera", nome: "Pera" },
  { id: "melancia", nome: "Melancia" },
  { id: "mandioquinha", nome: "Mandioquinha / batata-baroa" },
  { id: "inhame", nome: "Inhame" },
  { id: "cara", nome: "Cará" },
  { id: "maxixe", nome: "Maxixe" },
  { id: "arroz", nome: "Arroz" },
  { id: "arroz-cozido", nome: "Arroz cozido (sobra)" },
  { id: "macarrao", nome: "Macarrão" },
  { id: "cuscuz", nome: "Cuscuz (flocão de milho)" },
  { id: "farinha-trigo", nome: "Farinha de trigo" },
  { id: "farinha-mandioca", nome: "Farinha de mandioca" },
  { id: "farofa-pronta", nome: "Farofa pronta" },
  { id: "tapioca", nome: "Goma de tapioca" },
  { id: "feijao", nome: "Feijão" },
  { id: "feijao-fradinho", nome: "Feijão fradinho" },
  { id: "lentilha", nome: "Lentilha" },
  { id: "grao-de-bico", nome: "Grão-de-bico" },
  { id: "aveia", nome: "Aveia" },
  { id: "pao", nome: "Pão" },
  { id: "acucar", nome: "Açúcar" },
  { id: "mel", nome: "Mel" },
  { id: "cafe", nome: "Café" },
  { id: "molho-tomate", nome: "Molho de tomate" },
  { id: "azeite-oleo", nome: "Azeite ou óleo" },
  { id: "leite-coco", nome: "Leite de coco" },
  { id: "tucupi", nome: "Tucupi" },
  { id: "dende", nome: "Azeite de dendê" },
  { id: "shoyu", nome: "Shoyu" },
  { id: "amendoim", nome: "Amendoim" },
  { id: "castanha", nome: "Castanha" },
  { id: "chocolate", nome: "Chocolate" },
  { id: "cacau", nome: "Cacau em pó" },
  { id: "fermento", nome: "Fermento" },
  { id: "arroz-integral", nome: "Arroz integral" },
  { id: "quinoa", nome: "Quinoa" },
  { id: "feijao-preto", nome: "Feijão preto" },
  { id: "feijao-carioca", nome: "Feijão carioca" },
  { id: "milho-pipoca", nome: "Milho de pipoca" },
  { id: "fuba", nome: "Fubá" },
  { id: "polvilho", nome: "Polvilho (doce ou azedo)" },
  { id: "amido-milho", nome: "Amido de milho" },
  { id: "farinha-rosca", nome: "Farinha de rosca" },
  { id: "macarrao-instantaneo", nome: "Macarrão instantâneo" },
  { id: "milho-lata", nome: "Milho em lata" },
  { id: "palmito", nome: "Palmito" },
  { id: "azeitona", nome: "Azeitona" },
  { id: "extrato-tomate", nome: "Extrato de tomate" },
  { id: "ketchup", nome: "Ketchup" },
  { id: "mostarda", nome: "Mostarda" },
  { id: "molho-pimenta", nome: "Molho de pimenta" },
  { id: "leite-po", nome: "Leite em pó" },
  { id: "achocolatado", nome: "Achocolatado em pó" },
  { id: "granola", nome: "Granola" },
  { id: "pasta-amendoim", nome: "Pasta de amendoim" },
  { id: "geleia", nome: "Geleia de fruta" },
  { id: "coco-ralado", nome: "Coco ralado" },
  { id: "sal", nome: "Sal" },
  { id: "pimenta-reino", nome: "Pimenta-do-reino" },
  { id: "paprica-defumada", nome: "Páprica defumada" },
  { id: "colorau", nome: "Colorau" },
  { id: "cominho", nome: "Cominho" },
  { id: "oregano", nome: "Orégano" },
  { id: "manjericao", nome: "Manjericão" },
  { id: "pimenta-calabresa", nome: "Pimenta calabresa" },
  { id: "curcuma", nome: "Cúrcuma" },
  { id: "curry", nome: "Curry" },
  { id: "canela", nome: "Canela" },
  { id: "louro", nome: "Louro" },
  { id: "tempero-edu-guedes", nome: "Tempero Edu Guedes" },
  { id: "tempero-ana-maria", nome: "Tempero Ana Maria" },
  { id: "vinagre", nome: "Vinagre" },
  { id: "alecrim", nome: "Alecrim" },
  { id: "tomilho", nome: "Tomilho" },
  { id: "alho-po", nome: "Alho em pó" },
  { id: "cebola-po", nome: "Cebola em pó" },
  { id: "paprica-doce", nome: "Páprica doce" },
  { id: "paprica-picante", nome: "Páprica picante" },
  { id: "pimenta-siria", nome: "Pimenta síria" },
  { id: "noz-moscada", nome: "Noz-moscada" },
  { id: "cravo", nome: "Cravo-da-índia" },
  { id: "chimichurri", nome: "Chimichurri" },
  { id: "lemon-pepper", nome: "Lemon pepper" },
  { id: "tempero-baiano", nome: "Tempero baiano" },
  { id: "caldo-galinha", nome: "Caldo de galinha (tablete/pó)" },
  { id: "caldo-carne", nome: "Caldo de carne (tablete/pó)" },
  { id: "baunilha", nome: "Essência de baunilha" },
];

const NOME_POR_ID = new Map(CATALOGO_GELADEIRA.map((item) => [item.id, item.nome]));

/** Tempo máximo de espera pela resposta do modelo. */
const TEMPO_MAXIMO_MODELO_MS = 20_000;

/** Teto do corpo JSON lido da requisição (base64 infla ~33% sobre 1,5 MiB). */
const TAMANHO_MAXIMO_CORPO_BYTES = 2_300_000;

/** Instrução enviada ao modelo junto com a foto. */
function montarInstrucao() {
  const lista = CATALOGO_GELADEIRA.map((item) => `${item.id} = ${item.nome}`).join("\n");
  return [
    "Você olha a foto de uma geladeira, despensa ou bancada de cozinha brasileira",
    "e lista apenas os ingredientes que dá para ver de verdade na foto.",
    "",
    "Regras:",
    "- Use somente os ids da lista abaixo, exatamente como escritos.",
    "- Não chute o que pode estar escondido atrás de potes ou dentro de embalagens fechadas sem rótulo legível.",
    "- Se um item visível não estiver na lista, ignore esse item.",
    "- Para cada item, informe a confiança de 0 a 1 de que ele está mesmo na foto.",
    "- Se não der para ver nenhum item da lista, devolva a lista vazia.",
    "",
    "Ids permitidos (id = nome):",
    lista,
  ].join("\n");
}

/**
 * Monta o corpo da chamada ao modelo. A chave vai no cabeçalho
 * x-goog-api-key, nunca na URL nem no corpo.
 */
export function montarPedidoModelo(fotoBase64, mimeType) {
  return {
    contents: [
      {
        role: "user",
        parts: [
          { text: montarInstrucao() },
          { inlineData: { mimeType, data: fotoBase64 } },
        ],
      },
    ],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          itens: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING" },
                confianca: { type: "NUMBER" },
              },
              required: ["id", "confianca"],
            },
          },
        },
        required: ["itens"],
      },
    },
  };
}

/**
 * Extrai os itens brutos da resposta do modelo. Qualquer formato
 * inesperado devolve null, para o chamador responder "indisponível"
 * em vez de mostrar sugestão inventada.
 */
export function extrairItensDaRespostaModelo(respostaModelo) {
  const partes = respostaModelo?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(partes)) return null;
  const texto = partes
    .map((parte) => (typeof parte?.text === "string" ? parte.text : ""))
    .join("");
  if (!texto) return null;
  try {
    const dados = JSON.parse(texto);
    return Array.isArray(dados?.itens) ? dados.itens : null;
  } catch {
    return null;
  }
}

/**
 * Filtra os itens do modelo contra o catálogo embutido: id fora da lista
 * cai fora, o nome vem do catálogo, duplicados ficam com a maior
 * confiança e a ordem é da maior para a menor confiança.
 */
export function filtrarItensDoModelo(brutos) {
  if (!Array.isArray(brutos)) return [];
  const melhorPorId = new Map();
  for (const bruto of brutos) {
    if (typeof bruto !== "object" || bruto === null) continue;
    const nome = NOME_POR_ID.get(bruto.id);
    if (nome === undefined) continue;
    const numero = typeof bruto.confianca === "number" ? bruto.confianca : 0;
    // O modelo é instruído a usar 0 a 1, mas pode responder em porcentagem.
    const fracao = numero > 1 ? numero / 100 : numero;
    const confianca = Math.min(1, Math.max(0, Number.isFinite(fracao) ? fracao : 0));
    const anterior = melhorPorId.get(bruto.id);
    if (!anterior || confianca > anterior.confianca) {
      melhorPorId.set(bruto.id, { id: bruto.id, nome, confianca });
    }
  }
  return [...melhorPorId.values()].sort(
    (a, b) => b.confianca - a.confianca || a.nome.localeCompare(b.nome, "pt-BR"),
  );
}

/**
 * Valida o corpo recebido do cliente. Devolve { ok, fotoBase64, mimeType }
 * ou { ok: false, status, erro, mensagem } pronto para responder.
 */
export function validarPedido(corpo) {
  const invalida = (mensagem) => ({
    ok: false,
    status: 400,
    erro: "foto-invalida",
    mensagem,
  });
  if (typeof corpo !== "object" || corpo === null) {
    return invalida("Não deu para ler essa foto. Tenta outra ou marca os itens na mão.");
  }
  const { fotoBase64, mimeType = "image/jpeg" } = corpo;
  if (!TIPOS_ACEITOS.has(mimeType)) {
    return invalida("Esse formato de imagem não é aceito. Tenta uma foto comum da câmera.");
  }
  if (typeof fotoBase64 !== "string" || fotoBase64.length === 0) {
    return invalida("Nenhuma foto foi enviada. Tenta de novo ou marca os itens na mão.");
  }
  if (fotoBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(fotoBase64)) {
    return invalida("A foto chegou num formato que não deu para ler. Tenta outra foto.");
  }
  const preenchimento = fotoBase64.endsWith("==") ? 2 : fotoBase64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((fotoBase64.length * 3) / 4) - preenchimento;
  if (bytes > TAMANHO_MAXIMO_FOTO_BYTES) {
    return {
      ok: false,
      status: 413,
      erro: "foto-grande",
      mensagem:
        "A foto ficou grande demais. Tenta uma foto mais de perto ou marca os itens na mão.",
    };
  }
  return { ok: true, fotoBase64, mimeType, bytes };
}

/** Dia atual no fuso de São Paulo, no formato AAAA-MM-DD. */
function diaAtual(agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(agora);
}

/** Segundos até a meia-noite de São Paulo, para o cabeçalho Retry-After. */
function segundosAteMeiaNoite(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(agora);
  const valor = (tipo) => Number(partes.find((parte) => parte.type === tipo)?.value ?? 0);
  const decorridos = valor("hour") * 3600 + valor("minute") * 60 + valor("second");
  return Math.max(1, 86_400 - decorridos);
}

/**
 * Limitador diário por IP guardado na memória da instância.
 *
 * Limite honesto desta abordagem: cada instância da função tem a própria
 * memória, então reinício ou várias instâncias ao mesmo tempo zeram ou
 * multiplicam a contagem, e pessoas atrás do mesmo IP (rede da casa,
 * operadora) dividem o limite. Serve como freio de custo e abuso casual,
 * não como garantia. Se um dia precisar de limite firme, o caminho é um
 * contador compartilhado (ex.: Vercel KV / Upstash) — ver docs/geladeira.md.
 */
export function criarLimitadorDiario(
  limite = LIMITE_DIARIO_POR_IP,
  limiteGlobal = LIMITE_GLOBAL_DIARIO,
) {
  const contagemPorIp = new Map();
  // Teto do dia inteiro nesta instância, somando todos os IPs: é o
  // freio de custo quando muita gente (ou um ataque distribuído)
  // chama ao mesmo tempo. Continua sendo por instância — teto
  // global de verdade pede contador compartilhado (KV/Upstash) ou
  // alerta de orçamento no provedor; isto aqui só impede a conta
  // de disparar sem nenhum teto enquanto isso não existe.
  let globalDoDia = { dia: "", usados: 0 };
  return {
    /**
     * Registra uma tentativa do IP e diz se ela pode seguir.
     * Devolve { permitido, restantes, limite }.
     */
    registrar(ip, agora = new Date()) {
      const dia = diaAtual(agora);
      // Limpeza preguiçosa: descarta dias antigos para o mapa não crescer.
      if (contagemPorIp.size > 10_000) {
        for (const [chave, registro] of contagemPorIp) {
          if (registro.dia !== dia) contagemPorIp.delete(chave);
        }
      }
      if (globalDoDia.dia !== dia) globalDoDia = { dia, usados: 0 };
      if (globalDoDia.usados >= limiteGlobal) {
        return { permitido: false, restantes: 0, limite, motivo: "global" };
      }
      const registro = contagemPorIp.get(ip);
      const usados = registro?.dia === dia ? registro.usados : 0;
      if (usados >= limite) {
        return { permitido: false, restantes: 0, limite };
      }
      contagemPorIp.set(ip, { dia, usados: usados + 1 });
      globalDoDia.usados += 1;
      return { permitido: true, restantes: limite - usados - 1, limite };
    },
  };
}

/** Limitador compartilhado pelas requisições desta instância. */
const limiteGlobalDaEnv = Number.parseInt(process.env.GELADEIRA_LIMITE_GLOBAL_DIA ?? "", 10);
const limitadorDaInstancia = criarLimitadorDiario(
  LIMITE_DIARIO_POR_IP,
  Number.isFinite(limiteGlobalDaEnv) && limiteGlobalDaEnv > 0
    ? limiteGlobalDaEnv
    : LIMITE_GLOBAL_DIARIO,
);

function respostaErro(status, erro, mensagem, cabecalhos = {}) {
  return {
    status,
    cabecalhos,
    corpo: { erro, mensagem, conferirManualmente: true },
  };
}

/**
 * Núcleo do reconhecimento, com dependências injetáveis para teste.
 * Não conhece req/res da Vercel nem lê variáveis de ambiente: recebe a
 * chave e o modelo prontos de quem chama.
 */
export async function processarReconhecimento({
  metodo,
  ip,
  corpo,
  chaveApi,
  modelo = MODELO_PADRAO,
  buscar = fetch,
  limitador = limitadorDaInstancia,
  agora = new Date(),
}) {
  if (metodo !== "POST") {
    return respostaErro(405, "metodo-nao-aceito", "Use POST para enviar a foto.", {
      Allow: "POST",
    });
  }

  const validacao = validarPedido(corpo);
  if (!validacao.ok) {
    return respostaErro(validacao.status, validacao.erro, validacao.mensagem);
  }

  // Sem chave, nem tenta: a interface cai na conferência manual e o
  // limite diário da pessoa não é consumido à toa.
  if (!chaveApi) {
    return respostaErro(
      503,
      "indisponivel",
      "O reconhecimento por foto está indisponível agora. Confere e marca os itens na mão.",
    );
  }

  const limite = limitador.registrar(ip || "desconhecido", agora);
  const cabecalhosLimite = {
    "X-Limite-Diario": String(limite.limite),
    "X-Restantes-Hoje": String(limite.restantes),
  };
  if (!limite.permitido) {
    return respostaErro(
      429,
      "limite-diario",
      `Você já usou os ${limite.limite} reconhecimentos de foto de hoje. Marca os itens na mão por enquanto.`,
      { ...cabecalhosLimite, "Retry-After": String(segundosAteMeiaNoite(agora)) },
    );
  }

  let respostaModelo;
  try {
    const controlador = new AbortController();
    const relogio = setTimeout(() => controlador.abort(), TEMPO_MAXIMO_MODELO_MS);
    try {
      respostaModelo = await buscar(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": chaveApi,
          },
          body: JSON.stringify(
            montarPedidoModelo(validacao.fotoBase64, validacao.mimeType),
          ),
          signal: controlador.signal,
        },
      );
    } finally {
      clearTimeout(relogio);
    }
  } catch {
    // Rede ou tempo esgotado. Nada do erro (nem a foto) vai para log.
    return respostaErro(
      502,
      "indisponivel",
      "Não deu para reconhecer a foto agora. Confere e marca os itens na mão.",
      cabecalhosLimite,
    );
  }

  if (!respostaModelo.ok) {
    // O corpo do erro do provedor não é repassado: pode conter detalhe
    // interno e não ajuda a pessoa. A saída é a conferência manual.
    return respostaErro(
      502,
      "indisponivel",
      "Não deu para reconhecer a foto agora. Confere e marca os itens na mão.",
      cabecalhosLimite,
    );
  }

  let dadosModelo;
  try {
    dadosModelo = await respostaModelo.json();
  } catch {
    dadosModelo = null;
  }
  const itensBrutos = extrairItensDaRespostaModelo(dadosModelo);
  if (itensBrutos === null) {
    return respostaErro(
      502,
      "indisponivel",
      "Não deu para reconhecer a foto agora. Confere e marca os itens na mão.",
      cabecalhosLimite,
    );
  }

  return {
    status: 200,
    cabecalhos: cabecalhosLimite,
    corpo: {
      itens: filtrarItensDoModelo(itensBrutos),
      restantesHoje: limite.restantes,
      limiteDiario: limite.limite,
    },
  };
}

/** Lê o corpo JSON da requisição com teto de tamanho, sem guardar a foto. */
async function lerCorpoJson(req) {
  // A Vercel já entrega o JSON interpretado em req.body quando o
  // Content-Type é application/json; o caminho do fluxo é o reserva.
  if (typeof req.body === "object" && req.body !== null) return req.body;
  if (typeof req.body === "string" && req.body.length > 0) {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  const pedacos = [];
  let total = 0;
  for await (const pedaco of req) {
    total += pedaco.length;
    if (total > TAMANHO_MAXIMO_CORPO_BYTES) return null;
    pedacos.push(pedaco);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    return null;
  }
}

/** IP de quem chamou, atrás do proxy da Vercel. */
function ipDaRequisicao(req) {
  const encaminhado = req.headers?.["x-forwarded-for"];
  if (typeof encaminhado === "string" && encaminhado.length > 0) {
    return encaminhado.split(",")[0].trim();
  }
  return req.socket?.remoteAddress ?? "desconhecido";
}

/** Dá mais tempo para o modelo responder do que o padrão da plataforma. */
export const config = { maxDuration: 30 };

/** Entrada da função serverless: só traduz req/res para o núcleo. */
export default async function handler(req, res) {
  const resultado = await processarReconhecimento({
    metodo: req.method,
    ip: ipDaRequisicao(req),
    corpo: req.method === "POST" ? await lerCorpoJson(req) : null,
    // A chave só existe no ambiente do servidor. Nunca coloque a chave
    // no código, no cliente ou em variável com prefixo público.
    chaveApi: process.env.GEMINI_API_KEY,
    modelo: process.env.GEMINI_MODEL || MODELO_PADRAO,
  });

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [nome, valor] of Object.entries(resultado.cabecalhos)) {
    res.setHeader(nome, valor);
  }
  res.status(resultado.status).json(resultado.corpo);
}
