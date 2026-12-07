# Geoportal — demandas priorizadas para o desenvolvedor

**Data:** 07/12/2026 · **Autor:** Codex · **Status:** proposta de backlog · **Publicado:** sem alteração.

Objetivo: converter os relatórios em demandas executáveis, sem repetir solicitações amplas ou tratar recursos já presentes como inexistentes. Este documento organiza trabalho; não implementa alterações.

Base: comparação de 07/12/2026 (C01–C74) e inventário ampliado (I01–I26). Não houve nova auditoria do site nesta consolidação. O desenvolvedor deve confirmar o estado atual antes de abrir uma correção já resolvida.

Destino de todas as implementações e testes: homologação isolada. O publicado deve permanecer intacto. Inspeção da VPS, quando disponível, é somente leitura nesta preparação.

Prioridades são uma recomendação de sequência. P0 = preparação ou gate que evita entrega incorreta; não significa que todo o site esteja indisponível. P1 = falhas e integrações centrais. P2 = equivalência funcional, organização e validações. P3 = definição de escopo ainda aberto.

Itens identificados como presentes nos relatórios entram como preservação/regressão, não como nova implementação. Pontos não comprovados entram como conferência antes de correção. Não criar migração Drizzle por dedução visual.

Não copiar ensaios fictícios, acervo bruto ou dados sensíveis para o Git público. Preservar trabalho de terceiros. Commits devem identificar o trabalho do Codex quando aplicável; publicação, merge e migração exigem etapa própria autorizada.

## Resumo

28 demandas: P0: 4; P1: 10; P2: 13; P3: 1. Todos os 74 itens comparativos e os 26 grupos do inventário têm destino nesta lista.

| ID | Prioridade | Demanda | Natureza |
| --- | --- | --- | --- |
| GP-01 | P0 | Identificar a versão e o banco realmente publicados | Conferência |
| GP-02 | P0 | Preparar homologação independente deste computador | Preparação técnica |
| GP-03 | P0 | Selecionar e mapear os dados que serão transferidos | Preparação de dados |
| GP-04 | P1 | Persistir as informações ampliadas do projeto | Integração |
| GP-05 | P1 | Levar o conhecimento revisado da Atena ao servidor | Integração |
| GP-06 | P1 | Preservar e reconciliar o acervo IPHAN | Conferência e integração |
| GP-07 | P1 | Salvar mapas e atlas como produtos reabríveis | Integração |
| GP-08 | P1 | Integrar plantas reais, camadas, imagens e logos | Integração |
| GP-09 | P1 | Validar o atlas completo com foco na ADA | Validação e correção |
| GP-10 | P1 | Corrigir e validar os dois caminhos de impressão | Correção |
| GP-11 | P1 | Dar destino ao botão Configurações do projeto | Correção |
| GP-12 | P1 | Eliminar repetição de mundos no zoom mínimo | Correção |
| GP-13 | P1 | Tornar a Atena contextual e clara sobre suas capacidades | Correção e integração |
| GP-14 | P2 | Organizar a navegação do projeto | Interface |
| GP-15 | P2 | Unificar downloads de vetores por formato | Integração |
| GP-16 | P2 | Reunir ferramentas GIS e parâmetros no workspace | Integração e validação |
| GP-17 | P2 | Completar a biblioteca de modelos sem fabricar dados | Integração |
| GP-18 | P2 | Completar a edição visual do Estúdio | Integração e correção de configuração |
| GP-19 | P2 | Consolidar catálogo e árvore de conexões | Interface e conferência |
| GP-20 | P2 | Validar e integrar as malhas e rótulos IBGE | Dados e validação |
| GP-21 | P2 | Integrar o destaque municipal de Palmares | Dados e integração |
| GP-22 | P2 | Integrar relevo e uso do solo com metadados corretos | Dados e integração |
| GP-23 | P2 | Levar os recortes culturais com cobertura e pendências | Dados e integração |
| GP-24 | P2 | Comprovar COG e atualização das fontes no ambiente próprio | Validação e operação |
| GP-25 | P2 | Validar busca, projetos recentes e limpeza do mapa | Validação e integração |
| GP-26 | P2 | Executar regressão de navegação, acessibilidade e carga | Validação |
| GP-27 | P3 | Definir o escopo restante de PDF de plantas e CAD | Decisão técnica delimitada |
| GP-28 | P0 | Conferir a entrega e preparar a decisão de publicação | Gate final — não é deploy |

