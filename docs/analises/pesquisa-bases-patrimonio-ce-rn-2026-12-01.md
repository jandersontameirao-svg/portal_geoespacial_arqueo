# Ceará e Rio Grande do Norte possuem bases estaduais de bens culturais?

Pesquisa por Codex em 01/12/2026. Objetivo: identificar fontes estaduais e possibilidades de uso no Geoportal. Apenas pesquisa documental; nenhuma conexão, importação ou implantação realizada. Fontes acessadas em 01/12/2026. Confiança alta na existência das referências oficiais; média quanto à atualização e à viabilidade de integração geográfica integral.

## Resposta

Sim, ambos publicam listas oficiais de bens tombados. Isso não equivale a possuir serviço geográfico estadual completo e atualizado. No Ceará, a Secult disponibiliza relação em PDF. No RN, a Fundação José Augusto disponibiliza PDF com bens, municípios e datas. Há dados geográficos publicados por Fortaleza e Natal, inclusive sobre bens de proteção estadual, mas seu recorte é municipal. Não foi confirmado WMS/WFS ou ArcGIS REST estadual completo de patrimônio cultural para CE ou RN. Ausência de confirmação não significa inexistência.

## Achados observados

### Ceará

- **[Fato; confiança média; fonte primária única]** A relação da Secult lista bem, cidade e região, abrangendo diferentes municípios, incluindo Aracati, Sobral, Crato e São Gonçalo do Amarante. O PDF examinado não oferece coordenadas nem polígonos. A data de atualização do conteúdo não foi identificada; o caminho de hospedagem contém 2024/02, o que não comprova a data dos dados. [1]
- **[Fato; confiança média; fonte primária única]** Fortaleza em Mapas publica a camada Bens Tombados Estaduais, explicitamente limitada aos bens no município de Fortaleza, fonte Secultfor. A página oferece GeoJSON, SHP, KML e CSV; referência 2022 e atualização da página em 10/07/2023. A presença desses links foi confirmada; o arquivo não foi analisado geometricamente. [2]
- **[Fato; confiança média; mesmo produtor, sem triangulação independente]** O catálogo de dados abertos de Fortaleza também anuncia CSV, GeoJSON e KML para bens tombados, com atualização em 17/11/2022. O recurso GeoJSON informa licença Creative Commons Attribution Share-Alike. Não extrapolar essa licença para outros conjuntos ou para os PDFs estaduais. [3][4]
- **[Fato; confiança média; fonte primária única]** Existe conjunto separado de poligonais de entorno, em GeoJSON, com atualização catalogada em 26/07/2023. Não confundir ponto de localização, polígono do bem e entorno de proteção. [5]
- **[Fato; confiança média; fonte primária única]** A Secult indica a Coordenadoria de Patrimônio Cultural e Memória como canal de informações sobre patrimônio e bens tombados. É o canal recomendado para solicitar cadastro geográfico estadual completo, metadados, licença e periodicidade. Nenhuma solicitação foi enviada. [6]

### Rio Grande do Norte

- **[Fato; confiança média; fonte primária única]** A FJA publica a Lista de Bens Tombados pelo Governo do Estado. O catálogo registra 19/08/2025 como data do item. Essa é a publicação no portal, não garantia de revisão integral dos registros. O PDF de três páginas foi aberto pelo download público, embora o compartilhamento direto do Drive RN tenha expirado na tentativa de acesso. [7][8]
- **[Fato; confiança média; fonte primária única]** A lista contém nome, município e data. Inclui Pico do Cabugi e Antiga Estação Ferroviária de Angicos, além de bens em Lajes, Macau, Mossoró e outros municípios. Não contém colunas de coordenadas. A última página possui uma seção distinta de monumentos tombados pelo IPHAN: não importar todas as linhas como estaduais. Há aparentes erros de datas no documento; preservar a transcrição e validar no ato oficial antes de normalizar. [8]
- **[Fato; confiança média; fonte primária única]** A SEMURB de Natal publica downloads vetoriais do Plano Diretor 2022. O Mapa 9 é Patrimônio Estadual – Bens Tombados, com links para SHP, KML e metadado. Também existem Mapa 8 (municipal), Mapa 10 (sobreposições federal/estadual/ferroviário) e área especial de preservação cultural. São dados do município de Natal; não cobrem o RN inteiro. Os destinos em pastas Google Drive não foram abertos pela ferramenta, portanto arquivos e permissões de download ainda precisam de teste. [9]
- **[Fato; confiança média; fonte primária única]** Natal apresenta ainda o IPAT, inventário arquitetônico em construção, que admite bens sem proteção formal. Inventário não deve ser rotulado automaticamente como tombamento. O mapa vinculado redirecionou a uMap e não pôde ser examinado nesta rodada. [10]

## Comparação para decisão

| Critério | Ceará | Rio Grande do Norte |
|---|---|---|
| Referência estadual localizada | Secult: relação PDF [1] | FJA: lista PDF [7][8] |
| Geometrias estaduais de cobertura integral | Não confirmadas | Não confirmadas |
| Recorte municipal com bens estaduais | Fortaleza, formatos anunciados [2] | Natal, formatos anunciados [9] |
| Entornos/inventários complementares | Entornos de Fortaleza [5] | IPAT e áreas de preservação de Natal [9][10] |
| Serviço estadual contínuo validado | Não | Não |
| Atualização integral e licença estadual | A confirmar | A confirmar |

## Recomendação para o Geoportal

