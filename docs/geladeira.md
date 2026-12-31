# Reconhecimento de foto da geladeira

A pessoa fotografa a geladeira (ou a despensa/bancada), o app sugere os
ingredientes que aparecem na foto e ela confirma item a item antes de
qualquer coisa ser marcada. Nada entra na seleção sem confirmação — a
mesma regra do resto do app.

## Peças

| Arquivo | Papel |
| --- | --- |
| `api/reconhecer-geladeira.mjs` | Função serverless da Vercel. Recebe a foto reduzida, chama o modelo de visão e devolve sugestões. |
| `src/lib/geladeira-cliente.ts` | Reduz a foto no aparelho (lado maior ~1024px, JPEG), envia e organiza a resposta/erros. |
| `src/lib/geladeira.ts` | Tipos e regras puras: validação, filtragem contra o catálogo, confirmação item a item. |
| `tests/geladeira.test.ts` | Testes com modelo simulado (nenhuma rede, nenhuma chave real). |

A função do servidor é `.mjs` autossuficiente de propósito: o `tsconfig`
do projeto só inclui `src/` e `tests/`, então um TypeScript em `api/` não
seria conferido pelo typecheck/build, e importar de `../src/...`
dependeria de como a Vercel transpila arquivos fora de `api/`. Em `.mjs`
puro ela roda do jeito que está no repositório. O preço é o catálogo de
202 ingredientes embutido no arquivo (id e nome, espelho de
`src/data/ingredients.ts`); o teste de paridade em
`tests/geladeira.test.ts` falha se as duas listas divergirem, então ao
mexer no catálogo, atualize os dois lugares.

## Variáveis de ambiente

Configurar na Vercel em **Settings → Environment Variables** do projeto,
nos ambientes Production (e Preview, se quiser testar lá), e fazer um
novo deploy para valer:

| Nome | Obrigatória | Valor |
| --- | --- | --- |
| `GEMINI_API_KEY` | Sim | Chave da API do Gemini (Google AI Studio). Só existe no servidor. |
| `GEMINI_MODEL` | Não | Troca o modelo sem mudar código. Padrão: `gemini-3.5-flash-lite`. |

Sem `GEMINI_API_KEY`, a rota responde `503` com `erro: "indisponivel"` e
a interface cai na conferência manual — o app continua funcionando sem a
chave, só sem o reconhecimento. É assim que o código pode ir para
produção antes de a chave existir.

Nunca coloque a chave no código, no cliente ou em variável com prefixo
público (nada de `VITE_`, `NEXT_PUBLIC_` etc.). Se a chave vazar, revogue
e gere outra no Google AI Studio e atualize a variável.

## Contrato da rota

`POST /api/reconhecer-geladeira`, corpo JSON:

```json
{ "fotoBase64": "<JPEG reduzido em base64 puro>", "mimeType": "image/jpeg" }
```

- Foto decodificada de no máximo 1,5 MiB; acima disso, `413 foto-grande`.
- Tipos aceitos: `image/jpeg`, `image/png`, `image/webp` (o cliente
  sempre manda JPEG). Formato inválido: `400 foto-invalida`.
- Limite de 10 reconhecimentos por dia por IP; acima disso,
  `429 limite-diario` com `Retry-After`. As respostas trazem os
  cabeçalhos `X-Limite-Diario` e `X-Restantes-Hoje`.
- Sem chave ou com o modelo fora do ar: `503`/`502` com
  `erro: "indisponivel"`, `conferirManualmente: true` e mensagem pronta
  em pt-BR. Detalhe interno do provedor nunca é repassado.
- Sucesso: `200` com
  `{ "itens": [{ "id", "nome", "confianca" }], "restantesHoje", "limiteDiario" }`.
  Só ids do catálogo de 202 ingredientes, nome vindo do catálogo,
  confiança de 0 a 1, ordenado da maior para a menor. Lista vazia é
  resposta válida (nada reconhecido na foto).

O modelo é instruído a listar só o que dá para ver e só ids do catálogo,
mas a garantia não depende dele: servidor e cliente filtram a resposta
contra o catálogo de novo, juntam duplicados e descartam o resto.

### Limite honesto do limite diário

A contagem mora na memória da instância da função. Reinício zera,
instâncias paralelas multiplicam, e pessoas atrás do mesmo IP (rede da
casa, operadora de celular) dividem os 10. É um freio de custo e de
abuso casual, não uma garantia. Se um dia precisar de limite firme, o
caminho é um contador compartilhado (ex.: Vercel KV / Upstash Redis)
trocando só o `criarLimitadorDiario` em `api/reconhecer-geladeira.mjs`.