## Sequência recomendada

1. Começar por GP-01 e GP-02; preparar GP-03 em paralelo apenas na documentação e nas cópias isoladas.
2. Resolver GP-10, GP-11 e GP-12 após preparar homologação; podem avançar sem esperar todas as funções novas.
3. Implantar persistência, conhecimento, acervo, produtos e plantas (GP-04 a GP-09), seguindo as dependências.
4. Completar interface, ferramentas, fontes e regressões P2. GP-13 depende da integração de conhecimento e produtos.
5. GP-27 entrega uma decisão de escopo, não um CAD completo. GP-28 acontece no fim do escopo aprovado e termina em uma proposta de publicação, sem executá-la.

## Critérios comuns de entrega

- Uma entrega deve informar o que mudou, o que foi preservado e o que ficou pendente.
- Anexar commit/PR, roteiro reproduzível, resultado esperado × obtido e capturas ou arquivos necessários para conferir.
- Quando houver persistência, demonstrar salvar, recarregar e reabrir com outro navegador autorizado; testar acesso negado.
- Quando houver produto cartográfico, anexar PDF/SVG/JSON aplicável e conferência de dimensões, escala, fontes e logos.
- Testes com efeitos devem usar projeto QA separado. Não usar dados do outro lote como se fossem o Lote 12.
- Somente marcar concluído quando os critérios do ticket passarem. Se faltar acesso ou dado, registrar impedimento e evidência; não inventar sucesso.

## P0 — demandas

### GP-01 — Identificar a versão e o banco realmente publicados

**Natureza:** Conferência. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Entregar um diagnóstico somente leitura com SHA do build servido, branch de origem, serviço/imagem em execução, histórico de migrações aplicado e diferenças de schema. Não executar generate/migrate/db:push para descobrir o estado.

**Como validar**
- Registrar evidência do SHA efetivamente servido, sem deduzi-lo apenas do nome da branch.
- Comparar o histórico aplicado com os arquivos do mesmo commit e listar divergências ou acesso ainda necessário.

**Dependências:** nenhuma.
**Origem nos relatórios:** C72, C73, I26.

### GP-02 — Preparar homologação independente deste computador

**Natureza:** Preparação técnica. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Preparar o ambiente de teste e os serviços necessários. Substituir caminhos Windows/QGIS fixos por configuração de ambiente e manter autenticação/permissões reais. Não levar usuário administrador fixo nem respostas simuladas para produção.

**Como validar**
- Iniciar em ambiente limpo sem depender das pastas pessoais do Codex.
- Testar dois perfis autorizados e uma tentativa sem permissão; comprovar isolamento do banco e dos arquivos do publicado.

**Dependências:** GP-01.
**Origem nos relatórios:** C57, C74, I01, I11, I23, I24.

### GP-03 — Selecionar e mapear os dados que serão transferidos

**Natureza:** Preparação de dados. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Entregar manifesto privado origem→destino por projeto, arquivo, versão e documento. Separar dados atuais, históricos e ensaios fictícios. Conferir os originais ANEEL e não copiar dados pelo número do ID local.

**Como validar**
- Lote 12 não pode sobrescrever o Lote 02 publicado.
- Identificar AII atual com 17 feições e eixo com cinco; manter AII antiga de sete e eixo antigo de uma apenas como histórico.
- Relacionar hashes, atributos e pendências; repetição do importador não deve duplicar dados.

**Dependências:** GP-01.
**Origem nos relatórios:** C12, C56, I02, I03, I04, I05, I06, I15, I25.

### GP-28 — Conferir a entrega e preparar a decisão de publicação

**Natureza:** Gate final — não é deploy. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Consolidar evidências dos tickets do escopo aprovado e provar backup/restauração em homologação. Listar pendências e migrações necessárias, plano de retorno e passos de publicação. Entregar para aprovação; não executar deploy neste pedido.

**Como validar**
- Cada ticket aprovado tem commit/PR, teste, evidência e resultado; nenhuma pendência é escondida como concluída.
- Restaurar banco e arquivos em ambiente separado e recuperar cadastro, conhecimento, camadas e produtos selecionados.
- Registrar build e plano de migração/retorno. Publicação somente após comando específico posterior.