**[Recomendação técnica de Codex; não implementada]** Organizar Patrimônio cultural estadual → Ceará / Rio Grande do Norte. Distinguir em cada fonte o nível da proteção, o órgão produtor e a cobertura geográfica. Um bem estadual publicado pela prefeitura continua de proteção estadual, mas sua fonte e cobertura são municipais.

Priorizar obtenção do cadastro georreferenciado completo junto à Secult/Copam e à FJA. Enquanto isso, tratar Fortaleza e Natal como coberturas parciais explícitas. Para o Lote 12, as listas estaduais ajudam a identificar candidatos nos municípios do eixo, mas não permitem afirmar interseção com ADA/AID/AII sem geometria validada. Nome ou município, isoladamente, não comprovam localização exata.

Se só houver lista textual, criar primeiro inventário documental; não posicionar bens no centroide municipal como se fosse localização real. Coordenada estimada exige identificação e validação separadas. Manter tombamento, inventário, registro imaterial, sítio arqueológico e entorno como categorias distintas. Um mesmo bem pode ter proteção federal e estadual: preservar as duas referências sem desenhar duplicatas indistintas.

Qualquer futuro endpoint cultural estadual não testado deve permanecer `status: a_confirmar`, com data e escopo. Os downloads municipais estão identificados, mas não foram carregados ou testados no Geoportal nesta pesquisa.

## Lacunas e acessos não concluídos

- Totais atuais oficiais e completude dos bens estaduais, licença de redistribuição, CRS e frequência de atualização: a confirmar para CE e RN.
- CE: endpoint GeoJSON de Fortaleza foi reconhecido como application/geojson, formato não lido pela ferramenta web; nenhum teste de conteúdo foi feito.
- RN: pastas SHP/KML/metadados de Natal deram cache miss; compartilhamento direto do Drive RN expirou, mas o PDF FJA abriu por outro link oficial.
- SEIA/IDEMA expirou. Manual PEDEA/SEMA foi lido e descreve plataforma ambiental e downloads; isso não confirma camada cultural. [11]
- Páginas pontuais do Mapa Cultural CE expiraram. Resultados de busca desse portal não foram tratados como comprovação de cadastro oficial completo.
- Não foi pesquisado exaustivamente o cadastro de cada município, nem todos os bens imateriais, museus, acervos ou patrimônio paleontológico. As listas de tombados não representam todo o universo cultural.

## Método

Busca e leitura em fontes oficiais estaduais e municipais; seguimento dos links de documentos e recursos. Consultas em 01/12/2026 incluíram: patrimônio/bens tombados/georreferenciamento/GeoServer + Ceará/Secult/IPECE/PEDEA; patrimônio/bens tombados/GeoServer + Rio Grande do Norte/FJA/IDEMA; catálogos de Fortaleza e SEMURB Natal. Fontes do mesmo produtor não foram contadas como independentes. Achados específicos de fonte única estão assinalados. Listas colaborativas, blogs e referências acadêmicas apareceram na busca, mas não fundamentaram a conclusão sobre disponibilidade atual.

## Fontes abertas e utilizadas

Todas são primárias institucionais; acesso em 01/12/2026. Datas abaixo são as apresentadas pela fonte, sem converter data de hospedagem em atualização do conteúdo.

1. [Relação de Bens Tombados — Secult CE](https://www.ce.gov.br/secult/wp-content/uploads/sites/83/2024/02/Relacao-de-Bens-Tombados-1.pdf). Sem data explícita de revisão. PDF e página institucional abertos.
2. [Bens Tombados Estaduais — Fortaleza em Mapas](https://mapas.fortaleza.ce.gov.br/mapa/588/bens-tombados-estaduais). Ano 2022; atualização catalogada 10/07/2023.
3. [Bens Tombados — Fortaleza Dados Abertos](https://dados.fortaleza.ce.gov.br/dataset/bens_tombados). Atualização 17/11/2022.
4. [Recurso GeoJSON e licença — Fortaleza](https://dados.fortaleza.ce.gov.br/dataset/bens_tombados/resource/4c07aa80-9c92-4534-be14-2d148af06e3d). Metadados 17/11/2022.
5. [Poligonais de Entorno — Fortaleza](https://dados.fortaleza.ce.gov.br/dataset/bens-tombados-poligonais-de-entorno). Atualização 26/07/2023.
6. [Perguntas frequentes — Secult CE](https://www.ce.gov.br/secult/perguntas-frequentes/). Sem data de revisão identificada; canal Copam.
7. [Documentos — Fundação José Augusto](https://www.cultura.rn.gov.br/documentos/). Página 23/11/2026; item da lista 19/08/2025.
8. [Lista de Bens Tombados pelo Governo do Estado — FJA](https://www.cultura.rn.gov.br/wp-json/nextcloud/v1/download?filePath=FJA-GOVRN/Lista+de+Bens+Tombados+pelo+Governo+do+Estado.pdf). Sem data única de revisão declarada; contém atos de diferentes anos, inclusive 2023.
9. [Plano Diretor 2022 — SEMURB Natal](https://natal.rn.gov.br/semurb/plano-diretor-2022). Referência 2022; sem revisão geral indicada.
10. [Mapas e Dados Urbanos/IPAT — SEMURB Natal](https://natal.rn.gov.br/semurb/mapas-dados-urbanos). Sem data de atualização indicada; inventário descrito como em construção.
11. [Manual PEDEA — SEMA CE](https://pedea.sema.ce.gov.br/portal/manual.pdf). Sem data explícita de revisão identificada. Usado apenas para delimitar a natureza ambiental do portal, não como confirmação de base cultural.
