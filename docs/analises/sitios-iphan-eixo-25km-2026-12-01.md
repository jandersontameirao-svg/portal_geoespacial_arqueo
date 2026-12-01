# Sítios IPHAN até 25 km do eixo — 01/12/2026

Operação feita por Codex na prévia do projeto 11 (Lote 12). Usa a conexão SICG existente; nenhuma nova conexão foi cadastrada e o publicado não foi alterado.

## Procedimento e resultado

Comando Atena: `Criar camada de sítios IPHAN até 25 km do eixo da LT`.

O servidor identifica a camada `Eixo.geojson` do projeto, exige geometrias lineares e cria corredores geodésicos Turf de 25 quilômetros em torno das cinco feições atuais, incluindo os seccionamentos. O buffer usa 64 segmentos por quadrante: sua borda é uma aproximação geométrica. Esta operação não altera ADA, AID ou AII.

Consulta WFS paginada nas camadas `SICG:sitios` e `SICG:sitios_pol`, pelo envelope dos corredores. A consulta exige totais completos e impede duplicatas na paginação. Seleciona as representações que intersectam o corredor e agrupa pelo identificador oficial do sítio; quando ambas intersectam, conserva o polígono. Não recorta a geometria oficial na borda do corredor. Um polígono selecionado pode, portanto, ter parte de sua extensão além dos 25 km.

Foram recebidas 1.637 representações candidatas. Resultado: 432 sítios distintos, com nomes e códigos preenchidos, salvos na camada local 47 (`Sítios IPHAN · até 25 km do eixo.geojson`). Conferência no arquivo persistido: 432 IDs únicos e zero feições sem interseção com os corredores recalculados. Pontos e multipolígonos estão presentes. A primeira consulta expirou sem salvar resultado parcial; a consulta completa seguinte concluiu com timeout de 45 segundos por página.

Mantém nome, código, classificação, síntese, fonte, data de consulta e dados disponíveis para a ficha de clique. Tipologia não é inferida a partir da classificação. Dados locais e coordenadas dos sítios não foram versionados neste commit.

## Código e navegação

`preview/previa-local-fluxos.mts`: `identifyIphanSitesNearAxis` realiza a seleção e persiste pela mesma instância do servidor. `preview/previa-local.config.mts` encaminha o comando do chat para planejamento/execução. A nova execução atualiza a versão da camada para a mesma distância.

Também foi adicionada a ficha de empreendimentos em `client/src/lib/iphan-development-popup.ts`, utilizada no mapa do projeto e nas sobreposições do mapa principal: nome, processo, tipo, ano, unidade e identificador. Campos ausentes são explicitamente indicados e o conteúdo da fonte é escapado antes de formar HTML. Dois testes cobrem os campos, conteúdo malicioso e ausências; dois testes da política mundial também passaram. A consulta visual da camada de sítios foi concluída; a ficha de empreendimentos foi validada por testes, sem confirmação visual de um clique específico (a tentativa atingiu o polígono municipal sobreposto).

Resultado disponível em Mapa & Análise → Resultados; endereço desta execução: `/projects/11?tab=map&painel=resultados&camada=47`. A fonte pode mudar em consultas futuras, e o cadastro não garante cobertura de sítios ainda não registrados.