**Dependências:** Escopo aprovado concluído; GP-01 e GP-02 obrigatórios.
**Origem nos relatórios:** C72, C73, C74, I26.


## P1 — demandas

### GP-04 — Persistir as informações ampliadas do projeto

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Disponibilizar identificação, cliente, estudo, fase, descrição, responsável, registro, processo IPHAN, CRS, créditos e logos. Salvar no servidor. Permitir cadastro incompleto com aviso laranja. Preservar produtos já aprovados.

**Como validar**
- Salvar parcialmente, recarregar e abrir em outro navegador autorizado.
- Aviso deve identificar os campos pendentes; usuário externo não deve ler ou alterar o cadastro.
- Trocar logo do projeto não deve reescrever produtos antigos silenciosamente.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C02, C03, C04, I12.

### GP-05 — Levar o conhecimento revisado da Atena ao servidor

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Implementar cadastro compartilhado com fonte, autoria, versão e revisão. Importar o manual sem sobrescrever edições humanas. Migrar os registros selecionados do navegador, mantendo três revisados e 27 pendentes até revisão válida.

**Como validar**
- Registro não revisado ou revogado não pode orientar uma nova ação.
- Pedido de atlas sem parâmetros explícitos deve recuperar ADA, A3 paisagem e 1:4.500 e citar a orientação usada.
- Parâmetro explícito do usuário prevalece; conflito deve ser apresentado. Revisão exige autorização no servidor.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C50, C51, I09, I10, I11.

### GP-06 — Preservar e reconciliar o acervo IPHAN

**Natureza:** Conferência e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Definir chave de identidade por procedência/camada e reconciliar as observações antes de importar. Preservar classificação, síntese, fonte, data, estados de consulta e campos de tipologia. Validar ficha e cruzamentos em amostra controlada.

**Como validar**
- Não importar 883 observações como 883 sítios únicos.
- Manter zero tipologias preenchidas no snapshot auditado; revisar a descrição com fonte em campo separado.
- Nome, código, classificação e síntese devem aparecer no clique; tipologia não confirmada deve continuar pendente, inclusive nas respostas da Atena.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C70, I07, I08.

### GP-07 — Salvar mapas e atlas como produtos reabríveis

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Separar modelo, produto, revisão e arquivo exportado. Persistir camadas, estilos, escala, folha, layout, marcas e parâmetros do atlas. Levar ao Estúdio os produtos selecionados do projeto e remapear seus IDs.

**Como validar**
- Criar, salvar, recarregar, abrir, editar e salvar como cópia.
- Original e cópia ficam disponíveis; editar a cópia não altera o original.
- Atlas reabre com índice, folha atual e parâmetros; não contabilizar as 17 entradas mistas como 17 produtos aprovados.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C23, C39, C41, I14.

### GP-08 — Integrar plantas reais, camadas, imagens e logos

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Adicionar organização de camadas, imagens e logos ao editor. Criar planta a partir das geometrias reais e fundo georreferenciado. Persistir snapshot, CRS, extensão, fonte e versões; identificar plantas sintéticas antigas.

**Como validar**
- Na amostra do Lote 12, preservar 17 + 1 + 1 + 5 feições e os atributos.
- Salvar, abrir em outro navegador e exportar JSON/SVG com fundo alinhado e as duas logos.
- Não permitir deslocamento independente do fundo como se fosse logo; alteração da fonte exige nova geração explícita. Preservar versões anteriores.

**Dependências:** GP-02; GP-03; GP-04.
**Origem nos relatórios:** C43, C44, C45, C46, C47, C49, I13, I15.

### GP-09 — Validar o atlas completo com foco na ADA

**Natureza:** Validação e correção. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Reutilizar o corredor já existente e conferir a geração completa, com índice, sobreposição, numeração e cobertura da ADA. Usar A3 paisagem e escala inicial 1:4.500 ajustável. Testar eixo com mais de um segmento.

**Como validar**
- A ADA não pode ter lacunas entre folhas, inclusive nas junções e curvas.
- Validar índice e todas as folhas quanto a extensão e escala; conferir visualmente início, meio, fim e junções.
- Reabrir o atlas salvo e gerar a mesma configuração. Não extrapolar validação de uma folha para o conjunto inteiro.

**Dependências:** GP-03; GP-07.
**Origem nos relatórios:** C40, C42.

