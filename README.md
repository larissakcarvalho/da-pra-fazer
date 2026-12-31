# Dá pra Fazer

**© 2026 Larissa Carvalho. Dá pra Fazer.**

Receitas rápidas a partir dos ingredientes que você já tem em casa — para
aquela hora em que você chega, esqueceu de fazer compras, olha a geladeira e
só tem 4 ou 5 itens sem saber o que montar.

**Use agora:** https://da-pra-fazer-two.vercel.app — sem cadastro, direto no
navegador, e instalável na tela inicial do celular (PWA).

## O que o aplicativo faz

- **Começo limpo:** nada vem pré-selecionado. Só conta o ingrediente que a
  pessoa marca explicitamente.
- **Matching estrito:** receita cujo ingrediente principal não foi escolhido
  nunca entra em “dá pra fazer agora”. Peixe genérico não conta como
  sardinha, por exemplo.
- **202 itens marcáveis** em quatro seções (geladeira e freezer, hortifruti,
  despensa e temperos), com cortes de carne e tipos de peixe como itens
  próprios: patinho, acém, músculo, peito de frango, tilápia, bode e por aí
  vai. Corte específico satisfaz o item genérico da receita (patinho conta
  como “carne”), nunca outro corte ou espécie (patinho não conta como
  carne moída). Margarina, mexerica/tangerina, banana-da-terra, farofa
  pronta e cará também são itens próprios, com sinônimos de busca e voz
  (bergamota, mimosa, banana comprida...).
- **Resultados em camadas:** “dá pra fazer agora”, “quase lá” e “vale
  comprar um item”, sempre com o que falta explicado.
- **Fluxo em etapas:** ingredientes → o que quer agora → dieta, restrições e
  fitness → receitas → modo de cozinhar.
- **Entrada acessível:** chips por categoria, busca/digitação, voz com
  confirmação quando o navegador suporta e foto da geladeira para conferência
  manual antes de aplicar qualquer item.
- **Atalho dos mais comuns** logo embaixo do hero, para marcar ovo,
  frango, arroz e companhia sem rolar o catálogo inteiro.
- **Quantidades aproximadas** e **“usar logo”**: a pessoa marca o que
  quer aproveitar primeiro e as receitas com esse item sobem no ranking,
  nomeadas no card — sem validade inventada pelo app.
- **Substituição explícita:** lista fechada de trocas dirigidas e seguras
  (ex.: iogurte no lugar de creme de leite); o card diz “trocando X por Y”
  com a nota de preparo quando a troca muda o cozimento. Nunca silenciosa
  e nunca para o ingrediente principal.
- **Excluir ingrediente (“não tenho / não quero X”):** receita que contém
  o item sai dos resultados, seja ele essencial ou opcional.
- **Todos os horários:** café da manhã, almoço, lanche, janta e doce.
- **Fitness** para emagrecer, ganhar massa ou comer melhor, com calorias e
  proteína rotuladas como estimativas por porção.
- **Dietas e restrições com ícone + texto:** vegetariano, vegano,
  pescetariano, sem glúten, sem leite, sem lactose, sem ovo e sem açúcar.
- **Espaço de temperos em cada receita:** quantidade, momento de uso,
  essencial ou opcional e substituições.
- **310 receitas** com redação própria: base principal com uma de cada
  estado brasileiro e do DF e culinárias do mundo, expansão brasileira do
  dia a dia, regional de verdade com Ceará primeiro (baião, peixada,
  cuscuz com ovo e queijo coalho, mungunzá salgado), proteicas rápidas e
  versões sem glúten/sem leite, lotes de cobertura de café, lanche,
  embutidos, porco, sobras, legumes da feira, vegano e regional simples
  (110 receitas curtas, pensadas para a geladeira de 4 ou 5 itens), e
  5 receitas adaptadas de dados factuais
  do Based Cooking (domínio público/The Unlicense, passos reescritos).
  Versões rápidas de pratos tradicionais são rotuladas como adaptadas.
