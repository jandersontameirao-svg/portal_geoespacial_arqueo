# Ficha de sítios na prévia — 01/12/2026

Alteração feita por Codex, sem implantação no publicado. A ficha compartilhada de sítios abre os dados por padrão: nome, tipologia disponível, código IPHAN, classificação, cadastro, síntese, categoria, identificador SICG, fonte, data de consulta e pesquisa no SICG. Campos ausentes são identificados; classificação e descrição não são convertidas em tipologia confirmada. Conteúdo continua inserido por textContent, evitando interpretar HTML da fonte.

O enriquecimento pelo acervo passa a incluir a camada de sítios por distância do eixo, preservando os atributos originais quando não existe observação no acervo. Antes, somente resultados ADA/AID/AII recebiam esse enriquecimento em leitura. Nenhuma nova consulta em massa ou alteração do traçado foi realizada.

Correção adicional: as camadas temáticas do projeto atingem z-index 700, igual ao painel de popups padrão do Leaflet. O componente de ciclo de vida mantém popups em 800 e rótulos em 750; restaura valores anteriores ao desmontar. Isso impede geometrias sobre o texto da ficha sem alterar a ordem entre camadas.

Validação manual na prévia: clique em ponto da camada de 25 km, ficha da Ponte Férrea Mossoró com código, classificação Histórico e síntese preenchida, tipologia explicitamente não informada; ficha aberta por padrão e legível acima das geometrias. Também conferido um registro sem síntese, indicado como não informado. Verificado no DOM popup 800 e camadas temáticas no máximo 700. Não se afirma comparação visual completa com uma ficha publicada: o acesso ao publicado mostrou o mapa do projeto, mas nenhuma ficha de sítio foi aberta lá nesta rodada.

O link disponível é a pesquisa oficial do SICG; o identificador é exibido para localizar o registro. Não é prometida abertura direta da ficha nem tipologia para todos os sítios. Dados geográficos privados e acervo não integram o commit.