### GP-10 — Corrigir e validar os dois caminhos de impressão

**Natureza:** Correção. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Reproduzir a falha da captura direta e identificar camada/tile responsável. Aguardar estabilidade da vista, permitir nova tentativa e mostrar diagnóstico. Preservar a exportação do Estúdio que já funcionou.

**Como validar**
- Gerar PDFs A4 e A3 paisagem com vista estável e conteúdo real.
- Simular tile indisponível: informar a causa e impedir PDF parcial silencioso; nova tentativa deve funcionar após recuperação.
- Conferir dimensões físicas e amostra de escala em X/Y. Só tratar oklch se o erro for reproduzido.

**Dependências:** GP-02.
**Origem nos relatórios:** C21, C37, C38.

### GP-11 — Dar destino ao botão Configurações do projeto

**Natureza:** Correção. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Ligar o botão à configuração autorizada do projeto ou removê-lo enquanto não houver função. Não deixar controle sem ação.

**Como validar**
- Com perfil de edição, clique deve abrir tela/painel com retorno definido.
- Sem permissão, o usuário não pode alterar configurações.

**Dependências:** GP-02.
**Origem nos relatórios:** C05.

### GP-12 — Eliminar repetição de mundos no zoom mínimo

**Natureza:** Correção. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Ajustar zoom mínimo e repetição horizontal conforme o viewport, mantendo navegação mundial. Não restringir o Geoportal ao Brasil.

**Como validar**
- Afastar e arrastar em janelas estreita e larga sem repetir continentes e sem grandes faixas vazias indevidas.
- Continuar navegando para outros países e conseguir retornar ao enquadramento do projeto.

**Dependências:** GP-02.
**Origem nos relatórios:** C65.

### GP-13 — Tornar a Atena contextual e clara sobre suas capacidades

**Natureza:** Correção e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Responder perguntas sobre ferramentas em linguagem natural sem executá-las. Abrir a Atena pelo Estúdio com contexto do projeto/produto. Manter plano, confirmação e bloqueios de modelos sem dados. Não prometer autonomia geral por haver chat.

**Como validar**
- Perguntar quais ferramentas estão disponíveis deve produzir resposta útil e fiel ao usuário autorizado.
- Pedido de mapa/planta/atlas usa o projeto correto; sem confirmação não grava resultados.
- Testar um segundo projeto e uma tentativa de ação não autorizada. Quando usar conhecimento revisado, citar a fonte.

**Dependências:** GP-02; GP-05; GP-07.
**Origem nos relatórios:** C52, C53, C54, C55, I11.


## P2 — demandas

### GP-14 — Organizar a navegação do projeto

**Natureza:** Interface. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Reunir Informações/Membros/Histórico em Gerenciar projeto e priorizar Arquivos, Mapa & Análise, Mapas e Atlas e Plantas. Agrupar Camadas/Análises/Resultados, recolher cards, simplificar menus e preservar retorno à aba de origem.

**Como validar**
- Membros e histórico continuam disponíveis; não enviar convite durante teste em projeto real.
- Alternar áreas sem perder seleção/produto e voltar do mapa geral ao mesmo projeto.
- Busca de arquivos funciona, menus não ficam atrás da barra e informações secundárias não cobrem o mapa.

**Dependências:** GP-04; GP-07.
**Origem nos relatórios:** C01, C06, C07, C09, C15, C20, C66, C68.

### GP-15 — Unificar downloads de vetores por formato

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Oferecer original, Shapefile ZIP, KML, GeoJSON e GPX nos pontos adequados. Reutilizar o exportador local existente; GPX é restrito a geometrias compatíveis. Preservar atributos, nomes e processo IPHAN.

**Como validar**
- Exportar e reimportar pontos, linhas e polígonos nos formatos suportados, conferindo feições, atributos e CRS.
- GPX aparece onde há pontos/linhas compatíveis; polígono deve informar incompatibilidade.
- Arquivo baixado deve ter extensão e conteúdo coerentes. Não concluir ausência de GPX apenas pelo menu antigo de arquivos.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C10, C11, I24.

### GP-16 — Reunir ferramentas GIS e parâmetros no workspace

**Natureza:** Integração e validação. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Disponibilizar ADA/AID/AII, desenho e malha no projeto. Carregar parâmetros por empreendimento; distinguir AID medida do eixo de AID medida da ADA. Preservar árvore, seleção analítica e simbologia existentes.

