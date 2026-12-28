# Importação de base aberta de receitas — pesquisa e lote seguro

© 2026 Larissa Carvalho. Dá pra Fazer. Pesquisa feita em 2026-12-28.
Este documento **não** é parecer jurídico; é a due diligence registrada para
decisão de produto. Nenhum código do app foi alterado nesta frente.

## Resumo da recomendação

**Importar pouco, de fonte com renúncia expressa, reescrevendo tudo.**
O lote pronto abaixo (5 receitas) vem do **Based Cooking**, cujo repositório
declara o site e todo o conteúdo em domínio público (The Unlicense; quem
submete renuncia à titularidade). Só foram aproveitados **dados factuais**
(título do prato, ingredientes e quantidades); os passos foram **reescritos
com redação própria em português**, sem copiar texto nem foto de terceiros.
Com isso, o lote pode entrar no conteúdo CC BY 4.0 do projeto sem
share-alike e sem restrição comercial, mantendo crédito de cortesia e link
da fonte em `THIRD_PARTY_LICENSES.md` na integração.

**Não importar** RecipeNLG, Food.com/Kaggle, Recipe1M+, Epicurious nem
espelhos no Hugging Face/GitHub com selo MIT/CC0 sobre material raspado:
selo de quem raspou não transfere direito de quem escreveu.
**Wikilivros** só serviria como subconjunto **segregado e rotulado
CC BY-SA** — nunca misturado ao bolo CC BY 4.0 (ver §2.4).

## 1. Critério usado

Compatível = pode ser publicado comercialmente, adaptado/traduzido e
relicenciado junto do conteúdo próprio sob **CC BY 4.0** (código MIT não é
afetado por licença de conteúdo), sem share-alike e sem cláusula
não-comercial. Lista de ingredientes/quantidades é fato (o U.S. Copyright
Office, Circular 33, trata mera listagem de ingredientes e processo simples
como não protegidos; o que se protege é a expressão criativa e a foto) —
mas isso **não** salva dataset cujos termos de uso proíbem uso comercial,
nem autoriza copiar a redação/foto alheia. Por isso o lote reescreve os
passos e dispensa fotos.

## 2. Candidatos avaliados

| Candidato | Licença exata | Comercial? | Compatível com CC BY 4.0? | Idioma / estrutura | Veredito |
|---|---|---|---|---|---|
| RecipeNLG (PUT Poznań) | Termos próprios: só pesquisa/educação **não comercial**; espelho HF `mbien/recipe_nlg` sem licença clara | Não | Não | EN, 2,2M, título/ingredientes/passos/NER | **Rejeitar** |
| Food.com Kaggle (Interactions) | "Data files © Original Authors" — sem licença aberta | Não | Não | EN, 180k+, ingredientes sem quantidade | **Rejeitar** |
| Food.com Kaggle (Reviews) | Selo CC0 de quem raspou 522k receitas do Food.com | Duvidoso | Não | EN, quantidades separadas dos nomes | **Rejeitar** (selo não é do titular) |
| Open Recipes (Fictive Kin) | CC BY 3.0 sobre a **coleção**; itens raspados de publishers | Sim, p/ coleção | Parcial | EN, bookmarks: título/ingredientes/link, **sem preparo**, base de 2013 | **Não usar como fonte** |
| Wikilivros — Livro de receitas | CC BY-SA (páginas citam 3.0 e 4.0; GFDL também citada) | Sim | **Não** p/ adaptação virar CC BY; só coleção segregada BY-SA | PT, wiki desigual, ~2,5 mil receitas citadas em corpus derivado | **Só segregado, se um dia quiser** |
| USDA MyPlate Kitchen | Obra federal dos EUA = domínio público (17 USC §105), mas há receitas de universidades/parceiros; espelho atual cobra licença comercial da edição enriquecida | Sim p/ original federal | Sim, item a item | EN, 1.072 receitas, estruturado | **Viável com verificação item a item** (fora deste lote) |
| **Based Cooking** | **The Unlicense / domínio público** declarado no repo; submissão = renúncia | **Sim** | **Sim** | EN, markdown simples título/ingredientes/passos, qualidade variável | **Usar (lote abaixo)** |
| Espelhos HF/GitHub "MIT/CC0" de Food.com etc. | Selo do uploader sobre raspagem | Duvidoso | Não | EN | **Rejeitar** |
| APIs comerciais (ex. Tiny Plates) | Termos próprios; sem garantia de não-infração; sem cópia em massa | Sim, via API | Não p/ importar base | EN/ES/SV | **Não é base aberta** |

