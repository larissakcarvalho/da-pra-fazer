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
- **197 itens marcáveis** em quatro seções (geladeira e freezer, hortifruti,
  despensa e temperos), com cortes de carne e tipos de peixe como itens
  próprios: patinho, acém, músculo, peito de frango, tilápia, bode e por aí
  vai. Corte específico satisfaz o item genérico da receita (patinho conta
  como “carne”), nunca outro corte ou espécie (patinho não conta como
  carne moída).
- **Resultados em camadas:** “dá pra fazer agora”, “quase lá” e “vale
  comprar um item”, sempre com o que falta explicado.
- **Fluxo em etapas:** ingredientes → o que quer agora → dieta, restrições e
  fitness → receitas → modo de cozinhar.
- **Entrada acessível:** chips por categoria, busca/digitação, voz com
  confirmação quando o navegador suporta e foto da geladeira para conferência
  manual antes de aplicar qualquer item.
- **Quantidades aproximadas** e **“usar primeiro o que vai vencer”** no
  ranking, com explicação.
- **Todos os horários:** café da manhã, almoço, lanche, janta e doce.
- **Fitness** para emagrecer, ganhar massa ou comer melhor, com calorias e
  proteína rotuladas como estimativas por porção.
- **Dietas e restrições com ícone + texto:** vegetariano, vegano,
  pescetariano, sem glúten, sem leite, sem lactose, sem ovo e sem açúcar.
- **Espaço de temperos em cada receita:** quantidade, momento de uso,
  essencial ou opcional e substituições.
- **109 receitas** com redação própria: uma de cada estado brasileiro e do
  DF, massas italianas fáceis em destaque, quatro receitas de cada outra
  culinária incluída e um conjunto brasileiro do dia a dia. Versões rápidas
  de pratos tradicionais são rotuladas como adaptadas.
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
    recipes.ts          Base de receitas com redação própria
  lib/
    matching.ts         Motor de combinação e filtros
    analytics.ts        Eventos mínimos de uso, sem dados pessoais
  main.ts               Interface em etapas
  styles.css            Identidade visual verde, laranja e creme
tests/
  matching.test.ts      Testes do motor e dos filtros
scripts/
  build.mjs             Cópia dos arquivos estáticos para dist/
  serve.mjs             Servidor local de desenvolvimento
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
receita, favoritar, pôr item na lista e feedback (tipo e canal). Nenhum
nome, e-mail ou texto livre é enviado. A lista fechada de eventos fica em
`src/lib/analytics.ts`, que descarta qualquer valor fora do formato seguro
antes de sair do navegador. O aviso equivalente para quem usa está na aba
**Mais → Privacidade**.

## Limites honestos desta versão

- Não há conta, sincronização externa nem cobrança real. O endereço atual
  ainda é o subdomínio da Vercel; domínio próprio é um passo futuro.
- Favoritos, lista e sessões de validação ficam no navegador da pessoa.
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
- **Textos, receitas com redação própria e documentação originais:**
  [Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)](LICENSE-CONTENT.md),
  com crédito a Larissa Carvalho.
- **Aviso completo:** [NOTICE.md](NOTICE.md).
- **Materiais de terceiros:** separados em
  [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). Nenhuma foto de terceiros
  é distribuída neste repositório nem declarada como obra da autora.