- **Páginas por par de ingredientes:** “o que fazer com frango e ovo?”
  tem URL própria e compartilhável
  (https://da-pra-fazer-two.vercel.app/o-que-fazer-com/frango-e-ovo/),
  gerada no build só para pares com pelo menos 2 receitas reais que usam
  os dois itens como essenciais, com o que mais cada receita pede e link
  para abrir o app já com os dois marcados. Índice em
  https://da-pra-fazer-two.vercel.app/o-que-fazer-com/ e todas as URLs
  no sitemap.
- **Minhas receitas:** cadastro das receitas da própria pessoa (começa
  vazio), com foto opcional do aparelho, exportar/importar JSON e entrada
  nos resultados pelo mesmo matching estrito, sem calorias inventadas.
- **Importar receita por link:** coleção pessoal de uso próprio, guardada
  só neste aparelho e cruzada com os itens marcados nos resultados; nunca
  entra no catálogo nem na sincronização.
- **Sincronização opcional sem cadastro:** código secreto liga favoritas,
  lista, histórico, cardápio, perfil, preferências e minhas receitas
  (sem a foto) entre aparelhos. Desligada por padrão.
- Favoritas, lista de compras compartilhável, cardápio da semana, fonte
  grande e alto contraste.
- **Instalável (PWA):** manifest, ícones próprios e service worker com rede
  primeiro para o app nunca ficar preso numa versão antiga.
- **Feedback “Contar como foi”:** opções rápidas e texto opcional, sempre
  com prévia do que será enviado; a pessoa escolhe abrir uma issue pública
  no GitHub ou copiar o texto. Nada é enviado escondido.

## Como rodar

Requer Node.js 20 ou mais recente.

```bash
npm install
npm run dev
```

Depois abra `http://localhost:4173`.

## Testes e build

```bash
npm run typecheck
npm test
npm run build
```

Os testes protegem as regras centrais do produto, incluindo o “teste da
sardinha”: escolher frango e outros itens nunca pode trazer receita de
sardinha como se ela estivesse disponível.

## Arquitetura

```text
src/
  types.ts              Tipos centrais do domínio
  data/
    ingredients.ts      Catálogo completo de ingredientes
    recipes.ts          Catálogo completo (base + expansão + base aberta + camadas)
    receitas-expansao.ts / detalhes-expansao.ts   Dia a dia brasileiro
    receitas-base-aberta.ts / detalhes-base-aberta.ts  Based Cooking adaptado
    receitas-camadas.ts / detalhes-camadas.ts   Regional e fitness/restrições
  lib/
    matching.ts         Motor de combinação e filtros
    importar-link.ts    Coleção pessoal importada por link/texto
    minhas-receitas.ts  Receitas cadastradas pela pessoa
    sincronizacao.ts    Sincronização opcional por código secreto
    eventos.ts          Eventos mínimos de uso, sem dados pessoais
    retencao.ts         Medição anônima de retorno (faixas, sem identificador)
    pares.ts            Páginas por par de ingredientes (SEO)
    geladeira.ts        Reconhecimento da foto da geladeira (confirmação item a item)
    importar-link.ts    Importação de receita por link/texto (coleção pessoal)
  main.ts               Interface em etapas
  styles.css            Identidade visual verde, laranja e creme
api/
  reconhecer-geladeira.mjs  Foto -> itens (Gemini, só no servidor)
  importar-receita.mjs      Link -> receita (anti-SSRF)
  sincronizar.ts            Sincronização por código (Supabase, só no servidor)
tests/
  *.test.ts             Suíte completa (motor, catálogo, APIs, PWA)
scripts/
  build.mjs             Cópia dos arquivos estáticos para dist/ + páginas de pares
  serve.mjs             Servidor local de desenvolvimento (só dentro de dist/)
assets/
  logo.svg, ingredientes.svg  Ilustrações originais do projeto
  og.png                      Imagem de compartilhamento 1200×630
  icon-*.png                  Ícones do PWA a partir da logo própria
manifest.webmanifest          Manifest do PWA instalável
sw.js                         Service worker (rede primeiro, cache offline)
```

O projeto é escrito em **TypeScript** com modo estrito e não tem dependências
de execução; o TypeScript é usado apenas como ferramenta de desenvolvimento.

## Analytics e privacidade

O app está instrumentado com o **Vercel Web Analytics**, mas ele só coleta
depois de habilitar no painel: no projeto da Vercel, abra **Analytics →
Web Analytics → Enable** e faça um novo deploy. Não é preciso nenhuma chave
no código; sem habilitar, o script não envia nada e o app funciona igual.

O que é medido são apenas contagens de uso: visitas, quantidade de
ingredientes marcados (nunca quais), chegada aos resultados, abertura de
receita, favoritar, pôr item na lista, feedback (tipo e canal), retorno
em outro dia (`voltou_outro_dia`, só a faixa de distância entre visitas)
e a escolha no "quase lá" (`quase_la_escolha`). Nenhum
nome, e-mail ou texto livre é enviado. A lista fechada de eventos fica em
`src/lib/eventos.ts`, que descarta qualquer valor fora do formato seguro
antes de sair do navegador. O aviso equivalente para quem usa está na aba
**Mais → Privacidade e contato** (link também no rodapé), incluindo a foto
da geladeira: ela só sai do aparelho com consentimento explícito, é
reduzida no aparelho, passa pelo Google (modelo de visão Gemini) para
listar os itens, não é armazenada e nada é marcado sem confirmação item a
item. A fonte display é servida pelo próprio site (`assets/fontes/`), e
os headers de segurança (CSP e companhia) ficam em `vercel.json`:
`connect-src 'self'` cobre as rotas `/api/*` (foto, sincronização,
importação), o analytics e o fetch do service worker, sem liberar
terceiros; `img-src` aceita `https:` só para a foto da receita importada
carregar do site de origem.

## Limites honestos desta versão

- Não há conta nem cobrança real. O endereço atual ainda é o subdomínio
  da Vercel; domínio próprio é um passo futuro.
- Favoritos, lista, sessões de validação, minhas receitas e a coleção
  pessoal importada ficam no navegador da pessoa; a sincronização
  opcional por código secreto é a única exceção, e só quando ativada.
- A foto da geladeira é para conferência manual; nenhum item é aplicado sem
  confirmação.
- Voz e mãos livres dependem do navegador e da permissão de microfone.
- Calorias e proteína são estimativas, não prescrição de dieta.
- Não é “todas as receitas de profissionais”: é cobertura ampla e
  encontrável, sem copiar textos de chefs, sites ou livros.

## Licenças e direitos autorais

**© 2026 Larissa Carvalho. Dá pra Fazer.** Todos os direitos autorais do
projeto pertencem a Larissa Carvalho, licenciados assim:

- **Código-fonte:** [licença MIT](LICENSE), em nome de Larissa Carvalho.
  O `private: true` do `package.json` só impede publicação acidental no
  npm; não muda a licença do código aqui no GitHub.
- **Textos, receitas com redação própria e documentação originais:**
  [Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)](LICENSE-CONTENT.md),
  com crédito a Larissa Carvalho.
- **Aviso completo:** [NOTICE.md](NOTICE.md).
- **Materiais de terceiros:** separados em
  [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). Nenhuma foto de terceiros
  é distribuída neste repositório nem declarada como obra da autora.
