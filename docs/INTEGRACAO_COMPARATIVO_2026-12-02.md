# Integração do Relatório Comparativo do Geoportal — como cada alteração foi feita

- **Desenvolvedor responsável:** Keverson William Domingues Leite
- **Data:** 02/12/2026
- **Branch de integração:** `integra/comparativo-2026-12-02` (criada a partir do topo real do deploy `956d812`, a revisão que serve a VPS)
- **Fonte de verdade:** `Geoportal_Comparativo_Funcional_Tecnico_2026-12-02` (itens D01–D16 e plano P0→P2)
- **Método:** porte, por recurso, dos comportamentos da prévia (`codex/previa-geoportal`) para o código publicado, **sem substituir** recursos que já funcionam (login próprio, storage local, Estúdio, Plantas). Cada remessa passou por `tsc --noEmit` e o conjunto final por `npm run build`.

> Observação de escopo honesto: itens de **infraestrutura/origem** (worker raster COG na VPS; erros de TLS/DNS das fontes legadas FUNAI/INCRA) não se resolvem só em código — o relatório já os classifica assim. Para esses, entregam-se as melhorias de código cabíveis (diagnóstico e visibilidade) e registram-se os passos de provisionamento.

---

## Remessa 1 — Impressão (P0) e mapa inicial (P1)

### D16 — Impressão da vista atual (P0, falha bloqueadora)
- **Diagnóstico:** a captura falhava com "Tempo limite da captura excedido" genérico, sem indicar a etapa travada.
- **Como fiz:** em `client/src/lib/captureMapSnapshot.ts`, introduzi um rastreador de etapa (`StageTracker`). O temporizador do `guard` passa a compor a mensagem de timeout com a etapa e o recurso pendentes (ex.: "aguardando tiles e imagens do mapa (N imagens externas sem concluir: …)"). Instrumentei as etapas: espera de tiles/imagens, `document.fonts.ready`, estabilização, preparação de recursos e render do html2canvas.
- **Fiel ao documento:** não elevei o limite; mantive o bloqueio de PDF vazio e o cancelamento. A correção dá ao desenvolvedor a causa concreta a tratar na VPS.

### D01 — Mundo único, navegação global (P1)
- **Como fiz:** portei `client/src/lib/world-map-policy.ts` (+ teste) da prévia. Em `GlobeViewer.tsx`, apliquei `noWrap` + `bounds` nos tiles, `maxBounds`/`maxBoundsViscosity` e `minZoom` calculado pela largura do contêiner (componente `WorldMapPolicy` com `useMap`, recalculado no `resize`). Sem restringir busca/navegação fora do Brasil.

### D02 — Busca por cidades e localidades (P1)
- **Como fiz:** em `server/ibgeLocalService.ts`, `searchIbgeByName` (índice IBGE local por nome, sem acento/caixa, aceita "Nome UF"), retornando centro do envelope e zoom de enquadramento. Exposta em `ibgeLocal.search`. Em `CoordinateSearch.tsx`, os resultados de cidade/localidade entram na mesma busca e navegam por coordenada; projetos/arquivos e coordenadas decimais/UTM preservados.

### D03 — Limpeza completa do mapa (P1)
- **Como fiz:** em `GlobeViewer.tsx`, o "Limpar mapa" passou a emitir um `clearSignal` (após o reset remoto) que `IbgeLocalLayers` observa para desligar todas as camadas IBGE — ficando apenas a base. Sem excluir dados salvos.

---

## Remessa 2 — Estúdio: edição, escala e atlas (P1)

### D06 — Edição visual de elementos da folha
- **Como fiz:** em `client/src/pages/Estudio.tsx`, histórico de **desfazer/refazer** (botões e Ctrl+Z/Ctrl+Y) via `commitLayout`, **seleção** de elemento e **movimento por teclado** (setas; Shift = 10 mm) e **zoom da folha** (apenas visual, não altera a escala cartográfica do PDF).

### D07 — Formato, orientação e escala por produto
- **Como fiz:** nova prancha abre em **A3** (`defaultStudioPaper`), preservando o formato de produtos antigos. Adicionei o controle **"Escala 1:"** (vazio = automático), persistido no `config` e enviado à renderização/exportação (o backend já aceitava `scale`). O espaço de desenho A2 em mm é intencional; o papel apenas escala a saída.

### D10 — Mapas de situação, bases e enquadramento (parâmetros do atlas)
- **Como fiz:** a rota `renderAtlas` (`server/studioProductsRouter.ts`) passou a **repassar `layout`, `scale` e `background`** como o render individual, para que as posições dos elementos e a escala escolhida não se percam nas folhas do atlas.

---

## Remessa 3 — Simbologia avançada por produto

### D09 — Simbologia de áreas, linhas e pontos
- **Como fiz:** em `shared/studioLayout.ts`, tipo `StudioProductStyle` e validador `readStudioStyles` (contorno e preenchimento **independentes**, espessura em mm, símbolo e tamanho de ponto). Em `server/studioPranchaService.ts`, `resolveStyle` aplica o estilo do produto por camada no mapa e na legenda; pontos desenham símbolos geométricos (`studioSymbolPoints`) e a classificação da amostra de legenda foi corrigida (linha/ponto deixam de virar retângulo). `studioProductsRouter` repassa `styles`. Em `Estudio.tsx`, editor "Simbologia por camada". Campos ausentes caem no estilo padrão (compatível).

