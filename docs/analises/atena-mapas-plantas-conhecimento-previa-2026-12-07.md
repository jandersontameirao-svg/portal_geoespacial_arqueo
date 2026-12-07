# Atena: mapas e plantas com conhecimento revisado — 07/12/2026

Implementado por Codex somente na prévia. Não houve implantação nem migração.

## Fluxo

O chat envia registros revisados e um snapshot mínimo do cadastro do projeto (empresa, cliente, responsável e duas logos raster normalizadas). O resolvedor aplica padrões permitidos de folha e orientação; não aplica a escala específica de atlas a mapas e plantas. Pedidos explícitos prevalecem. A revisão continua local ao navegador, não uma aprovação autenticada de produção.

`reviewedProduct` intercepta criação de mapa de localização e planta de ensaio. Reutiliza os serviços de gravação existentes e sempre cria documentos novos. O mapa recebe marcas cadastradas no serviço de produtos e um fundo Esri real, reprojetado pelo renderizador existente. O fundo é resolvido antes de salvar o produto: falha da fonte não gera fundo fictício.

A planta usa desenho sintético identificado como ensaio. A imagem de satélite é contexto visual em milímetros de folha, sem vínculo de escala ou implantação com entidades CAD. O aviso é exportado na prancha. O fundo é renderizado antes das entidades e as logos por cima, preservando opacidade. Uma implantação técnica exigirá calibração espacial adicional. Imagens não são exportadas como geometrias GIS.

## Ensaio de ponta a ponta

1. Cadastro local do projeto: logo Grupo Arqueo e logo existente Cliente fictício, com nome de cliente explicitamente identificado como ensaio.
2. Regras de folha e logos reafirmadas pelo usuário foram marcadas como revisadas; demais orientações não foram aprovadas em lote.
3. Chat: “Crie um mapa de localização seguindo as regras revisadas, com as logos do projeto e imagem de fundo.” Plano: A3 paisagem, satélite e duas logos; fonte consultada indicada.
4. Confirmar criou novo mapa na biblioteca. Reabertura e PDF conferidos: 420 × 297 mm e três imagens embutidas (satélite + logos), com créditos Esri.
5. Chat: “Crie uma planta de ensaio seguindo as regras revisadas, com as logos do projeto e imagem de fundo.” Plano informa A3 paisagem, duas logos e fundo apenas visual.
6. Confirmar criou nova planta. Reabertura e SVG conferidos: 420 × 297 mm, três imagens embutidas e aviso de ausência de vínculo de escala ao desenho.
7. Foi corrigido o contrato de status da página Atena na prévia, que retornava lista em vez de objeto com `ai.configured`, causando erro ao abrir um projeto. O status declara IA generativa não configurada; os fluxos deste ensaio são adaptadores determinísticos de ferramentas, não uma chamada simulada a LLM.

## Verificação reproduzível

`previa-atena-produtos.check.mts`: padrões revisados em mapa/planta, exclusão da escala de atlas, precedência de papel/orientação explícitos, exclusão de não revisados e preservação de imagem sem origem UTM. O teste roda no layout local de arquivos da prévia. O empacotamento histórico dos arquivos `preview/` ainda exige adaptação de caminhos pelo integrador.

## Limites

Somente mapa de localização e planta sintética nesta etapa, no projeto 11. O fundo da planta não é levantamento cadastral nem implantação geográfica. O cliente fictício é apenas teste e deve ser substituído pela marca autorizada real. Cadastro local e prova visual não substituem persistência, controle de acesso e escopo por projeto no servidor. Os PDFs e imagens de projeto permanecem fora do repositório público.