### 2.1 RecipeNLG
Termos oficiais em https://recipenlg.cs.put.poznan.pl/dataset : uso apenas
para pesquisa e educação não comerciais, com indenização ao PUT por cópias
de texto/imagem protegidos. O espelho no Hugging Face
(https://huggingface.co/datasets/mbien/recipe_nlg) reproduz os mesmos
termos. Incompatível com publicação comercial, ponto final.

### 2.2 Food.com / Kaggle
"Food.com Recipes and Interactions" declara "Data files © Original
Authors" — nenhuma licença aberta. A versão maior rotulada CC0 foi raspada
do Food.com por terceiro; quem raspou não pode doar o que não é seu, e os
termos do Food.com limitam o conteúdo a uso pessoal não comercial.
Mesmo raciocínio vale para espelhos no Hugging Face/GitHub com selo
MIT/CC0/CC BY-SA sobre essas raspagens, e para Recipe1M+/Epicurious
(pesquisa / licença desconhecida ou selo de raspador).

### 2.3 Open Recipes (Fictive Kin)
https://github.com/fictivekin/openrecipes — base de *bookmarks* sob
CC BY 3.0 (© 2013 Fictive Kin LLC): título, ingredientes e link, **sem
instruções de preparo**, itens raspados de publishers. A licença cobre a
coleção da Fictive Kin, não a redação dos publishers originais. Serve, no
máximo, como índice de descoberta; não como fonte de receita importável.

### 2.4 Wikilivros — Livro de receitas
https://pt.wikibooks.org/wiki/Wikilivros:Direitos_de_autor e a página
"Sobre" declaram CC BY-SA (há páginas citando 3.0 e outras 4.0, além de
GFDL) — uso comercial permitido, **com atribuição e share-alike**:
adaptação/tradução/reescrita compartilhada precisa sair sob BY-SA da mesma
versão ou posterior; não pode ser relicenciada como CC BY 4.0 (a
compatibilidade é de mão única: BY pode virar BY-SA, BY-SA não vira BY).
Logo: ou o projeto aceita um subconjunto segregado, rotulado por receita
como CC BY-SA com link/autores da página, ou não usa. Qualidade é desigual
(receitas antigas, algumas importadas de outros sites sob BY-SA 3.0) e
exigiria curadoria página a página. **Recomendação: não abrir essa frente
agora**; o ganho (PT pronto) não compensa a segunda licença no conteúdo.

### 2.5 USDA MyPlate Kitchen
Receitas originais do governo federal dos EUA são domínio público e de uso
comercial livre. Ressalvas: parte das 1.072 receitas é creditada a
universidades e parceiros (não necessariamente obra federal), o site
original foi aposentado em janeiro/2026 e o espelho atual
(https://myplate.food/recipes) vende licença comercial da **edição
enriquecida** dele (dados limpos, fotos restauradas, traduções) — ou seja,
só o original federal é livre, e provar isso item a item dá trabalho.
Fica como segunda fonte possível, com verificação de autoria por receita.

### 2.6 Based Cooking (fonte do lote)
https://github.com/LukeSmithxyz/based.cooking/ — README declara: site e
todo o conteúdo em domínio público; ao submeter texto ou imagem, a pessoa
renuncia a qualquer pretensão de titularidade (crédito é bem-vindo, não
obrigatório); licença do repo: The Unlicense. Uso comercial, tradução e
adaptação livres, sem share-alike — compatível com entrar no CC BY 4.0 do
projeto. Limites honestos: (a) é declaração do projeto, não garantia de que
cada contribuinte era titular do que submeteu — mitigado usando só fatos
(ingredientes/quantidades) e redação própria, sem foto; (b) qualidade e
precisão variam por receita (quantidades vagas tipo "a gosto"), então cada
item precisa de curadoria e teste de coerência antes de publicar;
(c) conteúdo em inglês, pratos nem sempre com ingrediente no catálogo
atual (ex.: arepa pede farinha de milho pré-cozida, que não é o fubá do
catálogo — ficou fora do lote).

## 3. Lote pronto para integração (5 receitas)

Fonte de todas: Based Cooking (domínio público / The Unlicense), acessado
em 2026-12-28. Ingredientes/quantidades são os dados factuais da fonte
(porções da fonte indicadas; ajustar à base de 2 porções do app na
integração). **Passos reescritos com redação própria** — nenhum texto da
fonte foi copiado; nenhuma foto deve ser importada. IDs sugeridos são os
do catálogo atual (`src/data/ingredients.ts`); conferir duplicidade de
título antes de inserir (nenhum destes títulos existe hoje em `src/`).

### 3.1 Shakshouka de tomate e ovo
- Fonte: https://based.cooking/shakshouka/ (contribuinte: Jakub Korsak) —
  2 porções, ~20 min na fonte.
- Fatos: 5 tomates pequenos; 5 ovos; 1 cebola branca; cebolinha;
  cominho; páprica doce em pó. (Sal/óleo não listados na fonte; tratar
  como tempero/básico na integração, sem inventar quantidade da fonte.)
- IDs: `tomate`, `ovo`, `cebola`, `cebolinha`, `cominho`, `paprica-doce`.
- Passos (redação própria): 1) Escalde os tomates em água quente, tire a
  pele e corte em cubos. 2) Refogue a cebola picada em um fio de óleo até
  murchar. 3) Junte o tomate, tempere com cominho, páprica e sal e cozinhe
  mexendo até o molho engrossar. 4) Quebre os ovos sobre o molho, tampe a
  frigideira e cozinhe até a clara firmar. 5) Finalize com cebolinha
  picada e sirva na própria frigideira.

