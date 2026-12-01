# Camadas culturais CE/RN na prévia — 01/12/2026

Alteração por Codex. Grupo Patrimônio cultural estadual, com liga/desliga persistido pelas conexões da prévia. Cobertura explicitamente municipal, em todos os grupos e fichas. Não houve implantação no publicado, cadastro de dados privados ou alteração das áreas do projeto.

## Dados e procedência

- CE: 20 feições de bens de proteção estadual em Fortaleza. O GeoJSON oficial contém 100 registros (6 federais, 20 estaduais e 74 municipais); somente `TTOMB=Estadual` é selecionado. Preservado `ANO_REF=2016`, diferente da atualização do catálogo (2022). O download do mapa 588 retornou HTML de acesso negado; foi usado o recurso aberto do catálogo SECULTFOR. Página: https://dados.fortaleza.ce.gov.br/dataset/bens_tombados . Arquivo: https://dados.fortaleza.ce.gov.br/dataset/56ed218e-3287-4469-9e71-dc60435699ce/resource/4c07aa80-9c92-4534-be14-2d148af06e3d/download/benstombados.json . CRS declarado EPSG:4326. Licença no catálogo: Creative Commons Attribution Share-Alike; não foi presumida versão específica.
- RN: 18 pontos e 3 polígonos/entornos em Natal, em subcamadas independentes. Página oficial: https://natal.rn.gov.br/semurb/plano-diretor-2022 , Mapa 9. Pasta KML pública: https://drive.google.com/drive/folders/1Pn7ggZQvsf-arWAgzmWED9z97FzpNJcy . Arquivos identificados: `Tombamento_Estadual_Pontos.kml` (ID `1N6sbLREMNC4jHlPeP92wyQ1NyVut4qBO`) e `Tombamento_Estadual_Poligonos.kml` (ID `1AimQGbRizzWcJc4_Oj48yKSocU_Behkz`). Baixados por `https://drive.google.com/uc?export=download&id=ID`. Coordenadas KML longitude/latitude; conversão sem reprojeção. A licença específica de redistribuição não foi identificada; a disponibilidade pública não comprova licença aberta. Confirmar com SEMURB antes da distribuição em produção.

Os polígonos RN apresentam `Tombamento=Estadual`, porém `Zoneamento` menciona área tombada IPHAN, entorno IPHAN e entorno do Forte dos Reis Magos. Mantidos os campos originais e um aviso de classificação a conferir; não apresentados como delimitações estaduais juridicamente validadas. Não existem três novos bens estaduais inferidos desses polígonos.

As listas estaduais Secult CE e FJA RN são links documentais no grupo. Não foram convertidas em coordenadas fictícias. Estas coberturas municipais não permitem concluir ausência de bens culturais no restante do estado nem na AII do projeto.

## Operação e manutenção

`preview/preparar-patrimonio-ce-rn.cjs` transforma downloads públicos guardados em `outputs/` da área de trabalho. Executar a partir da raiz da área de trabalho: `node previa-geoportal/preview/preparar-patrimonio-ce-rn.cjs`. O script filtra o CE, converte os KML RN, mantém atributos e acrescenta cobertura, fonte, referência, consulta e ressalvas. O local dos arquivos de entrada está explícito no código; os originais não são modificados.

As três cópias GeoJSON são servidas em `/preview-cultural/`. São snapshots de 01/12/2026, sem sincronização periódica ou promessa de atualização automática. `preview/previa-ibge.tsx` monta e remove as camadas conforme seleção. Atributos aparecem por clique via textContent, sem executar HTML da fonte. Apenas nome e atributos públicos patrimoniais são incluídos, sem armazenamento de credenciais ou acervo privado. `preview/previa-local-fluxos.mts` declara fontes -30 e -31, desativadas por padrão em uma instalação nova.

## Validação

No navegador da prévia: carregadas 20 feições CE, 18 pontos RN e 3 polígonos RN; desligar CE removeu seus 20 elementos, sem remover RN; desligar RN removeu os 21 elementos RN, mantendo CE. Religar e recarregar conservou as seleções e contagens. Árvore apresenta cobertura Fortaleza/Natal, referências antigas e ressalva dos polígonos. Código compartilhado pelos mapas da prévia; verificação visual desta rodada no mapa principal com contexto do projeto 11. Não foi validada exportação em PDF nesta alteração.

Testes de dados conferem filtro estadual, contagens, separação de geometrias, ressalvas e coordenadas no recorte regional. Não garantem exatidão cadastral, atualidade ou validade dos atos de tombamento.
