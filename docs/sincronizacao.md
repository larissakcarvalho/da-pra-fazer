# Sincronização por código secreto (sem cadastro)

Estado: código pronto, **desligado**. Enquanto as variáveis de ambiente
não existirem na Vercel, a função responde 503 e o app segue 100%
local, exatamente como hoje. Nada sai do aparelho sem a pessoa gerar
(ou digitar) um código e pedir para sincronizar, então o selo "sem
cadastro" continua verdade: não há nome, e-mail nem conta.

## Como funciona

1. No aparelho, a pessoa gera um código secreto
   (`XXXX-XXXX-XXXX-XXXX-XXXX`, 19 símbolos sorteados de um alfabeto
   de 32 sem letras que confundem = 95 bits de entropia, mais 1
   símbolo de conferência que pega erro de digitação).
2. O app envia o código no corpo de um POST para `/api/sincronizar`
   (nunca na URL, que aparece em histórico e logs). A função guarda
   no banco **só o hash SHA-256 do código** — o código puro não é
   gravado em lugar nenhum no servidor.
3. As coleções sincronizadas são as que já vivem no `localStorage`:
   `favoritas` (`dpf-favoritas`), `lista` (`dpf-lista`), `historico`
   (`dpf-historico`), `semana` (`dpf-semana`), `perfil` (`dpf-perfil`,
   só se existir com consentimento), `preferencias`
   (`dpf-preferencias`) e `minhas-receitas` (`dpf-minhas-receitas`,
   **sem a foto** de cada receita: ela fica só no aparelho, e aplicar
   um pacote nunca apaga a foto local). As sessões de teste
   (`dpf-validacoes`) e a coleção pessoal importada por link ficam
   de fora de propósito: a primeira é texto livre de validação; a
   segunda é conteúdo de terceiros para uso pessoal neste aparelho.
4. Conflito: **última escrita vence, por coleção**. Cada coleção tem
   um carimbo de quando mudou; na mesclagem vence a versão de carimbo
   mais novo, inteira, sem misturar itens. Empate mantém a local. O
   limite conhecido: editar a mesma coleção em dois aparelhos antes
   de sincronizar faz a edição mais antiga ser substituída.
5. Apagar é de verdade: a ação `apagar` remove todas as linhas
   daquele código no banco.

> **Aviso que a tela precisa mostrar, sem suavizar: código perdido =
> sem recuperação.** Não existe "esqueci minha senha", porque não
> existe cadastro para provar quem é a pessoa. Quem tiver o código
> acessa os dados sincronizados; o código deve ser tratado como senha
> e guardado em lugar seguro (gerenciador de senhas, papel em casa).

## Escolha do banco: Supabase (não TiDB)

| Critério | Supabase | TiDB Cloud |
|---|---|---|
| Falar com a função serverless | API REST (PostgREST) com `fetch` puro: **nenhuma dependência nova** no projeto | Protocolo MySQL pede driver (`mysql2`) ou o driver serverless deles: dependência nova para instalar, atualizar e auditar |
| Chave só do servidor | `service_role` ignora RLS; com RLS ligado e nenhuma política, a chave pública não lê nem grava nada | Usuário/senha de banco na função; controle de acesso é o da conexão |
| Plano gratuito | Suficiente para uma tabela pequena (limite conhecido: projeto gratuito pausa após cerca de 1 semana sem uso e precisa ser reativado no painel) | Serverless gratuito generoso e sem pausa, mas a integração pesa mais aqui |
| Schema | Uma tabela com `jsonb`, criada colando o SQL abaixo | Equivalente em MySQL, também simples |

O fator decisivo é a integração com a função na Vercel: com o
Supabase, `api/sincronizar.ts` usa só `fetch` e as variáveis de
ambiente — nada para instalar e nenhuma chave no navegador. O preço
é a pausa do projeto gratuito sem uso; se isso incomodar, a troca
para TiDB depois mexe só em `api/sincronizar.ts`, porque o cliente
(`src/lib/sincronizacao.ts`) não conhece o banco.

## O que a Larissa precisa criar (uma vez)

### 1. Tabela no Supabase

Criar um projeto no Supabase (ou reaproveitar um existente), abrir
**SQL Editor** e colar:

