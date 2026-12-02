# Comparativo funcional e tecnico do Geoportal em 02 de dezembro de 2026

Documento preparado por Codex. Consulta da interface publicada e fontes fixadas por SHA. Somente documentacao; nenhuma alteracao de comportamento, schema ou deploy.

## Evidencia e limites

A rodada registrou 35 itens. Projetos de referencia e de producao possuem dados diferentes: contagens nao indicam migracoes faltantes. Ensaios persistentes ocorreram apenas em projeto de QA. O relatorio ilustrado e os dados de recorte ficam fora do repositorio publico.

## Branches consultadas

- Geoportal default: 03233fef0da54c601e0ba9833746c402c3d0ad4e.
- feat/deploy-login-proprio: 956d812db25bab0b2c259ea8438689ae61463b04.
- codex/previa-geoportal: bb1391dab9f36ca5b49a79fba5eb9e850ba9db56.
- Checkout local de referencia: a622d5829c8c2bff24e4034431678491c0754171, com alteracoes locais preservadas.

Nao foi encontrada branch remota main entre os heads retornados. O SHA efetivo da VPS nao foi inspecionado. O release-info publico preserva metadados antigos do ambiente Manus, portanto nao certifica a revisao implantada.

## Comparacoes e aceite

### D01 Zoom mundial sem repetição

**Prioridade:** P1. **Evidencia:** Falha reproduzida.

**Referencia:** A prévia mantém um único mundo e permite navegação global. A regra não restringe o Geoportal ao território brasileiro.

**Publicado:** No publicado, oito acionamentos de Afastar atingiram um enquadramento com várias cópias horizontais do mundo e grandes faixas cinzas. O globo 3D, por sua vez, renderizou normalmente.

**Operacao:** O zoom altera a extensão cartográfica e a solicitação de tiles. Repetir o mundo prejudica a orientação; a auditoria não mediu bytes, memória ou tempo para quantificar eventual sobrecarga.

**Recomendacao:** Portar a política mundial da prévia para o mapa 2D real: limites do Web Mercator, noWrap nos tiles e zoom mínimo calculado pela largura. Conferir também as fontes base alternativas.

**Aceite:** Afastar até o limite em janelas larga e estreita; arrastar para leste e oeste; confirmar um único mundo, sem restringir a busca fora do Brasil. Repetir ao trocar a base e ao voltar do 3D.

**Schema e integracao:** Código de interface e tiles. Não exige DDL para a correção observada.

Fontes: [client/src/lib/world-map-policy.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/client/src/lib/world-map-policy.ts), [client/src/components/GlobeViewer.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/GlobeViewer.tsx).

### D02 Busca por cidades e localidades

**Prioridade:** P1. **Evidencia:** Diferença funcional.

**Referencia:** A busca da prévia aceita projetos, arquivos, cidades e coordenadas. Caucaia retornou o município CE, a localidade CE e Caucaia do Alto SP, com identificação do IBGE.

**Publicado:** A mesma palavra no publicado retornou Nenhum resultado encontrado. A busca por coordenadas decimais de teste funcionou e enquadrou Caucaia e Fortaleza.

**Operacao:** A pessoa digita o nome, escolhe um resultado qualificado por tipo e UF e o mapa enquadra o objeto. Coordenadas devem continuar disponíveis no mesmo campo.

**Recomendacao:** Integrar o índice de municípios e localidades e a resolução de geometrias ao componente de busca real. Preservar os filtros de acesso dos resultados de projetos e arquivos.

**Aceite:** Buscar Caucaia, São Luís MA e um projeto autorizado; distinguir homônimos, enquadrar a escolha e fechar o painel. Coordenadas decimais e UTM devem continuar funcionando. Verificar resposta vazia e falha de fonte.

**Schema e integracao:** Código e dados de busca. Banco novo só será necessário se a estratégia aprovada persistir um índice próprio; não é consequência automática desta falha.

Fontes: [preview/previa-busca.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-busca.tsx), [client/src/components/CoordinateSearch.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/CoordinateSearch.tsx).

### D03 Limpeza completa do mapa

**Prioridade:** P1. **Evidencia:** Funcionamento parcial.