### 3.2 Zarangollo (berinjela e cebola da Múrcia)
- Fonte: https://based.cooking/zarangollo/ (contribuinte: enrique95) —
  2 porções, 5 min + 10–15 min na fonte.
- Fatos: 1 cebola branca; 1 berinjela; azeite; 1 ovo (opcional).
- IDs: `cebola`, `berinjela`, `azeite-oleo`, `ovo` (opcional).
- Passos (redação própria): 1) Corte a cebola em tiras finas e a berinjela
  em pedaços pequenos. 2) Aqueça azeite generoso numa frigideira larga e
  cozinhe os legumes em fogo médio, mexendo, até ficarem macios e
  dourados. 3) Suba o fogo por instantes para dar uma crostinha leve.
  4) Se quiser, desligue o fogo, quebre o ovo por cima e deixe o calor
  residual cozinhá-lo. Sirva quente, como acompanhamento ou entrada.

### 3.3 Feijão refogado amassado (estilo mexicano)
- Fonte: https://based.cooking/refried-beans/ (contribuinte: Yaroslav de
  la Peña Smirnov) — ~2 porções na fonte.
- Fatos: 400–500 g de feijão cozido (lata na fonte; no app, feijão cozido
  de casa equivale); 1/4 de cebola; 3–4 dentes de alho; cominho; páprica;
  2–4 colheres de manteiga; óleo de cozinha.
- IDs: `feijao`, `cebola`, `alho`, `cominho`, `paprica-doce`, `manteiga`,
  `azeite-oleo`.
- Passos (redação própria): 1) Derreta a manteiga com um fio de óleo e
  refogue cebola e alho picados por cerca de 3 minutos. 2) Tempere com
  sal, cominho e páprica e deixe fritar mais alguns minutos, mexendo.
  3) Junte o feijão cozido com um pouco do caldo. 4) Amasse com um garfo
  ou amassador e cozinhe em fogo médio-baixo por 5–10 minutos, mexendo de
  vez em quando, até virar um purê rústico. Sirva como acompanhamento.

### 3.4 Tajine tunisiano de batata, ovo e atum (de forno)
- Fonte: https://based.cooking/tunisian-tajine/ (contribuinte: Amine
  Saddem) — porções variáveis na fonte; ~15 min + 20 min.
- Fatos: 4 batatas médias; 1 cebola pequena; 200 g de queijo que derrete;
  12 azeitonas; 5 ovos; 1 lata de atum (ou 100 g de frango desfiado);
  salsinha ou 150 g de espinafre; óleo para fritar. Temperos citados nos
  passos da fonte: sal, pimenta-do-reino e páprica (pitadas).
- IDs: `batata`, `cebola`, `queijo-mussarela`, `azeitona`, `ovo`, `atum`,
  `espinafre` (ou `cheiro-verde`), `azeite-oleo`.
- Passos (redação própria): 1) Corte batata e cebola em cubos pequenos e
  pique as folhas. 2) Murche as folhas numa frigideira e reserve; na mesma
  frigideira, frite batata e cebola até amaciar e dourar levemente, depois
  escorra em papel-toalha. 3) Numa tigela, misture tudo com ovos batidos,
  queijo, azeitonas e atum escorrido; tempere. 4) Passe para uma assadeira
  e asse a 200 °C por 20–25 minutos, até firmar (teste do palito/faca).
  Sirva quente ou em temperatura ambiente, em fatias.