```sql
create table public.sincronizacao_colecoes (
  codigo_hash text not null
    check (codigo_hash ~ '^[0-9a-f]{64}$'),
  colecao text not null
    check (colecao in (
      'favoritas', 'lista', 'historico',
      'semana', 'perfil', 'preferencias', 'minhas-receitas'
    )),
  dados jsonb not null
    check (pg_column_size(dados) <= 262144),
  atualizado_em timestamptz not null,
  criado_em timestamptz not null default now(),
  primary key (codigo_hash, colecao)
);

-- RLS ligado e NENHUMA política: a chave pública (anon) e usuários
-- autenticados não leem nem gravam nada. Só a chave de serviço,
-- que vive apenas na função da Vercel, acessa a tabela.
alter table public.sincronizacao_colecoes enable row level security;
revoke all on table public.sincronizacao_colecoes from anon, authenticated;
```

Não criar política nenhuma depois: é a ausência de políticas que
fecha a porta para a chave pública.

#### Tabela já criada na versão antiga (6 coleções, 32 KB)

A tabela de produção nasceu antes da coleção `minhas-receitas`,
com `check` de coleções sem ela e teto de 32 KB por coleção —
enquanto o código já aceita 256 KB. Sem a migração abaixo, gravar
`minhas-receitas` (ou qualquer coleção acima de 32 KB) é recusado
pelo banco e a sincronização responde erro. Rodar uma vez no
**SQL Editor** antes de publicar a versão com Minhas receitas:

```sql
-- Remove os checks antigos de colecao/dados, qualquer que seja o
-- nome que o Postgres deu a eles, e recria nos limites atuais.
do $$
declare
  restricao record;
begin
  for restricao in
    select conname
    from pg_constraint
    where conrelid = 'public.sincronizacao_colecoes'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like any (
        array['%colecao%', '%pg_column_size%']
      )
  loop
    execute format(
      'alter table public.sincronizacao_colecoes drop constraint %I',
      restricao.conname
    );
  end loop;
end $$;

alter table public.sincronizacao_colecoes
  add constraint sincronizacao_colecoes_colecao_check
  check (colecao in (
    'favoritas', 'lista', 'historico',
    'semana', 'perfil', 'preferencias', 'minhas-receitas'
  )),
  add constraint sincronizacao_colecoes_dados_check
  check (pg_column_size(dados) <= 262144);

-- O servidor acessa com a chave de serviço; sem este grant a
-- tabela responde "API DISABLED" mesmo com a chave certa.
grant select, insert, update, delete
  on table public.sincronizacao_colecoes
  to service_role;
```

Isso não abre nada para o público: `anon`/`authenticated`
continuam revogados e sem políticas.

### 2. Variáveis de ambiente na Vercel

No projeto da Vercel, em **Settings → Environment Variables**
(Production e Preview), criar exatamente estas duas — nomes aqui,
valores só lá, nunca no repositório nem no chat:

