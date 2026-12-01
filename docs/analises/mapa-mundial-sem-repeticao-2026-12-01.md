# Mapa mundial sem repetição — 01/12/2026

Alteração feita por Codex somente na prévia/código, sem implantação no publicado.

## Causa e implementação

O mapa principal 2D permitia zoom muito distante e repetição horizontal padrão do Leaflet. A política `world-map-policy.ts` mantém o mundo inteiro (longitudes -180 a 180 e latitude útil do Web Mercator), sem limitar a operação ao Brasil. O mapa base usa `noWrap` e limites explícitos de tiles: somente `noWrap` ainda permite pedidos com índices x fora do mundo no CRS padrão do Leaflet.

O zoom mínimo é calculado pela largura disponível, arredondado para baixo para permitir visualizar um mundo completo. Margens neutras podem aparecer nas laterais. O ResizeObserver recalcula o limite ao mudar a janela; os limites do mapa evitam arrastar o centro para cópias do mundo. O globo 3D não foi alterado.

## Validação e limites

- Testes da política mundial e regressões de mapas base/seletor: 14 testes passaram.
- Navegador da prévia: afastamento repetido chegou ao limite, sem repetição de URLs de tiles; busca por 48.8566, 2.3522 enquadrou Paris, confirmando navegação fora do Brasil.
- Não foi medido ganho de memória, tempo ou tráfego; não se atribui toda a lentidão a essa causa.
- Escopo: mapa principal 2D. Outros visualizadores de arquivos e produtos impressos não foram modificados.