**Referencia:** O resultado solicitado é manter somente o mapa-base e permitir religar as camadas e os projetos. O usuário não deve precisar descobrir vários comandos de limpeza.

**Publicado:** O botão publicado desativou a conexão IPHAN usada no ensaio, mas manteve Municípios marcado no painel IBGE, com limites e rótulos no mapa.

**Operacao:** Limpar mapa deve limpar a visualização pessoal, seleções, overlays temporários e consultas abertas. A ação não deve excluir arquivos, projetos, camadas ou produtos salvos.

**Recomendacao:** No código examinado, clearMainMap chama connections.disableAll e projectSelection.set, sem reset equivalente do estado local IBGE. Incluir esse estado e os demais providers no contrato de limpeza.

**Aceite:** Ligar projeto, municípios, estados, IPHAN e uma consulta; limpar; confirmar que ficou só a base e que todos os controles refletem desligado. Religar cada item e recarregar sem perda dos dados.

**Schema e integracao:** Interface e preferências de visualização. Conferir o alcance por usuário de disableAll; não ampliar o reset para outros usuários.

Fontes: [client/src/components/GlobeViewer.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/GlobeViewer.tsx), [client/src/components/IbgeLocalLayers.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/IbgeLocalLayers.tsx), [preview/previa-local-fluxos.mts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-local-fluxos.mts).

### D04 Navegação dentro do projeto

**Prioridade:** P2. **Evidencia:** Diferença de apresentação e fluxo.

**Referencia:** A prévia reúne Informações, Membros e Histórico em Gerenciar projeto, oferece Ver no mapa geral e Atena no cabeçalho, e separa Camadas, Análises e Resultados no workspace.

**Publicado:** O publicado conserva Visão Geral, Membros, Arquivos, Mapa e Análise, Estúdio, Plantas e Histórico como abas, além de uma coluna contínua de cartões. Os cartões já podem recolher em vários trechos.

**Operacao:** O fluxo esperado parte do projeto, abre a ferramenta mantendo seu contexto e permite voltar ao projeto ou ao mapa geral. Gerenciar membros e arquivos não deve competir visualmente com a construção cartográfica.

**Recomendacao:** Portar a navegação contextual como componentes reais, preservando as rotas publicadas e recursos de Plantas. Separar ações de gerenciamento e de produção; manter o comportamento em telas menores.

**Aceite:** Percorrer projeto, análise, Estúdio, arquivos e mapa geral; voltar mantendo projeto, produto e aba. Testar URL direta, recarga e histórico do navegador sem criar telas órfãs.

**Schema e integracao:** Interface e roteamento. Nenhum DDL identificado para reorganizar esses controles.

Fontes: [preview/previa-local.config.mts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-local.config.mts), [client/src/pages/ProjectDetail.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/pages/ProjectDetail.tsx).

### D05 Biblioteca de modelos cartográficos

**Prioridade:** P1. **Evidencia:** Paridade ainda incompleta.

**Referencia:** A prévia agrupa modelos em Empreendimento, Meio físico, Arqueologia e Atlas. Cada modelo informa as camadas necessárias; os nomes ainda podem ser refinados conforme a orientação do usuário.

**Publicado:** O Estúdio publicado possui biblioteca de pranchas, criação, salvamento e duplicação. Na página Atena há modelos especializados, com alguns bloqueados. Não foi encontrada a mesma biblioteca temática dentro do Estúdio examinado.

**Operacao:** A pessoa escolhe uma finalidade, verifica dados faltantes, monta o mapa com as camadas do projeto e salva um produto reeditável. Um modelo não deve inventar relevo, sítios, poços ou resultados de campo.

**Recomendacao:** Criar um catálogo compartilhado entre Estúdio e Atena, distinguindo modelo, produto salvo e resultado exportado. Reaproveitar studio_products e validar o contrato de config; retirar associações a um projeto ou camada de ID fixo.

**Aceite:** Abrir localização, influência, topografia, malha planejada e corredor; informar requisitos faltantes; salvar e reabrir como produtos do projeto. Criar por Atena deve alimentar a mesma biblioteca.