| Variável | De onde vem |
|---|---|
| `SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → `service_role` secret |

A `service_role` ignora o RLS: ela é a chave-mestra da tabela. Por
isso ela só pode existir como variável de ambiente da função —
jamais em código do navegador, em arquivo do repositório ou em
mensagem. Depois de salvar as variáveis, fazer um novo deploy para a
função enxergá-las. Sem elas, tudo continua somente-local.

## Limites e proteções já no código

- Pacote máximo de 256 KB no cliente; corpo máximo de 320 KB e
  256 KB por coleção no servidor e no `check` da tabela
  (`pg_column_size(dados) <= 262144`). Os tetos subiram com a
  coleção `minhas-receitas` (até 100 receitas próprias sem foto);
  a tabela antiga, de 32 KB e sem essa coleção, precisa da
  migração acima antes de publicar.
- O servidor recusa também qualquer campo `fotoDataUrl`: foto de
  receita própria nunca sai do aparelho, nem por engano.
- No máximo 60 requisições por 10 minutos por endereço e por código
  (contadores em memória de cada instância da função: freiam abuso e
  tentativa de adivinhar código, sem prometer limite global exato;
  com 95 bits, adivinhar o código é inviável de qualquer forma).
- Servidor recusa coleção desconhecida, carimbo inválido ou muito no
  futuro e qualquer campo com cara de dado pessoal (`nome`, `email`,
  `cpf`, `telefone` etc.). O cliente já monta o pacote por lista de
  permissão campo a campo, então dado pessoal nem sai do aparelho.
- Nenhum log de conteúdo: a função não registra código, hash nem
  dados, nem em caso de erro. Respostas com `cache-control: no-store`.
- Aparelho novo e vazio não apaga o servidor: coleção vazia sem
  carimbo de alteração fica fora do pacote.

## Como ligar na interface (coordenador)

A integração na tela não foi feita nesta frente (sem tocar em
`src/main.ts` nem `src/styles.css`). As funções prontas estão em
`src/lib/sincronizacao.ts`; o desenho sugerido, na aba **Mais**:

1. Seção "Sincronizar entre aparelhos (opcional, sem cadastro)",
   desligada por padrão, explicando em linguagem simples o que sai
   do aparelho (favoritas, lista, histórico, semana, perfil e
   preferências — incluindo dieta/restrições do perfil, se houver)
   e o aviso de código perdido sem recuperação.
2. Botões: "Gerar meu código" (`gerarCodigoSecreto()` +
   `guardarCodigo(localStorage, codigo)`, mostrando o código uma vez
   para a pessoa guardar, com copiar), "Já tenho um código" (campo +
   `guardarCodigo`, recusando código que não confere) e, com código
   guardado (`lerCodigoGuardado(localStorage)`), "Sincronizar agora"
   (`sincronizarAgora(localStorage, codigo)`), "Esquecer neste
   aparelho" (`esquecerCodigo(localStorage)`) e "Apagar do servidor"
   (`apagarNoServidor(codigo)`, com confirmação em duas etapas como
   o apagar dados atual).
3. Depois de `sincronizarAgora` com `estado: "sincronizado"` e
   `aplicadas` não vazio, reler as coleções do `localStorage` para as
   variáveis de estado da tela (favoritas, lista, histórico, semana,
   perfil, preferências) e redesenhar. Com
   `estado: "somente-local"`, mostrar mensagem honesta ("sem
   conexão com o servidor de sincronização; seus dados continuam
   neste aparelho") sem tratar como erro grave.
4. **Carimbos:** junto de cada `salvar("dpf-...")` das coleções
   sincronizáveis em `src/main.ts`, chamar
   `marcarAlteracao(localStorage, "<colecao>")`. Sem isso, uma edição
   local pode perder a mesclagem para uma versão mais antiga do
   servidor. Vale também para a remoção do perfil
   (`localStorage.removeItem("dpf-perfil")` → carimbo de `perfil`,
   para a exclusão se propagar).
5. Texto do selo: "sem cadastro" continua. Onde hoje se diz "sem
   conta e sem servidor", ajustar para a verdade nova quando a pessoa
   ativar: por padrão tudo fica neste aparelho; com o código, uma
   cópia das coleções fica no servidor, sem nome nem e-mail.

## Arquivos desta frente

- `src/lib/sincronizacao.ts` — código secreto, pacote, mesclagem,
  cliente da função e degradação para somente-local.
- `api/sincronizar.ts` — função serverless da Vercel (independente do
  `src/`, para compilar sozinha; constantes espelhadas do cliente).
- `tests/sincronizacao.test.ts` — geração/validação, mesclagem,
  pacote sem dados pessoais e comportamento sem servidor.
- `docs/sincronizacao.md` — este documento.

## Retenção (TTL): apagar o que ficou abandonado

Sem retenção, dado de quem abandonou a sincronização fica na tabela
para sempre. O código já tenta limpar: a cada sincronização, ele
marca `ultimo_acesso` do código que chamou e apaga linhas sem acesso
há mais de 365 dias (ajustável por `SINCRONIZACAO_TTL_DIAS` na
Vercel). Enquanto a coluna não existir, essas chamadas falham em
silêncio e nada muda. Para ligar, rodar uma vez no **SQL Editor**:

```sql
alter table public.sincronizacao_colecoes
  add column if not exists ultimo_acesso timestamptz not null default now();
```

Linhas antigas nascem com `ultimo_acesso = agora`, então ninguém é
apagado retroativamente: o relógio da retenção começa na migração.
A limpeza é oportunista (acontece quando alguém sincroniza), sem
cron nem custo novo. O dado continua em texto legível no banco
(JSON), indexado só pelo hash do código: quem tiver a chave de
serviço lê tudo — por isso ela só vive na função da Vercel.
