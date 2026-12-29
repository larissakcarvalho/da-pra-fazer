# Materiais e licenças de terceiros

© 2026 Larissa Carvalho. Dá pra Fazer. Este arquivo separa o que é do
projeto do que pertence a terceiros.

## Ferramenta de desenvolvimento

- **TypeScript** — usado apenas para compilar e verificar tipos durante o
  desenvolvimento. Licença Apache License 2.0, dos respectivos titulares.
  O código do TypeScript não é redistribuído neste repositório.
  https://www.apache.org/licenses/LICENSE-2.0
- **@types/node** — definições de tipos usadas apenas em desenvolvimento e
  testes. Licença MIT, dos respectivos titulares. Não é redistribuído como
  dependência de execução.

## Fonte hospedada no próprio site

- **Bricolage Grotesque** — tipografia display do design aprovado, sob a
  SIL Open Font License 1.1, dos respectivos titulares. Os arquivos
  variáveis (subconjuntos latin e latin-ext, em `assets/fontes/*.woff2.b64`,
  restaurados pelo build) são redistribuídos neste repositório e servidos
  pelo próprio site, para abrir o app não carregar recurso do Google nem
  de terceiros. A fonte não é vendida separadamente e mantém o nome e a
  licença originais.
  https://openfontlicense.org

## Base aberta de receitas (dados factuais)

- **Based Cooking** (https://based.cooking, repositório
  https://github.com/LukeSmithxyz/based.cooking/) — projeto que declara
  site e conteúdo em **domínio público (The Unlicense)**; quem submete
  renuncia à titularidade. Deste projeto vieram apenas os **dados
  factuais** (prato, ingredientes e quantidades, ajustados à base de
  2 porções) de 5 receitas: shakshouka, zarangollo, feijão refogado
  amassado estilo mexicano, tajine tunisiano e arroz mexicano. Passos e
  temperos foram **reescritos com redação própria** em
  `src/data/detalhes-base-aberta.ts`, e nenhuma foto da fonte foi usada.
  Links por receita e a pesquisa completa estão em
  `docs/importacao-base-aberta.md`.

## O que não há neste repositório

- Nenhuma foto de prato de terceiros. As fotos dos cards são imagens
  editoriais geradas para o projeto: por prato em `assets/pratos/` e por
  categoria em `assets/receitas/`, identificadas na interface com selo
  honesto ("foto ilustrativa do prato" ou "foto ilustrativa").
- Nenhum texto de receita copiado de chef, site ou livro. Os únicos dados
  de terceiros são os dados factuais da base aberta acima, em domínio
  público, com redação própria.
- Nenhum ícone ou ilustração de terceiros incorporado aos arquivos; as
  imagens em `assets/` são obras geradas para o projeto.

Se algum material de terceiros for adicionado no futuro, ele deve ser listado
aqui com titular, fonte, licença e arquivo correspondente antes da
publicação.