**Schema e integracao:** Integração de interface e API. A tabela studio_products já existe na migração 0020; novos campos em JSON devem ter contrato e versão, sem presumir DDL adicional.

Fontes: [preview/previa-produtos.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-produtos.tsx), [client/src/pages/Estudio.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/pages/Estudio.tsx), [server/studioProductsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioProductsRouter.ts).

### D06 Edição visual de elementos da folha

**Prioridade:** P1. **Evidencia:** Paridade ainda incompleta.

**Referencia:** A prévia oferece Prévia, Editar elementos e Enquadrar mapa; seleção múltipla, guias, alinhamento, distribuição com espaçamento igual, desfazer, refazer e zoom da folha.

**Publicado:** O publicado permite arrastar e redimensionar mapa principal, legenda, norte e os dois mapas de situação. Esses recursos básicos existem; não se deve descrevê-los como ausentes.

**Operacao:** Arrastar um elemento altera sua posição na folha. Enquadrar altera o conteúdo geográfico dentro do quadro. Zoom da folha muda a visualização do editor, sem alterar a escala cartográfica do PDF.

**Recomendacao:** Levar os modos e o histórico de edição da prévia ao editor real. Salvar posições e dimensões por produto; manter coordenadas da folha consistentes ao trocar papel e orientação.

**Aceite:** Selecionar três elementos, distribuir, desfazer e refazer; mover por teclado; redimensionar sem sair da folha; salvar, reabrir e comparar o PDF. Zoom da folha não pode alterar a escala do mapa.

**Schema e integracao:** Principalmente interface e contrato de configuração. A existência de uma coluna JSON não elimina a necessidade de validar versões e compatibilidade dos layouts.

Fontes: [preview/previa-produtos.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-produtos.tsx), [client/src/pages/Estudio.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/pages/Estudio.tsx), [shared/studioLayout.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/shared/studioLayout.ts).

### D07 Formato orientação e escala por produto

**Prioridade:** P1. **Evidencia:** Padrão divergente.

**Referencia:** A diretriz de novos mapas é A3 paisagem, com A4, A2, A1 e A0 e orientação vertical ou horizontal disponíveis. A escala principal deve ser explícita e ajustável.

**Publicado:** Uma nova prancha publicada abriu em A2 paisagem. Os seletores A4 a A0 e orientação estão presentes. O backend aceita scale no render individual, mas o Estúdio examinado não oferece o mesmo controle de escala da prévia.

**Operacao:** Papel determina o espaço físico; orientação gira a folha; escala determina a relação entre distância no terreno e no papel. Alterar um deles exige recalcular ou avisar sobre o enquadramento.

**Recomendacao:** Unificar o padrão entre o cliente e shared/studioLayout.ts. A constante defaultStudioPaper já é A3 nessa fonte, enquanto Estudio.tsx inicializa A2. Expor a escala aceita pela API e persistir a escolha.

**Aceite:** Criar novo mapa em A3 paisagem; alternar A4 retrato e A2 paisagem; conferir legenda dentro da folha e valores salvos. Preservar o formato de produtos antigos; imprimir a 100 por cento, sem ajuste automático.

**Schema e integracao:** Código e configuração dos produtos. Não alterar em massa os formatos de mapas já salvos.

Fontes: [client/src/pages/Estudio.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/pages/Estudio.tsx), [shared/studioLayout.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/shared/studioLayout.ts), [server/studioProductsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioProductsRouter.ts).

### D08 Logos da empresa e do cliente

**Prioridade:** P2. **Evidencia:** Cadastro disponível com dados faltantes.

**Referencia:** O seletor da prévia contém Grupo Arqueo, Arqueocean, Arqueogis e Arqueoproject. A captura adicional mostra Arqueoproject e um cliente fictício selecionados, sem alteração do produto nesta auditoria.

**Publicado:** O publicado possui upload separado para empresa e cliente. O catálogo de empresa examinado oferecia somente Sem marca da empresa. Isso não prova falha de upload nem falta da tabela.

**Operacao:** A pessoa escolhe a empresa responsável e o cliente, ou carrega suas imagens; o produto guarda as referências e o PDF inclui as duas marcas com proporção preservada.