**Como validar**
- Em amostra controlada, revisar origem/largura, calcular, salvar e reabrir resultado com proveniência.
- Gerar malha e conferir espaçamento, formato e exportação.
- Visibilidade não deve alterar seleção analítica; estilos de contorno, preenchimento, linha e ponto devem persistir e sair no PDF.

**Dependências:** GP-03; GP-15.
**Origem nos relatórios:** C16, C17, C18, C19, C22, C36, C56.

### GP-17 — Completar a biblioteca de modelos sem fabricar dados

**Natureza:** Integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Trazer os 12 tipos da prévia e os layouts selecionados de referência. Separar relevo, topografia, uso do solo, detalhe, delimitação de sítio, planejado, executado e comparativo. Preservar A3 paisagem e situações Brasil/região.

**Como validar**
- Cada modelo declara as camadas necessárias e aplica uma configuração editável.
- Dados insuficientes bloqueiam o resultado com explicação; não criar sítio ou relevo fictício.
- Novos modelos não alteram produtos existentes; conferir layout com referências Bruno quando aplicável.

**Dependências:** GP-07.
**Origem nos relatórios:** C24, C25, C26, C27, I14, I22.

### GP-18 — Completar a edição visual do Estúdio

**Natureza:** Integração e correção de configuração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Adicionar multisseleção, distribuição, alinhamento, guias/travas e zoom/arraste das feições por quadro. Separar zoom da folha de enquadramento cartográfico. Exibir aviso de corte e controlar logos/fundos por produto.

**Como validar**
- Selecionar três elementos, distribuir, desfazer/refazer, salvar e reabrir com posições preservadas.
- Ajustar feições no principal e nos dois mapas de situação; escala acompanha o conteúdo.
- Legenda/logos ficam dentro da folha ao mudar formato/orientação; mapa de localização completo não corta a referência sem aviso explícito.

**Dependências:** GP-04; GP-07.
**Origem nos relatórios:** C28, C29, C30, C31, C32, C33, C34, C35, I13.

### GP-19 — Consolidar catálogo e árvore de conexões

**Natureza:** Interface e conferência. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Manter uma lista de conexões e organizar tema → fonte → subcamada. Remover quadros redundantes sem perder diagnósticos. Reutilizar descoberta IPHAN já presente e reconciliar registros fixos/persistidos antes de criar novos.

**Como validar**
- Abrir grupo, buscar subcamada, ligar, desligar e fechar o painel mantendo seleção.
- Preservar fontes já cadastradas sem duplicatas; mostrar cobertura, procedência e falhas.
- Distinguir imagem WMS de dado analítico; não considerar conexão validada só pelo cadastro.

**Dependências:** GP-02; GP-03.
**Origem nos relatórios:** C58, C59, C60, C61, I20.

### GP-20 — Validar e integrar as malhas e rótulos IBGE

**Natureza:** Dados e validação. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Conferir edição, códigos, simplificação e duplicidades dos arquivos locais antes de integrá-los. Usar municípios do empreendimento nos projetos e disponibilidade nacional no mapa geral, com controle por zoom.

**Como validar**
- Rótulos trazem nomes oficiais e códigos; recorte por projeto não carrega todo o país desnecessariamente.
- Explicar a contagem de 5.573 feições do arquivo em vez de tratá-la como total oficial certificado.
- Testar recorte, nomes com acentos, homônimos e desempenho sem travar.

**Dependências:** GP-03; GP-19.
**Origem nos relatórios:** C62, I16.

### GP-21 — Integrar o destaque municipal de Palmares

**Natureza:** Dados e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Reproduzir a junção do cadastro com códigos IBGE e levar fonte/data/hash e pendências. Representar municípios com comunidades certificadas; não apresentar limite municipal como território quilombola.

**Como validar**
- Reproduzir os 1.120 códigos encontrados no snapshot e revisar seis códigos sem correspondência e seis linhas sem código.
- Ligar/desligar no mapa e mostrar a natureza municipal do destaque e a fonte ao consultar.

**Dependências:** GP-20.
**Origem nos relatórios:** C62, I17.

### GP-22 — Integrar relevo e uso do solo com metadados corretos