## Privacidade e LGPD

- A foto original nunca sai do aparelho: o cliente reduz para ~1024px
  antes de enviar, e só a versão reduzida viaja, por HTTPS, para a nossa
  rota.
- A rota repassa a foto reduzida ao Google (API do Gemini) para o
  reconhecimento e descarta em seguida. Não gravamos a foto em disco,
  banco, armazenamento de objetos nem log — a função não tem nenhum
  `console.log`, e erros do provedor não são registrados com conteúdo.
- O que volta e pode ser guardado pelo app é só a lista de ingredientes
  que a pessoa confirmar, igual a marcar na mão.
- Ponto que precisa estar claro para a pessoa na interface, antes de
  enviar: **a foto passa pelo Google para ser reconhecida**. É
  compartilhamento com um operador (Google) para uma finalidade
  específica, a pedido da própria pessoa ao tocar no botão — texto
  sugerido abaixo. Vale conferir os termos vigentes da API do Gemini
  sobre retenção/uso de dados antes de divulgar o recurso, porque eles
  mudam e dependem do plano da chave (gratuito × pago).
- A foto pode mostrar mais do que comida (pessoas, documentos, a casa).
  A redução de tamanho ajuda, mas a orientação na tela deve ser
  fotografar só a geladeira/despensa.

Texto curto sugerido junto ao botão de foto:

> A foto é reduzida no seu aparelho e enviada para reconhecimento
> (passa pelo Google). A gente não guarda a foto. Você confere cada
> item antes de marcar.

## Como está ligado na interface

Já está ligado em `src/main.ts` e divulgado: o botão de foto abre a
câmera/galeria, a foto é reduzida no aparelho, o reconhecimento roda
em `api/reconhecer-geladeira.mjs` e cada item detectado passa pela
confirmação item a item antes de marcar qualquer coisa. O desenho
original do fluxo, espelhando a confirmação que já existe para voz:

```ts
import { reconhecerFotoGeladeira } from "./lib/geladeira-cliente.js";
import { itensParaConfirmacao } from "./lib/geladeira.js";

// 1. Botão abre a câmera/galeria:
//    <input type="file" accept="image/*" capture="environment" hidden>
//    Mostre o texto de privacidade acima junto do botão.

// 2. Ao escolher a foto, reconhece (reduz no aparelho e envia):
const resultado = await reconhecerFotoGeladeira(arquivo);

if (!resultado.ok) {
  // resultado.mensagem já vem pronta em pt-BR para mostrar.
  // resultado.codigo distingue: "indisponivel" e "erro-rede" caem na
  // conferência manual; "limite-diario" avisa que acabou por hoje;
  // "foto-grande"/"foto-invalida" pedem outra foto.
  mostrarMensagem(resultado.mensagem);
} else if (resultado.itens.length === 0) {
  mostrarMensagem("Não reconheci nenhum item do catálogo nessa foto. Marca na mão?");
} else {
  // 3. Confirmação item a item, sabendo o que já estava marcado:
  const paraConfirmar = itensParaConfirmacao(
    resultado.itens,
    new Set(selecionados.keys()),
  );
  // Renderize uma caixa por item: nome, confiança em % e caixa marcada
  // conforme item.sugeridoConfirmado (item.jaMarcado aparece como
  // "já marcado"). Só no botão de confirmar é que entra na seleção:
  for (const item of confirmadosPelaPessoa) {
    selecionados.set(item.id, { ingredienteId: item.id });
  }
}
```

Cuidados na ligação:

- Desabilite o botão enquanto reconhece (leva alguns segundos) e
  ofereça cancelar; `reconhecerFotoGeladeira` aceita
  `{ sinal: AbortController.signal }`.
- Mostre `resultado.restantesHoje` se quiser avisar quantos
  reconhecimentos restam hoje — sem transformar em pressão.
- Confiança é estimativa do modelo: mostre como "parece que tem"
  (ex.: porcentagem), nunca como certeza, e deixe desmarcar fácil.
- Sem chave no servidor o retorno é `indisponivel` com mensagem pronta,
  então a interface pode ser ligada antes de a chave existir: o botão
  aparece, a pessoa tenta, recebe a mensagem e marca na mão. Se preferir
  esconder o botão até a chave existir, isso é decisão de produto —
  o código não precisa mudar.