**Recomendacao:** Cadastrar as marcas autorizadas, conferir leitura das imagens no servidor e persistência das referências. Definir o alcance das marcas por empresa ou projeto e manter a opção de deixar uma posição vazia.

**Aceite:** Cadastrar duas imagens de teste, selecionar, salvar, recarregar e exportar A3 paisagem. Conferir nitidez, transparência, proporção e manutenção das duas marcas na cópia e nas folhas do atlas.

**Schema e integracao:** Primeiro conferir dados e acesso: a migração 0024 já define studio_brands. Não reaplicar CREATE TABLE para resolver um catálogo vazio.

Fontes: [drizzle/0024_studio_brands.sql](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/drizzle/0024_studio_brands.sql), [server/studioProductsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioProductsRouter.ts), [preview/previa-produtos.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-produtos.tsx).

### D09 Simbologia de áreas linhas e pontos

**Prioridade:** P2. **Evidencia:** Escopos de edição diferentes.

**Referencia:** No Estúdio da prévia, a AII tem cor de contorno independente da cor do preenchimento, espessura em milímetros e transparência. Pontos têm cor, tamanho e galeria de nove símbolos geométricos.

**Publicado:** O editor básico do workspace publicado oferece Cor, Espessura e Preenchimento em porcentagem. O próprio workspace da prévia também conserva esse editor básico: o diferencial avançado demonstrado está no Estúdio.

**Operacao:** O estilo do produto define como a camada sai no mapa e na legenda. Isso deve ser distinguido do estilo padrão da camada compartilhada, para evitar alterar outros mapas ao editar uma prancha.

**Recomendacao:** Reconciliar areaStyles e vectorStyles do produto com o renderizador real. A estrutura RenderLayer examinada suporta color, weight e fillOpacity; ampliar o contrato para fillColor, contorno e símbolos sem perder compatibilidade.

**Aceite:** Na AII, usar contorno azul e preenchimento distinto com transparência; no eixo mudar espessura; nos pontos escolher símbolo e tamanho. Salvar e conferir mapa, legenda e PDF, inclusive cópia e atlas.

**Schema e integracao:** Interface, API e renderização. Campos em config JSON podem bastar, mas o estilo padrão da camada e o estilo do produto devem ter precedência definida.

Fontes: [preview/previa-produtos.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-produtos.tsx), [server/studioPranchaService.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioPranchaService.ts), [client/src/components/ProjectGeoWorkspace.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/ProjectGeoWorkspace.tsx).

### D10 Mapas de situação bases e enquadramento

**Prioridade:** P1. **Evidencia:** Recursos presentes com paridade pendente.

**Referencia:** Brasil e região do empreendimento são os dois mapas de situação padrão. A prévia permite escolher o quadro de edição, a base, as camadas e o enquadramento de cada quadro, mantendo escala dinâmica.

**Publicado:** Os dois mapas de situação aparecem nos PDFs publicados. O Estúdio tem Fundo do mapa, mas não foi encontrado o mesmo controle independente por quadro. No código da rota de atlas, background e layout não são repassados como no render individual.

**Operacao:** O quadro principal mostra a área de trabalho; Brasil localiza nacionalmente; o quadro regional situa o empreendimento. Aproximar feições dentro de um quadro deve atualizar sua escala, sem mover o elemento na folha.

**Recomendacao:** Preservar os dois insets existentes e acrescentar estado por quadro. Unificar parâmetros de renderização individual e atlas para que fundo, layout, marcas e estilos não sejam perdidos em um dos caminhos.

**Aceite:** Mudar só a base regional, aproximar só o principal e manter Brasil; salvar e reabrir. Exportar mapa e atlas e verificar que cada quadro mantém sua base, extensão, referência espacial e escala declarada.

**Schema e integracao:** Contrato de produto e renderização. O risco de perda de parâmetros no atlas é uma observação estática da branch examinada, não um teste exaustivo de todos os fundos.

Fontes: [preview/previa-produtos.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-produtos.tsx), [server/studioProductsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioProductsRouter.ts), [server/studioPranchaService.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioPranchaService.ts).

### D11 Atlas por corredor com foco na ADA

**Prioridade:** P1. **Evidencia:** Modo de atlas diferente.