---

## Remessa 4 — Atlas por corredor da ADA

### D11 — Atlas por corredor com foco na ADA
- **Como fiz:** em `studioPranchaService.ts`, `planCorridorSheets` caminha o eixo projetado por comprimento acumulado (folhas north-up, lado menor por folha, curvas dentro do quadro), iniciando em **1:4500** (`linearAtlasScale`) e ajustável; `renderCorridorAtlas` gera índice + folhas de detalhe seguindo a ADA. O eixo é **generalizado** (camada designada ou a linha mais longa entre as escolhidas — sem ID fixo). Procedure `renderCorridorAtlas` e, no Estúdio, o **modo do atlas** (retangular preservado | corredor) com seletor de eixo, escala, grade e sobreposição.

---

## Remessa 5 — Atena integrada

### D15 — Atena pelo chat e pelas ferramentas
- **Como fiz:** em `server/atena/assistant.ts`, `buildRealDataContext(projectId?)` injeta o inventário de camadas do projeto (id, nome, tipo de geometria); o prompt orienta a **LISTAR camadas** a partir desse bloco e a **RESOLVER a camada citada** em pedidos (buffer/malha/mapa/atlas), apontando erro específico quando o nome não casa — nunca "comando não suportado" nem pedir código/SQL. Em `atenaChatRouter.ts`, `chat`/`history` aceitam `projectId` (com checagem de acesso) e threads por projeto. Em `AssistenteAtena.tsx`, seletor "Projeto em foco".

---

## Remessa 6 — Raster e conexões

### D14 — Processamento raster GeoTIFF/COG (serviço indisponível)
- **Como fiz:** em `server/rasterRouter.ts`, `ingestionAvailability` passa a revelar o **detalhe técnico** (variáveis de ambiente a provisionar) **somente a administradores**, para o desenvolvedor saber exatamente o que falta no worker/adaptador. Usuários seguem vendo apenas a razão amigável.
- **Pendência de infraestrutura (VPS):** habilitar a conversão COG exige configurar `ARQUEO_RASTER_WORKER_URL` **ou** `ARQUEO_RASTER_INGESTION_MODE=direct-local` com `ARQUEO_LOCAL_RASTER_ROOT` absoluto (GDAL instalado). É provisionamento, não falta de schema.

### D13 — Conexões e árvore institucional
- **Como fiz:** em `server/connectionsRouter.ts`, a descoberta de subcamadas deixou de **silenciar** falhas de origem como "sem camadas": classifica e mantém visível o diagnóstico (TLS, DNS, 403, tempo limite, redirecionamento) **sem desativar a validação TLS**. Em `ConnectionLayersControl.tsx`, o motivo específico é exibido. Lista vazia fica reservada a fontes que respondem sem publicar subcamadas.
- **Pendência de dados/origem:** as 4 conexões "não exibíveis por falta de índice" (RS IPHAE, MapBiomas, 2× ANA) precisam ter a camada/índice preenchidos no cadastro; FUNAI/INCRA legados dependem de diagnóstico da origem.

---

## Remessa 7 — Exportação, modelos e navegação

### D12 — Exportação de vetores em formatos alternativos
- **Como fiz:** expus o `server/vectorExportService.ts` já existente: `layers.export` (camada vetorial → GeoJSON/KML/Shapefile ZIP/GPX) e `geometries.exportFormats` (geometrias desenhadas, base64). `LayersPanel.tsx` ganhou o botão **Shapefile** ao lado de GeoJSON/KML. O arquivo original continua na aba Arquivos (exportação ≠ original). Shapefile/GPX exigem GDAL (`ogr2ogr`) no servidor, com erro claro quando ausente.

### D05 — Biblioteca de modelos cartográficos
- **Como fiz:** catálogo de modelos iniciais por finalidade (**Empreendimento, Meio físico, Arqueologia, Atlas**) em `Estudio.tsx`; cada modelo predefine folha/fundo/escala e **indica as camadas úteis**, sem inventar relevo, sítios ou resultados.

### D04 — Navegação dentro do projeto
- **Como fiz:** adicionei o botão **"Ver no mapa geral"** no cabeçalho do projeto (retorno claro ao mapa geral, afordância da prévia), preservando abas e rotas publicadas. A reorganização visual completa (gerenciamento x produção) é P2 incremental.

### D08 — Logos da empresa e do cliente
- **Situação:** o mecanismo de upload/seleção e persistência (`studio_brands`, migração 0024) já funciona. O "catálogo de empresa vazio" é **dado a cadastrar** (as marcas autorizadas do grupo), não defeito de código; sem alteração de código nesta remessa.

---

## Validação executada
- `npx tsc --noEmit`: limpo em todas as remessas e no conjunto final.
- `npx vitest run`: as únicas falhas são ambientais (MySQL e `python3`/GDAL ausentes na máquina local), não relacionadas às alterações.
- `npm run build`: client + `dist/index.js` gerados com sucesso.
- Novo teste unitário: `client/src/lib/world-map-policy.test.ts` (D01).

## O que ainda depende da VPS (homologação)
- D14: provisionar o worker/adaptador raster (GDAL e diretórios/fila).
- D13: preencher índices das 4 conexões e diagnosticar origens legadas.
- D08: cadastrar as marcas autorizadas.
- Conferência cartográfica dos PDFs (escala, CRS, legenda) e do atlas extenso em homologação, conforme o relatório.