### 3.5 Arroz mexicano com feijão, milho e ervilha
- Fonte: https://based.cooking/loaded-mexican-rice/ (contribuinte:
  Mr. Mip) — 5 porções na fonte; **reduzir à base de 2 porções** na
  integração (fatos abaixo são os da fonte, sem escala aplicada).
- Fatos: 1 xícara de arroz branco cru; 1/2 xícara de ervilha congelada;
  1/2 xícara de milho congelado; 2 pimentas chipotle em adobo picadas
  (sem equivalente direto no catálogo — mapear como pimenta a gosto ou
  omitir com nota de adaptação); 5 colheres (sopa) de extrato de tomate;
  1 lata de feijão preto ou carioca; 1/2 xícara de carne moída (opcional);
  1/4 de cebola picada (opcional).
- IDs: `arroz`, `ervilha`, `milho`, `extrato-tomate`, `feijao-preto`,
  `carne-moida` (opcional), `cebola` (opcional).
- Passos (redação própria): 1) Cozinhe o arroz do seu jeito e solte os
  grãos. 2) Numa frigideira grande com um fio de óleo, salteie o arroz
  cozido. 3) Misture o extrato de tomate (e a pimenta, se usar) até tingir
  os grãos; pingue água se ressecar. 4) Junte feijão escorrido, milho e
  ervilha — e a carne moída já refogada e a cebola, se for usar. 5) Mexa
  até aquecer tudo e sirva como prato único ou recheio.

## 4. Como integrar sem quebrar as licenças do projeto

1. Inserir as receitas com a redação própria acima (ajustando quantidades
   à base de 2 porções e aos temperos estruturados do app); **não** baixar
   fotos do Based Cooking nem de qualquer fonte.
2. Registrar em `THIRD_PARTY_LICENSES.md`: "Dados factuais de 5 receitas
   adaptados do Based Cooking (domínio público / The Unlicense,
   https://github.com/LukeSmithxyz/based.cooking/), com links por receita
   em `docs/importacao-base-aberta.md`; texto reescrito pelo projeto."
   Crédito não é exigido pela Unlicense — é cortesia e rastreabilidade.
3. Manter o conteúdo sob CC BY 4.0 e o código sob MIT, como hoje; nada
   deste lote impõe share-alike ou restrição comercial.
4. Antes de publicar cada receita: conferir coerência de quantidades,
   restrições/dietas derivadas dos ingredientes e o matching estrito
   (ingrediente principal marcado). Receita importada não entra sem essa
   curadoria — qualidade da fonte é variável.
5. Se um dia entrar Wikilivros: subconjunto separado, cada receita
   rotulada CC BY-SA com página/autores, fora do bolo CC BY — decisão
   explícita da Larissa antes, não por acidente de importação.

## 5. Fontes consultadas (2026-12-28)

- RecipeNLG, termos oficiais: https://recipenlg.cs.put.poznan.pl/dataset
- RecipeNLG no HF: https://huggingface.co/datasets/mbien/recipe_nlg
- Open Recipes: https://github.com/fictivekin/openrecipes
- Wikilivros, direitos de autor: https://pt.wikibooks.org/wiki/Wikilivros:Direitos_de_autor
- Based Cooking, repo/licença: https://github.com/LukeSmithxyz/based.cooking/
- USDA MyPlate Kitchen (espelho e nota de domínio público):
  https://myplate.food/recipes
- U.S. Copyright Office, Circular 33: https://www.copyright.gov/circs/circ33.pdf
- Compatibilidade ShareAlike (CC): https://wiki.creativecommons.org/ShareAlike_compatibility
- Levantamento de datasets (conferência cruzada):
  https://www.tinyplates.dev/blog/free-recipe-datasets

## 6. Integração feita (2026-12-28, sem publicar)

O lote de 5 receitas entrou no catálogo local em
`src/data/receitas-base-aberta.ts` com detalhes próprios em
`src/data/detalhes-base-aberta.ts`, observação de fonte/licença em cada
receita, registro em `THIRD_PARTY_LICENSES.md` e `NOTICE.md` e foto
própria gerada para o projeto nas 5 (nunca foto da fonte). Catálogo
local após a integração completa das camadas: 190 receitas. Nada foi
publicado nesta rodada: sem push e sem deploy.