**Referencia:** Para empreendimentos lineares, a diretriz é começar em 1 para 4500, A3 paisagem, com foco na ADA, índice e folhas de detalhe. A escala continua ajustável quando necessário.

**Publicado:** O Estúdio publicado exportou atlas por colunas e linhas: índice mais quatro folhas. A página Atlas Automático mostra escalas predefinidas sem 4500. A constante linearAtlasScale existe no código compartilhado, mas isso não comprova um modo de corredor operacional.

**Operacao:** O corredor deve seguir o eixo e cobrir a ADA com folhas úteis e sobreposição configurável. A AII serve de contexto; usar todo seu envelope para um atlas de detalhe produz folhas inadequadas e volume excessivo.

**Recomendacao:** Adicionar um modo explícito de corredor ao contrato de atlas, com escala, eixo e ADA identificados por vínculo ao projeto. Preservar o atlas retangular como outra opção. Evitar IDs fixos e orientar revisão da continuidade do eixo.

**Aceite:** Gerar índice e amostra inicial, intermediária e final; cobrir toda ADA, manter sobreposição, sequência e localização no índice. A folha da prévia exportada conferiu 500 m em 111,111 mm, coerentes com 1 para 4500.

**Schema e integracao:** Motor e API de atlas, interface e config. A tabela 0020 já suporta configuração JSON. Avaliar job persistente se necessário para centenas de folhas; não presumir que o schema atual cobre todo o ciclo.

Fontes: [preview/previa-raster/angicos/prancha.mts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-raster/angicos/prancha.mts), [server/studioProductsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/studioProductsRouter.ts), [shared/studioLayout.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/shared/studioLayout.ts).

### D12 Exportação de vetores em formatos alternativos

**Prioridade:** P2. **Evidencia:** Diferença no acesso à exportação.

**Referencia:** A prévia oferece Arquivo original, Shapefile ZIP, KML e GeoJSON no menu de download da AII. Outros formatos devem ser oferecidos conforme geometria e suporte validado; GPX não foi demonstrado neste ensaio.

**Publicado:** A aba Arquivos publicada exibiu Download do original, sem o mesmo seletor. A branch de deploy contém vectorExportService.ts; portanto, a diferença pode envolver a integração da interface e o fluxo de exportação, não ausência total do conversor.

**Operacao:** A pessoa escolhe o formato e recebe geometria e atributos coerentes. Shapefile requer seus arquivos auxiliares; KML e GeoJSON têm regras próprias para coordenadas e codificação.

**Recomendacao:** Expor o serviço existente no contexto do projeto, com formatos compatíveis com o tipo de geometria. Manter nomes, atributos, códigos e processos IPHAN; separar exportação original de conversão.

**Aceite:** Baixar AII e malha em Shapefile, KML e GeoJSON; reabrir em GIS independente e conferir CRS, quantidade, tipos, acentos e atributos. Download original ficou inconclusivo pelo evento do navegador, não foi classificado como falha comprovada.

**Schema e integracao:** Integração UI e exportação. Conferir dependências reais do conversor e serviço antes de propor novas tabelas.

Fontes: [preview/previa-exportar-vetor.mts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-exportar-vetor.mts), [server/vectorExportService.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/vectorExportService.ts), [client/src/pages/ProjectDetail.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/pages/ProjectDetail.tsx).

### D13 Conexões e árvore institucional

**Prioridade:** P1. **Evidencia:** Integração parcial e fontes externas.

**Referencia:** A experiência solicitada é uma árvore por instituição e tema, com subcamadas e caixas para ligar e desligar. Cadastro, descoberta, disponibilidade e uso analítico precisam permanecer distinguíveis.

**Publicado:** O publicado listou 14 conexões e 71 serviços no catálogo federado. GetCapabilities trouxe subcamadas IPHAN e a imagem WMS de Empreendimentos FCA carregou. Quatro conexões cadastradas apareciam não exibíveis por falta de índice: RS IPHAE, MapBiomas e duas ANA.

**Operacao:** WMS desenha imagens e não fornece, sozinho, a relação de feições para cruzamentos ou planilhas. WFS, ArcGIS REST ou arquivo validado são necessários para atributos e análises conforme a fonte.