**Natureza:** Dados e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Disponibilizar os derivados Copernicus locais e o WorldCover selecionados, preservando originais, CRS e procedimento; manter MapBiomas visual separado de dados para análise quantitativa. Generalizar cobertura só com fonte adequada.

**Como validar**
- Conferir elevação, sombreado, declividade e curvas de 20 m; registrar resolução e transformação usadas.
- Uma classe/área analítica não pode ser inferida apenas da cor de um tile estilizado.
- Explicar que os derivados locais têm cobertura limitada e não equivalem a levantamento topográfico de campo.

**Dependências:** GP-02; GP-03; GP-19.
**Origem nos relatórios:** C62, C69, I18, I19.

### GP-23 — Levar os recortes culturais com cobertura e pendências

**Natureza:** Dados e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Selecionar os arquivos culturais aptos, incluindo os ainda não versionados, e organizar por estado/município/esfera de proteção. Preservar pendências de localização e distinguir inventário, tombamento e imaterial.

**Como validar**
- Informar quando a cobertura é apenas Fortaleza, Natal ou outro município.
- Cada bem localizado deve ter fonte e geometria revisada; não criar ponto exato para registro pendente.
- Conferir a lista de arquivos da entrega; simples pull não é prova de transferência dos não versionados.

**Dependências:** GP-03; GP-19.
**Origem nos relatórios:** C62, C63, I21.

### GP-24 — Comprovar COG e atualização das fontes no ambiente próprio

**Natureza:** Validação e operação. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Testar guardar TIFF versus processar COG, fila/worker, recorte, tiles e armazenamento. Para CECAV e outras fontes, definir atualização, versão e tratamento de falha; quando adotada cópia local, comprovar rotina de 30 dias.

**Como validar**
- GeoTIFF sintético em homologação produz COG válido com pirâmides e recorte real após recarga.
- Não copiar status completed dos ensaios como prova do worker da VPS.
- Simular fonte indisponível e atualização inválida; manter última versão válida identificada e logs.

**Dependências:** GP-02; GP-03; GP-19.
**Origem nos relatórios:** C13, C14, C69, I23.

### GP-25 — Validar busca, projetos recentes e limpeza do mapa

**Natureza:** Validação e integração. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Preservar a busca por cidade já funcional e testar projeto, arquivo e coordenadas. Ordenar recentes por usuário e restaurar seleção/retorno entre projeto e mapa geral. Validar Limpar mapa sem apagar dados.

**Como validar**
- Abrir A e depois B; B deve aparecer primeiro para aquele usuário após recarga.
- Pesquisar Caucaia, um homônimo, projeto, arquivo e coordenada com resultado identificado.
- Ligar projeto/IBGE/IPHAN, limpar e reativar: só o fundo permanece após limpar, sem apagar camadas ou afetar outros usuários.

**Dependências:** GP-14; GP-19; GP-20.
**Origem nos relatórios:** C08, C64, C66, C67, I16.

### GP-26 — Executar regressão de navegação, acessibilidade e carga

**Natureza:** Validação. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Testar os fluxos existentes em teclado e janela estreita/larga; corrigir nomes genéricos e rótulos de desenho em inglês. Testar 3D, medição e carga representativa sem presumir funcionamento pela presença dos botões.

**Como validar**
- Foco e nomes acessíveis permitem identificar e operar controles essenciais.
- Não há menu oculto atrás da barra nem mapa em branco após alternar áreas/modo.
- Registrar resultado, limitações e erros de 3D, medição e carga; corrigir defeitos reproduzidos, sem declarar conformidade integral apenas por screenshots.

**Dependências:** GP-12; GP-14; GP-19.
**Origem nos relatórios:** C71.


## P3 — demandas

### GP-27 — Definir o escopo restante de PDF de plantas e CAD

**Natureza:** Decisão técnica delimitada. **Destino:** Homologação isolada. **Status:** a planejar.

**O que entregar**
Entregar proposta curta para PDF direto de Plantas e eventual importação DWG/DXF: formatos, geometrias, limites, escala, bibliotecas/serviços e custo operacional. O link Arquivos CAD não comprova importador. Não implementar editor CAD completo por inferência.

**Como validar**
- Separar o que já existe (JSON/SVG e desenho básico) do que precisa ser desenvolvido.
- Após escolha do escopo, desdobrar cada novo recurso em ticket próprio com arquivo de teste e critério de escala.

