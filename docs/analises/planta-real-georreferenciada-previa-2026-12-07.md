# Planta georreferenciada com camadas reais — 07/12/2026

Correção por Codex, somente na prévia da LT Angicos. Substitui a geração de planta sintética no adaptador da Atena; os documentos antigos não foram sobrescritos.

## Operação

- `georeferencedPlant` lê Eixo, ADA, AID e AII retornados pela API do projeto. Preserva feições, IDs, atributos, polígonos e anéis internos. Não cria lote, edificação ou cota fictícios.
- Geometrias geográficas são projetadas com o mesmo objeto de projeção SIRGAS 2000 / UTM 24S usado no reamostramento do satélite pelo renderizador existente. Esse CRS é específico deste recorte; não é regra para outros projetos.
- O quadro físico determina a escala automática, com margem de 8%. A imagem é solicitada para a largura e altura métricas exatas do quadro, e seus limites UTM são salvos na planta.
- `plantGeoPosition` posiciona os vértices e os limites do raster pela mesma transformação metros → milímetros. O SVG usa `preserveAspectRatio=none` para não introduzir margens de ajuste na imagem georreferenciada. A escala da imagem e dos vetores muda conjuntamente ao ajustar a escala da planta; a área além da cobertura original do raster não recebe dados inventados.
- O fundo georreferenciado não aceita deslocamento independente pelos campos de imagem. Origem e fuso do snapshot não podem ser alterados como se fossem um desenho CAD local. Logos continuam sendo elementos de folha.
- O novo documento é salvo pelas APIs de versões já existentes. O JSON guarda o snapshot UTM, a extensão, a fonte e a data; o SVG embute a imagem e os vetores. Não é um arquivo raster GeoTIFF exportado com georreferenciamento.

## Verificação na interface

Pedido no chat: criar planta com camadas reais e satélite georreferenciado, A3 paisagem, com logos. O plano citou as regras revisadas de folha e logos. Após confirmar, foi criada uma nova planta, reaberta e exportada em JSON e SVG.

Resultado: 17 feições da AII, uma AID, uma ADA e cinco do eixo; nenhum elemento CAD fictício. A3 paisagem, escala automática 1:1.145.000 para o recorte completo. As logos de empresa e cliente fictício cadastradas no ensaio anterior foram preservadas, sem inventar um cliente real.

Atributos originais foram conferidos como subconjunto dos atributos exportados; a API acrescenta `rotulo_ibge` à AII. Foi comparado um vértice de cada uma das 24 feições com uma implementação independente da série UTM/GRS80: diferença máxima de aproximadamente 0,000024 m. Isso confere a transformação numérica, não a acurácia posicional da imagem ou dos dados oficiais. O primeiro vértice do eixo no SVG coincidiu com a posição calculada em milímetros. Limites da imagem: X=9 mm, Y=9 mm, largura=402 mm e altura=245 mm, correspondentes ao quadro métrico salvo.

## Regressão e limites

`previa-planta-georreferenciada.check.mts` cobre preservação de anel interno e ID, ausência de entidades fictícias, dimensão do pedido raster, coincidência do canto do raster, escala métrica e rejeição de origem incompatível.

Snapshot não é sincronização contínua com as camadas de origem. Mudanças dessas camadas exigem nova geração. Não foram certificados ortorretificação, acurácia de campo ou atendimento integral a normas técnicas. O enquadramento da AII inteira é uma visão geral; plantas de detalhe exigem recorte e escala próprios. Imagens/JSON do projeto permanecem fora do repositório público. Não houve alteração no publicado nem migração.