**Recomendacao:** Unificar as entradas da árvore e reduzir quadros duplicados de Bases oficiais, preservando a descoberta que já funciona. Corrigir configurações e índices, identificar cobertura, edição e licença, e manter erro de origem visível.

**Aceite:** Abrir instituição, carregar capacidades, ligar e desligar uma subcamada, conferir imagem e créditos. Validar atributos por um caminho vetorial separado. FUNAI legado com erro TLS e INCRA legado com DNS ou 403 exigem diagnóstico da origem; não desativar a validação TLS.

**Schema e integracao:** Configuração e dados de conexões, UI e fontes. DDL das migrações 0017 a 0022 só deve ser reconciliado se a inspeção do banco comprovar divergência.

Fontes: [client/src/components/IndeCatalogPanel.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/IndeCatalogPanel.tsx), [server/connectionsRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/connectionsRouter.ts), [drizzle/0017_map_connections.sql](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/drizzle/0017_map_connections.sql).

### D14 Processamento raster GeoTIFF e COG

**Prioridade:** P1. **Evidencia:** Serviço indisponível.

**Referencia:** O fluxo solicitado é importar GeoTIFF, processar como COG, visualizar o raster no projeto e usá-lo em mapa e atlas, com referência espacial e escala verificadas.

**Publicado:** O publicado informa que o processamento raster COG não está disponível nesse servidor e orienta guardar somente o TIFF original. A prévia mostra o formulário e adaptador local; a auditoria atual não refez a conversão raster ponta a ponta.

**Operacao:** Armazenar um TIFF não equivale a gerar COG, pirâmides, tiles e camada georreferenciada. A aplicação deve informar os estados de upload, validação, processamento, aprovação e disponibilidade.

**Recomendacao:** Conferir adaptador configurado, worker, ferramentas de conversão, diretórios e fila, com permissões por projeto. Identificar os requisitos reais a partir do rasterIngestionAdapter e da infraestrutura existente, sem instalar por tentativa.

**Aceite:** Com raster sintético georreferenciado, validar CRS, extensão, NoData, resolução e conversão COG; reabrir após recarga; exportar recorte e mapa com pixels reais. Conferir o arquivo gerado e a falha controlada do serviço.

**Schema e integracao:** Predominantemente infraestrutura e configuração. Não concluir que falta Drizzle apenas pela indisponibilidade do worker.

Fontes: [server/rasterIngestionAdapter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/rasterIngestionAdapter.ts), [server/rasterRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/rasterRouter.ts), [infra/worker/Dockerfile](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/infra/worker/Dockerfile).

### D15 Atena pelo chat e pelas ferramentas

**Prioridade:** P1. **Evidencia:** Interpretação diferente do cálculo.

**Referencia:** A diretriz é uma Atena geral do aplicativo, capaz de resolver o contexto, montar planos e acionar ferramentas existentes. No ensaio da prévia, buffer de 30 m no eixo preparou um plano confirmável, depois descartado.

**Publicado:** O publicado recusou a validação de um pedido de buffer com o nome explícito de um KML válido do QA. Listar camadas retornou comando não suportado em ambos. Pelo formulário, ADA, AID, AII e prévia de prospecção funcionaram.

**Operacao:** Interpretação de linguagem, resolução de camada, validação do plano, execução e abertura do resultado são etapas distintas. A existência do chat não comprova autonomia geral, e falha de interpretação não comprova falha do motor GIS.

**Recomendacao:** Unificar um registro de ferramentas com parâmetros, permissões, resultados e proveniência; reutilizar os mesmos serviços do formulário. O plano deve mostrar camadas resolvidas e erros específicos, sem solicitar código ou SQL arbitrário ao usuário.

**Aceite:** Pedir listar camadas, buffer, malha, mapa e atlas em linguagem natural; conferir os IDs resolvidos, revisão e execução autorizada. Salvar produtos no Estúdio, explicar bloqueios de fonte e impedir acesso a projetos não autorizados.

**Schema e integracao:** Integração de ferramentas e contratos, interpretação e observabilidade. atena_chat_messages e atena_memories existem na 0016; isso não prova que todos os pedidos usam essas estruturas.