**Dependências:** GP-08; GP-15.
**Origem nos relatórios:** C48, C11, I24.

## Cobertura e rastreabilidade

As referências abaixo garantem que nenhum item foi descartado. Um recurso presente pode estar associado a uma demanda de preservação ou teste; isso não significa que deva ser refeito.

| Referência | Demanda(s) |
| --- | --- |
| C01 | GP-14 |
| C02 | GP-04 |
| C03 | GP-04 |
| C04 | GP-04 |
| C05 | GP-11 |
| C06 | GP-14 |
| C07 | GP-14 |
| C08 | GP-25 |
| C09 | GP-14 |
| C10 | GP-15 |
| C11 | GP-15, GP-27 |
| C12 | GP-03 |
| C13 | GP-24 |
| C14 | GP-24 |
| C15 | GP-14 |
| C16 | GP-16 |
| C17 | GP-16 |
| C18 | GP-16 |
| C19 | GP-16 |
| C20 | GP-14 |
| C21 | GP-10 |
| C22 | GP-16 |
| C23 | GP-07 |
| C24 | GP-17 |
| C25 | GP-17 |
| C26 | GP-17 |
| C27 | GP-17 |
| C28 | GP-18 |
| C29 | GP-18 |
| C30 | GP-18 |
| C31 | GP-18 |
| C32 | GP-18 |
| C33 | GP-18 |
| C34 | GP-18 |
| C35 | GP-18 |
| C36 | GP-16 |
| C37 | GP-10 |
| C38 | GP-10 |
| C39 | GP-07 |
| C40 | GP-09 |
| C41 | GP-07 |
| C42 | GP-09 |
| C43 | GP-08 |
| C44 | GP-08 |
| C45 | GP-08 |
| C46 | GP-08 |
| C47 | GP-08 |
| C48 | GP-27 |
| C49 | GP-08 |
| C50 | GP-05 |
| C51 | GP-05 |
| C52 | GP-13 |
| C53 | GP-13 |
| C54 | GP-13 |
| C55 | GP-13 |
| C56 | GP-03, GP-16 |
| C57 | GP-02 |
| C58 | GP-19 |
| C59 | GP-19 |
| C60 | GP-19 |
| C61 | GP-19 |
| C62 | GP-20, GP-21, GP-22, GP-23 |
| C63 | GP-23 |
| C64 | GP-25 |
| C65 | GP-12 |
| C66 | GP-14, GP-25 |
| C67 | GP-25 |
| C68 | GP-14 |
| C69 | GP-22, GP-24 |
| C70 | GP-06 |
| C71 | GP-26 |
| C72 | GP-01, GP-28 |
| C73 | GP-01, GP-28 |
| C74 | GP-02, GP-28 |
| I01 | GP-02 |
| I02 | GP-03 |
| I03 | GP-03 |
| I04 | GP-03 |
| I05 | GP-03 |
| I06 | GP-03 |
| I07 | GP-06 |
| I08 | GP-06 |
| I09 | GP-05 |
| I10 | GP-05 |
| I11 | GP-02, GP-05, GP-13 |
| I12 | GP-04 |
| I13 | GP-08, GP-18 |
| I14 | GP-07, GP-17 |
| I15 | GP-03, GP-08 |
| I16 | GP-20, GP-25 |
| I17 | GP-21 |
| I18 | GP-22 |
| I19 | GP-22 |
| I20 | GP-19 |
| I21 | GP-23 |
| I22 | GP-17 |
| I23 | GP-02, GP-24 |
| I24 | GP-02, GP-15, GP-27 |
| I25 | GP-03 |
| I26 | GP-01, GP-28 |

## Documentos de referência

- Comparativo funcional: `auditoria-comparativa-previa-publicado-2026-12-07.md` (C01–C74).
- Comparativo ampliado: `comparativo-ampliado-inventario-previa-2026-12-07.md` (I01–I26, regras e anexos).
- A ampliação prevalece nas ressalvas sobre GPX, contagem do acervo, modelos/produtos e armazenamento das revisões.

## Encerramento do escopo

Esta entrega contém somente documentação. Não altera o aplicativo, não faz merge, não executa migração nem publica. A ordem acima deve orientar a implementação em homologação e a conferência do outro desenvolvedor.