Fontes: [server/atenaChatRouter.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/atenaChatRouter.ts), [server/atena/assistant.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/server/atena/assistant.ts), [preview/previa-local-fluxos.mts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/bb1391dab9f36ca5b49a79fba5eb9e850ba9db56/preview/previa-local-fluxos.mts).

### D16 Impressão da vista atual do mapa

**Prioridade:** P0. **Evidencia:** Falha bloqueadora reproduzida.

**Referencia:** O botão Imprimir mapa deve capturar a vista real com limites e pixels, apresentar a prévia e liberar um PDF válido. Esse fluxo é distinto da composição vetorial do Estúdio.

**Publicado:** Duas tentativas no projeto publicado 1 terminaram com Tempo limite da captura excedido; Baixar PDF ficou desabilitado. O Estúdio exportou A4 e A3 corretamente. O erro oklch não apareceu nesse ensaio.

**Operacao:** A captura depende de tiles, imagens, SVG e clonagem de estilos do mapa. O código da branch já contém normalização de cores modernas do Tailwind e tempo limite padrão de 20 segundos.

**Recomendacao:** Reproduzir e instrumentar as etapas de espera de tiles, imagens externas, clonagem e normalização de CSS. Corrigir a causa antes de apenas aumentar o limite. Manter o bloqueio de PDF vazio e o cancelamento.

**Aceite:** Abrir mapa estável, imprimir A4 e A3 paisagem, testar com e sem camada remota e repetir após zoom. Conferir que o PDF contém a vista correta, créditos e escala coerente; nenhuma captura de exemplo deve substituir a real.

**Schema e integracao:** Correção de captura no cliente e tratamento das fontes. Não há evidência de que DDL resolva o timeout observado.

Fontes: [client/src/lib/captureMapSnapshot.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/lib/captureMapSnapshot.ts), [client/src/components/MapPrintPreview.tsx](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/components/MapPrintPreview.tsx), [client/src/lib/mapPrintRender.ts](https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo/blob/956d812db25bab0b2c259ea8438689ae61463b04/client/src/lib/mapPrintRender.ts).

## Migrações e implantação

O journal da branch de deploy possui entradas 0000 a 0025; o checkout local da linha Geoportal examinado possui entradas ate 0014. Isto descreve arquivos de codigo, nao execucao comprovada na VPS.

- 0015: passwordHash para login proprio.
- 0016: mensagens, memorias Atena e observacoes.
- 0017 a 0022: conexoes, campo layer, seeds e grupos.
- 0020: studio_products e config JSON.
- 0023: iphan_knowledge.
- 0024: studio_brands.
- 0025: studio_plants e versoes JSON.

Salvar mapas e plantas, recarregar e copiar funcionou no QA. Nao reaplicar CREATE TABLE por diferenca visual. Conferir schema, indices e journal efetivos com consultas somente leitura antes de decidir qualquer DDL.

O script db:push dessa branch gera e aplica migracoes; nao e comando de diagnostico. Integrar recursos da previa de forma incremental, sem substituir login, armazenamento local e correcoes de deploy. As rotas previewProducts e previewMap pertencem ao middleware local e exigem generalizacao para servicos reais.

## Fluxos positivos para regressao

Preservar importacao KML valida, desenho, buffer, calculo estruturado ADA/AID/AII, previa de prospeccao, catalogo INDE/IPHAN, salvamento e copia de mapas e plantas, SVG e PDF A4/A3 e atlas retangular.

A grade do PDF A3 conferiu 1:400000; A4 1:500000; detalhes do atlas retangular 1:200000. A amostra do corredor da previa conferiu 1:4500. Esses resultados nao certificam todas as normas ABNT ou o atlas integral.

## Pendencias de verificacao

Nao foram homologados integralmente o acervo global Atena, todas as fichas IPHAN, todas as fontes remotas, exportacao integral de centenas de folhas, todos os papeis de acesso e restauracao de backup. A indisponibilidade do worker COG nao comprova falta de migracao Drizzle.

Autor da documentacao: Codex. Sem merge ou publicacao de capturas, coordenadas, segredos ou acervo.