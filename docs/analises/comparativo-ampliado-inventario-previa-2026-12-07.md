# Geoportal — comparação ampliada e inventário da prévia

07/12/2026 · Versão 2 · Autor: Codex · documento de diagnóstico e transferência; sem alteração do publicado.

Este documento amplia o comparativo anterior: inclui as 74 verificações funcionais e inventaria o conteúdo, os arquivos e as regras que alimentam a prévia. A pergunta central é o que existe neste ambiente e o que deve ser levado, integrado ou revisado para existir no aplicativo próprio.

A prévia não é um GPT treinado com toda a conversa. O Codex utilizou as solicitações para escrever código, preparar dados e consolidar um manual. A Atena do aplicativo só recebe o que seus conectores, serviços e adaptadores efetivamente consultam. Não há transferência automática do contexto desta conversa para o site.

Na configuração examinada, a prévia declara IA generativa não configurada e usa ferramentas/adaptadores locais. Há recuperação limitada de regras revisadas para mapas, atlas e plantas; isso não equivale a treinamento do modelo nem a autonomia irrestrita.

A comparação do publicado é a inspeção autenticada de 07/12/2026 documentada anteriormente. Esta ampliação acrescenta leitura dos arquivos e da tela de conhecimentos da prévia. Não repete nem certifica todos os testes de produção. Projeto 1 publicado é Lote 02; projeto 11 local é Lote 12. Diferenças de conteúdo não podem ser tratadas automaticamente como perda em migração.

## Resumo do conteúdo encontrado

| Conjunto | Quantidade / situação observada |
| --- | --- |
| Comparação funcional | 74 itens: 34 diferenças, quatro falhas, 19 presentes, 13 pendentes e quatro limites da prévia. |
| Inventário de alimentação | 26 grupos, detalhados de I01 a I26. |
| Estado local | Cinco projetos, 21 arquivos, quatro jobs, quatro plantas, seis marcas e 23 registros de conexão persistidos. |
| Projeto Lote 12 | 18 arquivos vinculados; AII 17 feições; eixo cinco; ADA e AID uma cada. |
| Conhecimento da equipe | 29 entradas no manual; 30 na interface; três revisadas. |
| Acervo IPHAN | 883 observações; 294 pares camada/ID; zero tipologias preenchidas; uma descrição com fonte em campo separado. |
| Modelos e produtos | 12 modelos no código; 17 registros mistos; dez produtos na biblioteca visível. |
| Arquivos auxiliares | 126 arquivos nas duas pastas inventariadas, aproximadamente 422 MB; inclui arquivos antigos, fontes, saídas e scripts. Não é todo o workspace. |

## O que não deve ser confundido

Conversa do Codex ≠ memória compartilhada da Atena.

Modelo cartográfico ≠ produto salvo ≠ PDF aprovado.

Conexão cadastrada ≠ serviço respondendo ≠ dado importado e analisável.

Classificação cronológica ≠ tipologia arqueológica confirmada.

Commit/push ≠ implantação ≠ migração de conteúdo.

Documento ou arquivo na pasta ≠ documento ingerido e consultável pela IA.

## Complementos que corrigem interpretações incompletas

GPX: a auditoria original registrou que o menu de arquivos observado não oferecia GPX. A leitura atual confirma suporte no exportador local e no menu de resultados, limitado a pontos/linhas. Portanto, não concluir que GPX inexiste na prévia; falta validar a exposição e execução no caminho desejado.

Acervo IPHAN: 883 é quantidade de observações históricas, não quantidade de sítios únicos ou de tipologias confirmadas. Nenhuma tipologia está preenchida. Uma descrição com fonte em campo separado não altera essa contagem.

Produtos: a coleção persistida tem 17 entradas de tipos misturados; a interface apresenta dez produtos salvos segundo seus critérios. templates=[] não significa que não existam modelos, pois há 12 no código.

Conhecimentos: o arquivo-base contém 29 entradas para revisão; a interface tem 30, com três revisadas e 27 pendentes. A revisão no navegador não está gravada automaticamente no arquivo-base do repositório.

Versões geográficas: AII de sete feições e eixo de uma feição existem no diretório antigo, enquanto o projeto ativo tem 17 e cinco. O pacote de transferência precisa escolher explicitamente a versão correta.

Migrações: existência de tabelas para produtos, marcas, plantas ou acervo não prova que o conteúdo local foi carregado nem que o build implantado lê os mesmos contratos JSON.

## Como o conteúdo chega a um produto

1. Decisões humanas são consolidadas em procedimento e código; isso não modifica o modelo GPT.

2. Dados de projeto ficam no JSON local; fontes externas e arquivos de referência completam as entradas.

3. Cadastro e revisão de conhecimentos ficam no navegador; o chat envia uma seleção aos adaptadores.

4. Ferramentas locais validam parâmetros e buscam as camadas; renderizadores geram a prancha e os arquivos.

5. Produtos e plantas são salvos no estado local. No ambiente próprio, essas responsabilidades precisam de serviços, armazenamento e autorização reais.

## Inventário: o que alimenta este ambiente

### I01 · Ambiente demonstrativo e respostas de sistema

Conteúdo encontrado: A configuração da prévia fornece um usuário demonstrativo administrador, métricas de ensaio, status de MFA, backup não configurado e status Atena ai.configured=false / mode=preview-tools. Isso é uma camada de simulação de respostas, não o estado administrativo da VPS.

Onde está: previa-local.config.mts, objeto responses e plugin geoportal-local-demo.

Publicado / evidência: O site usa autenticação e serviços próprios. Essas respostas fixas não devem ser implantadas.

O que fazer: Preservar autenticação real, autorização, métricas e diagnósticos do servidor; usar identidades de teste só em homologação.

Como validar: Dois usuários com papéis distintos devem obter acessos diferentes; remover qualquer admin fixo do runtime de produção.

### I02 · Estado local persistido

Conteúdo encontrado: previa-local-dados.json possui cinco projetos, 21 arquivos, quatro jobs, 23 registros persistidos de conexão, seis marcas, quatro plantas e uma coleção de produtos do projeto 11. A coleção templates está vazia, embora existam modelos definidos no código.

Onde está: Arquivo JSON local lido em memória e regravado por previa-local-fluxos.mts. Hash do snapshot no inventário privado.

Publicado / evidência: A inspeção publicada mostrou outro conjunto de projetos. Não há comprovação de que este JSON foi importado no banco.

O que fazer: Mapear cada entidade para o modelo persistido do aplicativo; migrar por chaves de origem, sem importar o JSON inteiro como banco de produção.

Como validar: Reconciliação por entidade, IDs de origem, versões, arquivos e referências; execução repetida não deve duplicar dados.

### I03 · Projetos reais e de ensaio misturados

Conteúdo encontrado: Cinco cadastros: quatro de demonstração/validação, incluindo GeoTIFF e COG, e o projeto de trabalho Lote 12. Os IDs locais não coincidem necessariamente com os IDs do site.

Onde está: state.projects; listagem detalhada no anexo.

Publicado / evidência: Projeto 1 publicado é Lote 02; projeto 11 local é Lote 12. Não se pode copiar por número de ID.

O que fazer: Separar acervo útil dos ensaios; obter correspondência por código e identidade do empreendimento.

Como validar: Apresentar tabela de origem → destino e impedir que Lote 12 sobrescreva Lote 02.

### I04 · Camadas ativas do Lote 12

Conteúdo encontrado: Dezoito arquivos vinculados ao projeto 11. Incluem Eixo com cinco feições, ADA e AID com uma feição cada, AII com 17 municípios, subestação, seccionamentos, expansão, recortes IPHAN e resultados históricos. Há dados reais e resultados antigos de validação no mesmo conjunto.

Onde está: state.files, campo vector; nomes, versões, contagens e campos no anexo de arquivos.

Publicado / evidência: O projeto publicado examinado contém outro KMZ, com 135 feições. A ausência destas camadas naquele lote não é perda comprovada.

O que fazer: Selecionar versões atuais e manter os históricos identificados. Transferir geometrias e atributos por fluxo autorizado, fora do Git público.

Como validar: Contar feições, conferir limites, CRS, nomes IBGE, metadados e vínculos de produto antes e depois.

### I05 · Originais de entrada e documentação ANEEL

Conteúdo encontrado: Há Lote 12.kmz e pacotes de estudos/geometrias, textos extraídos, inventários, conferências e snapshots anteriores em outputs/lote12-atualizacao. Scripts registram atualização do traçado, SE Angicos, seccionamentos e expansão Jaguaruana II. Existência desses arquivos não revalida, por si, toda a interpretação técnica anterior.

Onde está: outputs/lote12-atualizacao; atualizar-lote12.mts; completar-lote12-aneel.mts; incluir-expansao-jaguaruana.mts.

Publicado / evidência: Não foi demonstrado carregamento desse dossiê no site nem uma função que dê todo seu conteúdo à Atena.

O que fazer: Preservar originais e hashes, relacionar documento → versão de geometria e indexar textos selecionados com fonte/data. Revisar escopo técnico antes de oficializar.

Como validar: Partir de uma feição e rastrear o original, revisão e regra usada; pergunta à Atena deve citar o documento correto.

### I06 · Arquivos antigos coexistem com dados atuais

Conteúdo encontrado: previa-raster/angicos contém AII.geojson com sete feições e Eixo.geojson com uma; o estado ativo contém AII com 17 e eixo com cinco. São conjuntos distintos, e a cópia antiga não deve substituir o projeto atual.

Onde está: Malhas físicas em previa-raster/angicos versus state.files do projeto 11.

Publicado / evidência: Não há prova de qual conjunto antigo, se algum, foi levado à VPS.

O que fazer: Declarar fonte de verdade por produto e retirar cópias antigas do caminho ativo sem apagar o histórico. Não migrar pastas indiscriminadamente.

Como validar: Gerar o mapa e comprovar quais versões foram consultadas; rejeitar a substituição da AII atual pela de sete feições.

### I07 · Acervo local de observações IPHAN

Conteúdo encontrado: 883 observações históricas, todas com projectId 11; 293 IDs distintos e 294 pares camada/ID. A fonte registrada é GeoServer IPHAN/SICG. As chaves e códigos variam entre observações e exigem reconciliação. Essas contagens não equivalem a 883 sítios únicos.

Onde está: state.iphanKnowledge. Campos: nome, código, classificação, síntese, cadastro, camada, fonte, consulta e verificação da ficha.

Publicado / evidência: O site tem consulta IPHAN e há código/tabela candidato de acervo; não foi comprovada equivalência desses registros no banco publicado.

O que fazer: Migrar por procedência, histórico e identidade reconciliada. Não deduplicar apenas por ID numérico, nem reclassificar observações como conhecimento confirmado.

Como validar: Conferir duplicidades, colisões entre camadas, códigos e histórico; uma consulta deve distinguir registro de origem e conclusão revisada.

### I08 · O que foi e o que não foi confirmado sobre sítios

Conteúdo encontrado: Nenhuma das 883 observações possui tipologia preenchida; nenhuma tem tipologia com fonte. Há uma observação com descrição tipológica e fonte em campo separado. O histórico contém 876 verificações ficha_indisponivel, seis sem_tipologia_estruturada e uma sem tentativa. Classificação cronológica não é tipologia.

Onde está: Campos tipologia, descricaoTipologicaSicg, fonteDescricaoTipologica e verificacaoTipologia do JSON local.

Publicado / evidência: Não há base para afirmar que a Atena publicada conhece tipologias de todos os sítios ou que a prévia já as confirmou.

O que fazer: Manter os valores nulos e os estados de verificação. Revisar a descrição isolada; incorporar novas confirmações com fonte específica e data.

Como validar: Perguntar tipologia sem confirmação deve produzir pendência, não inferência a partir de Pré-colonial/Histórico; erro remoto não pode virar inexistência.

### I09 · Manual operacional consolidado

Conteúdo encontrado: 29 regras e procedimentos foram escritos a partir das decisões desta conversa. Cada entrada separa orientação, como proceder, limites, fonte e data. O arquivo-base está para revisão; não é a íntegra da conversa nem um conjunto de dados de treinamento.

Onde está: config/atena/manual-geoportal-revisao-v1.json e manual-operacional-geoportal-revisao-2026-12-07.md. Texto de cada regra no anexo.

Publicado / evidência: A seção Ensinar a Atena não foi encontrada na central publicada examinada. Não se comprovou ingestão do manual no servidor.

O que fazer: Versionar o manual como procedimento da equipe e importar registros preservando autoria, origem e revisão.

Como validar: Importação idempotente, sem sobrescrever edições humanas; toda orientação consultada deve ter versão e fonte.

### I10 · Conhecimentos efetivamente cadastrados no navegador

Conteúdo encontrado: A interface mostra 30 registros: três Revisados e 27 para revisão. Os revisados são Atlas linear: ADA e escala inicial 1:4.500; Folha e orientação padrão; Logos da empresa e do cliente. O arquivo-base e a revisão do navegador não são o mesmo armazenamento.

Onde está: localStorage geoportal-atena-knowledge-preview-v1, confirmado pela interface nesta ampliação.

Publicado / evidência: Não aparece base equivalente de revisão na tela publicada. Não há comprovação de transferência desses 30 registros.

O que fazer: Exportar os registros revisados pelo aplicativo, incluindo status, origem, versão e autor, para armazenamento autorizado no servidor. Não confiar no reviewStatus enviado pelo cliente.

Como validar: Outro navegador autorizado deve recuperar as revisões; registro não revisado ou revogado não deve orientar novos produtos.

### I11 · Como a Atena usa essas orientações

Conteúdo encontrado: atlasKnowledge faz seleção determinística de registros revisados e extrai papel, orientação e escala da seção de orientação. O pedido explícito prevalece e conflito bloqueia a escolha silenciosa. Adaptadores recentes criam mapas de localização e plantas apenas para o projeto 11.

Onde está: previa-atena-conhecimento.mts; previa-atena-produtos.mts; integração do widget em previa-local.config.mts.

Publicado / evidência: Há chat e ferramentas estruturadas publicados, mas não a integração demonstrada de conhecimento revisado. Pergunta livre explicativa foi recusada no teste anterior.

O que fazer: Portar ferramentas e recuperação ao servidor, generalizar projetos, aplicar permissões e registrar o plano/proveniência. O código atual não é autonomia geral.

Como validar: Mesmo pedido em segundo projeto deve usar suas camadas; ferramenta não autorizada deve ser negada; resposta deve citar as orientações usadas.

### I12 · Informações e logos do projeto no navegador

Conteúdo encontrado: Cadastro ampliado do Lote 12 inclui identidade, responsável, processo, CRS, créditos e imagens. O ensaio usa Grupo Arqueo e Cliente fictício; não é identidade de um cliente real. Campos incompletos permanecem como pendência.

Onde está: ProjectInformationPreview.tsx; localStorage geoportal-project-information-v1:11.

Publicado / evidência: Visão Geral publicada não oferece o cadastro ampliado. Upload de logo por produto existe no Estúdio.

O que fazer: Migrar cadastro e imagens com autoria/permissões, separar dados de ensaio e copiar marcas para novos produtos sem alterar aprovados.

Como validar: Abrir com outro usuário autorizado; apagar cache do navegador de ensaio não deve apagar o cadastro do servidor.

### I13 · Biblioteca de marcas

Conteúdo encontrado: Seis registros persistidos: Arqueocean, Arqueogis, Arqueoproject, Grupo Arqueo e dois clientes fictícios. As imagens são incorporadas nos registros locais. O renderizador também tem logo-arqueo.png como referência padrão.

Onde está: state.studioBrands e previa-raster/angicos/logo-arqueo.png.

Publicado / evidência: Há upload e seleção de marcas no site, mas não foi provada a presença das mesmas seis imagens no cadastro publicado.

O que fazer: Transferir somente marcas aprovadas e seus direitos de uso; remover clientes fictícios do conjunto inicial de produção.

Como validar: Selecionar empresa/cliente, conferir proporção e transparência na tela e no PDF, salvar e reabrir.

### I14 · Modelos, produtos e documentos não são a mesma coisa

Conteúdo encontrado: Há 12 modelos no código; 17 registros na coleção products[11] misturam entradas de modelo e configurações. O seletor de biblioteca da interface mostra dez produtos segundo seus critérios. Isso não representa 17 PDFs produzidos nem 17 mapas técnicos aprovados.

Onde está: previa-layout.mts:studioModels; state.products; previewProducts.list.

Publicado / evidência: O seletor publicado tem sete opções de modelo. Não se demonstrou migração da biblioteca de produtos deste Lote 12.

O que fazer: Separar template, produto persistido, revisão e arquivo exportado. Mapear camadas, marcas, layout e escala para IDs do destino.

Como validar: Todos os produtos aprovados devem abrir no Estúdio; cópia deve preservar original; modelo sem dados deve indicar bloqueio.

### I15 · Plantas de ensaio e planta real

Conteúdo encontrado: Quatro documentos persistidos: um ensaio CAD em projeto de demonstração; uma planta com logo; uma planta antiga com quatro entidades CAD fictícias e três imagens; uma planta georreferenciada real, com zero entidades CAD, três imagens e quatro camadas geográficas.

Onde está: state.plants; versões em JSON. O documento real está no projeto 11.

Publicado / evidência: O editor básico está publicado; não foi demonstrada transferência destes documentos e do formato ampliado geo/images/layers.

O que fazer: Preservar histórico, identificar exemplos sintéticos e migrar o snapshot real com schema validado. Não apresentar a planta sintética como produto de campo.

Como validar: Conferir 17 + 1 + 1 + 5 feições no snapshot real, raster alinhado e duas logos; versão antiga deve continuar identificada.

### I16 · Malhas e índice de busca IBGE locais

Conteúdo encontrado: Arquivos contêm 27 feições de estados, 5.573 feições no arquivo municipios-BR e 96.163 de localidades; há recortes CE/RN e rótulos municipais. São contagens do arquivo, não certificação do total oficial de municípios nem da edição. A API local filtra por recorte e exige mais zoom acima de 450 municípios.

Onde está: previa-ibge-dados.mts; previa-raster/angicos/estados.geojson, municipios-BR.geojson, localidades.geojson e ZIPs.

Publicado / evidência: Busca por Caucaia funciona no site; equivalência dos arquivos, da edição e do índice não foi demonstrada.

O que fazer: Preservar procedência/edição e validar códigos, duplicidades, simplificação e cobertura antes de carregar o conjunto nacional.

Como validar: Conferir fonte e hash, testar homônimos/acentos, rótulos, viewport e projeto; não concluir total oficial pela contagem de feições.

### I17 · Palmares cruzado com municípios

Conteúdo encontrado: CSV fonte local e lista derivada com 1.120 códigos municipais encontrados na malha; seis códigos sem correspondência e seis linhas sem código. O destaque corresponde ao município, não ao território certificado ou à posição de cada comunidade.

Onde está: palmares-fonte.csv; palmares-municipios.json; gerar-palmares.py; filtro de municípios no módulo IBGE.

Publicado / evidência: Não apareceu entrada equivalente na lista de conexões publicada auditada. Não se exclui outra implementação fora da tela examinada.

O que fazer: Transferir fonte, licença/data, código de junção e pendências. Não usar o polígono municipal como geometria de quilombo.

Como validar: Reproduzir a junção, revisar códigos não encontrados e manter separação entre certificação de comunidade e delimitação territorial.

### I18 · Copernicus e derivados de relevo

Conteúdo encontrado: Quatro GeoTIFFs GLO-30 foram encontrados. Há elevação, sombreado, declividade e curvas em PNG, além de curvas GeoJSON. O script usa amostra de 30 m, curvas de 20 m, simplificação de 15 m e reprojeções EPSG:32724/3857; não é apenas SIRGAS 2000 em toda etapa.

Onde está: previa-raster/relevo; gerar.py; montagem da prancha.

Publicado / evidência: Copernicus local não apareceu na lista publicada. Um modelo Relevo na interface não comprova presença destes rasters.

O que fazer: Levar originais/derivados com metadados, CRS horizontal/vertical, licença e procedimento reprodutível; não generalizar este recorte para todo o Brasil.

Como validar: Reproduzir derivados em ambiente próprio, conferir CRS e equidistância; curva de 20 m derivada de raster de 30 m não é levantamento topográfico de campo.

### I19 · Uso do solo: raster local e mapa remoto

Conteúdo encontrado: WorldCover 2021 está em TIFF/PNG local. MapBiomas 2024 usa cache remoto e interpretação de cores para representação/legenda; isso não prova um raster categórico nacional baixado nem análise estatística validada. O renderizador usa Python/Pillow do QGIS para decodificar JPEGs desse fluxo.

Onde está: previa-raster/uso-solo; previa-raster/angicos/mapbiomas.mts; camadas de imagem da prévia.

Publicado / evidência: MapBiomas já está cadastrado no publicado; não foi demonstrada a mesma implementação dos mapas temáticos e do WorldCover local.

O que fazer: Distinguir visualização, arquivo analítico e cálculo de área; transferir a fonte apropriada para cada finalidade.

Como validar: Conferir classe em amostra oficial; recusar inferir área temática por mera contagem de pixels de uma imagem estilizada.

### I20 · Catálogo composto de conexões

Conteúdo encontrado: 23 registros estão persistidos no JSON, mas o catálogo visível resulta da união com officialConnections e preferências. A lista gravada não é o inventário completo nem implica saúde dos endpoints. Há tipos WMS, WFS, REST, GeoJSON e PostGIS no cadastro, mas cadastro não comprova implementação de todos os protocolos.

Onde está: previa-local-fluxos.mts:officialConnections/listConnections; previa-conexoes.tsx; state.connections.

Publicado / evidência: Muitas fontes já estão publicadas: IPHAN, INCRA, FUNAI, ANA, CECAV, ANEEL, MapBiomas e parte do patrimônio estadual. As diferenças detalhadas estão em C58–C63.

O que fazer: Reconciliar por fonte/camada, preservando origem, licença, cobertura e estado verificado; não copiar IDs negativos como chave permanente.

Como validar: Testar capacidades, imagem, consulta e uso analítico separadamente; conexão inválida deve exibir erro sem fallback inventado.

### I21 · Patrimônio cultural local e cobertura parcial

Conteúdo encontrado: O diretório preview-cultural tem oito arquivos: sete GeoJSON e uma lista de pendências. Inclui CE/Fortaleza, RN/Natal e recortes por município da AII. Parte desses arquivos e scripts continua não versionada no checkout. Há também amostra Condephaat com 318 feições em arquivo local.

Onde está: client/public/preview-cultural; previa-raster/angicos/condephaat-amostra.geojson; módulos IBGE e conexões.

Publicado / evidência: SP, MG e RS já aparecem no catálogo publicado. Os recortes locais adicionais e pendências não tiveram paridade demonstrada.

O que fazer: Revisar localização/cobertura e incorporar somente dados aptos; arquivos não versionados não chegarão por simples pull. Não enviar acervo sensível a repositório público.

Como validar: Cada grupo deve indicar cobertura estadual ou municipal e fonte; pendência não pode ser transformada em coordenada exata fictícia.

### I22 · Referências Bruno, RAIPA 11/12 e modelos A2

Conteúdo encontrado: Existem dois seeds A2 e PDFs/capturas/conferências: localização RAIPA 11 e detalhe Canteiro Chinelo RAIPA 12. O JSON cita os PDFs de referência Graça Aranha–Silvânia, com escalas nominais distintas. São referências e ensaios anteriores ao padrão A3, não o mapa do Lote 12 nem certificação normativa.

Onde está: previa-raster/modelos-a2; composicao-a2.ts.txt; arqueoA2Seeds em previa-local.config.mts.

Publicado / evidência: O seletor genérico publicado não demonstrou esses dois modelos específicos.

O que fazer: Preservar referência autorizada e transformar layout em template parametrizado; substituir conteúdo pelas camadas do projeto e marcas aprovadas.

Como validar: Comparar elementos e dimensões com referência; comprovar que o PDF novo veio das camadas, não de edição visual do PDF antigo.

### I23 · GeoTIFF/COG e artefatos de teste

Conteúdo encontrado: Quatro jobs locais estão marcados completed, incluindo mapa e atlas sintéticos. Há 118 arquivos em previa-raster, cerca de 422 MB decimais, com TIFF, PNG, GeoJSON, ZIP, PDF, metadados e scripts; nem todos são necessários no runtime. O fluxo COG chama QGIS/GDAL instalado neste Windows.

Onde está: previa-local-raster.mts; previa-raster; infra/raster. Inventário privado por hash.

Publicado / evidência: O site anuncia adapter direct-local, mas funcionamento do worker e equivalência destes artefatos não foram comprovados pelo inventário.

O que fazer: Provisionar processamento no ambiente próprio, validar dependências, fila, storage, backup e manifests; não copiar status completed como prova de execução na VPS.

Como validar: Ingerir GeoTIFF sintético em homologação e validar COG, overviews, tiles, recorte, escala e restauração.

### I24 · Código específico, exportadores e dependências da máquina

Conteúdo encontrado: Vite substitui/injeta páginas e componentes; módulos locais resolvem operações e URLs de prévia. Exportação usa ogr2ogr do QGIS para Shapefile, KML e GPX; GPX aceita pontos/linhas. Muitos caminhos, CRS e buscas por nome de camada são específicos do ensaio.

Onde está: previa-local.config.mts; previa-local-fluxos.mts; previa-exportar-vetor.mts; previa-planta-georreferenciada.mts.

Publicado / evidência: Parte foi portada ao código publicado; não há equivalência geral demonstrada. GPX existe no código local apesar de não aparecer no menu de arquivos do primeiro teste.

O que fazer: Portar serviços e contratos para a aplicação real, substituir caminhos Windows e generalizar projeto/CRS; manter testes e limites por formato.

Como validar: Build em máquina limpa, dois projetos, autorização negativa, exportação reimportada; testar GPX no caminho certo, sem prometer suporte a polígonos.

### I25 · Documentos de pesquisa, relatórios e contexto da conversa

Conteúdo encontrado: Há dossiês de pesquisa, planilhas e PDFs em outputs, referências recebidas e relatórios de testes. Um arquivo existir nesta pasta, ou uma decisão estar no chat do Codex, não o torna conteúdo consultável pela Atena do Geoportal. Não foi demonstrado indexador geral de todos esses documentos.

Onde está: Pasta de trabalho, outputs, documentos de análise e contexto desta conversa.

Publicado / evidência: Não se comprovou acesso da Atena publicada a esse material nem à conversa completa. O histórico do Codex não é o banco do aplicativo.

O que fazer: Selecionar o que deve virar procedimento, dado estruturado ou documento pesquisável; registrar fonte/versão/permissões e construir ingestão/recuperação.

Como validar: Pergunta sobre documento conhecido deve citar trecho e versão; documento não ingerido deve ser declarado indisponível.

### I26 · O que precisa ser levado e o que deve permanecer de teste

Conteúdo encontrado: A entrega é composta por código, estado, documentos, regras revisadas, imagens, dados geográficos e infraestrutura. Não é um único comando de Git ou uma única migração Drizzle. Clientes fictícios, respostas administrativas fixas, produtos sintéticos e caches antigos precisam de destino separado.

Onde está: Todos os grupos I01–I25 e matriz funcional C01–C74.

Publicado / evidência: Sem inventário do storage/banco e do build servido, não é possível afirmar quais dados específicos já chegaram à VPS.

O que fazer: Criar pacote privado selecionado com hashes e manifesto origem→destino; integrar código em homologação, migrar dados por contrato e validar antes de publicar.

Como validar: Conferência assinável por grupo: código, dados, conhecimento, imagens, permissões, PDFs e recuperação após falha, mantendo o publicado intacto até aprovação.

## Anexo A — projetos e arquivos do estado local

| Projeto local | Natureza |
| --- | --- |
| Levantamento arqueológico demonstrativo | Demonstração ou validação; revisar antes de transferir |
| Validação da prévia | Demonstração ou validação; revisar antes de transferir |
| Validação da prévia | Demonstração ou validação; revisar antes de transferir |
| Ensaio GeoTIFF e COG | Demonstração ou validação; revisar antes de transferir |
| Lote 12 · Angicos–Jaguaruana II–Pecém IV | Projeto de trabalho |

Os IDs são locais e aparecem apenas para rastreabilidade. Não se deve usá-los como equivalência automática com o banco do site.

| Projeto | Arquivo | Versão | Feições |
| --- | --- | --- | --- |
| 3 | area-teste.geojson | 1 | 1 |
| 7 | antes-sintetico.tif | 1 | raster / não vetor |
| 11 | AII.geojson | 4 | 17 |
| 11 | AID.geojson | 4 | 1 |
| 11 | ADA.geojson | 4 | 1 |
| 11 | Eixo.geojson | 3 | 5 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Buffer 120 m.geojson | 1 | 1 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Malha triangular 250 m.geojson | 1 | 200 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Cópia de conferência Atena.geojson | 1 | 1 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Sítios IPHAN · ADA.geojson | 1 | 1 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Sítios IPHAN · AID.geojson | 1 | 3 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Sítios IPHAN · AII.geojson | 1 | 293 |
| 11 | Histórico do trecho Angicos–Jaguaruana II · Empreendimentos IPHAN · AII.geojson | 1 | 57 |
| 1 | implantacao-b205a193-800c-4a0d-a238-319f55f98654-v2.geojson | 1 | 2 |
| 11 | SE Angicos · ANEEL.geojson | 1 | 1 |
| 11 | Seccionamentos · ANEEL.geojson | 1 | 3 |
| 11 | Faixas de servidão dos seccionamentos · ANEEL.geojson | 1 | 3 |
| 11 | Expansão SE Jaguaruana II · ANEEL.geojson | 1 | 1 |
| 11 | Expansão Jaguaruana II · versões originais ANEEL.geojson | 1 | 2 |
| 11 | Empreendimentos IPHAN · AII.geojson | 1 | 105 |
| 11 | Sítios IPHAN · até 25 km do eixo.geojson | 1 | 432 |

Camadas históricas mantêm os nomes e recortes do momento em que foram geradas. 57 empreendimentos do recorte antigo e 105 do recorte atual não devem ser somados ou tratados como conflito sem conferir data, fonte e geometria. A camada de sítios até 25 km tem 432 feições e não equivale à camada histórica de 293 feições da AII.

## Anexo B — acervo IPHAN: alcance e qualidade

| Indicador | Resultado |
| --- | --- |
| registros | 883 |
| ids distintos | 293 |
| pares camada id distintos | 294 |
| tipologia preenchida | 0 |
| tipologia com fonte | 0 |
| descricao tipologica com fonte | 1 |

| Estado de verificação | Observações históricas |
| --- | --- |
| sem tentativa | 1 |
| ficha_indisponivel | 876 |
| sem_tipologia_estruturada | 6 |

As categorias somam observações repetidas. Não se deve converter 876 erros de ficha em 876 sítios sem dados, nem 294 pares camada/ID em 294 sítios únicos certificados. O inventário não refez consultas oficiais nem homologou uma regra de identidade.

Campos existentes: cadastro, camada, classificacao, codigo, consultadoEm, descricaoTipologicaSicg, ficha, fonte, fonteDescricaoTipologica, id, nome, projectId, sintese, tipoBem, tipologia, verificacaoTipologia.

A descrição tipológica com fonte está em campo distinto e precisa de revisão antes de virar valor estruturado. A consulta deve informar classificação e síntese como atributos da fonte, distinguindo-os de uma conclusão arqueológica da equipe.

## Anexo C — modelos, produtos, plantas e marcas

| Registro de produto | Configuração encontrada |
| --- | --- |
| Mapa de localização · LT Angicos–Jaguaruana II | Papel: A3; escala: 440000; layout: gravado |
| Áreas de influência — ADA, AID e AII | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Detalhe de trecho da LT | Papel: herdado/padrão; escala: 25000; layout: não gravado |
| Planejamento da prospecção | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Uso e cobertura do solo — MapBiomas 2024 | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Relevo e hipsometria | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Topografia | Papel: A3; escala: automática/não gravada; layout: gravado |
| Delimitação de sítio arqueológico | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Poços-teste executados | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Planejado × executado | Papel: herdado/padrão; escala: automática/não gravada; layout: não gravado |
| Atlas por corredor | Papel: A3; escala: 4500; layout: gravado |
| Atlas de localização dos sítios IPHAN · LT Angicos | Papel: A3; escala: automática/não gravada; layout: gravado |
| Empreendimentos IPHAN · AII | Papel: A3; escala: automática/não gravada; layout: gravado |
| Mapa de localização · LT Angicos–Jaguaruana II · Atena | Papel: A3; escala: automática/não gravada; layout: gravado |
| Mapa de localização · LT Angicos–Jaguaruana II · Cópia de conferência | Papel: A3; escala: automática/não gravada; layout: gravado |
| Atlas por corredor da ADA · LT Angicos · Cópia de conferência | Papel: A3; escala: 4500; layout: gravado |
| Localização · Atena · conhecimento revisado | Papel: A3; escala: automática/não gravada; layout: gravado |

| Planta | Natureza / versão |
| --- | --- |
| Implantação de ensaio | 2 versão(ões); 4 entidades CAD; 0 imagem(ns); sem snapshot geográfico |
| Ensaio de camadas e logos · prévia | 1 versão(ões); 0 entidades CAD; 1 imagem(ns); sem snapshot geográfico |
| Planta de ensaio · Atena · conhecimento revisado | 1 versão(ões); 4 entidades CAD; 3 imagem(ns); sem snapshot geográfico |
| Planta georreferenciada · LT Angicos · Atena | 1 versão(ões); 0 entidades CAD; 3 imagem(ns); snapshot georreferenciado |

| Marca | Uso |
| --- | --- |
| Arqueocean | Empresa |
| Arqueogis | Empresa |
| Arqueoproject | Empresa |
| Cliente ficticio | Cliente fictício de ensaio |
| Grupo Arqueo | Empresa |
| Cliente fictício · ensaio da prévia | Cliente fictício de ensaio |

A folha real é uma visão geral de toda a AII a 1:1.145.000, não uma planta de detalhe. A alteração das camadas de origem exige nova geração do snapshot. O JSON e o SVG não equivalem a GeoTIFF georreferenciado nem a importação CAD completa.

## Anexo D — fontes, malhas, rasters e referências

| Arquivo local de referência | Feições no arquivo |
| --- | --- |
| ADA.geojson | 1 |
| AID.geojson | 1 |
| AII.geojson | 7 |
| condephaat-amostra.geojson | 318 |
| Eixo.geojson | 1 |
| estados.geojson | 27 |
| localidades.geojson | 96163 |
| municipios-BR.geojson | 5573 |
| municipios-CE.geojson | 184 |
| municipios-RN.geojson | 167 |

A contagem de 5.573 é do arquivo local. A edição, possíveis duplicidades e códigos devem ser conferidos no manifesto da fonte antes de chamar esse número de total oficial. O mesmo vale para os 96.163 registros de localidades.

| Conexão persistida | Tipo |
| --- | --- |
| Palmares · Municípios com comunidades certificadas | GeoJSON · Palmares e IBGE |
| SP · Condephaat | GeoJSON |
| MG · IEPHA-MG | WMS |
| Exemplo WMS | WMS |
| SP · Condephaat estadual | WMS |
| RS · IPHAE · Bens tombados | ArcGIS REST |
| RS · IPHAE · Centros históricos | ArcGIS REST |
| ANA · Bacias, águas e monitoramento | ArcGIS REST |
| Copernicus GLO-30 · LT Angicos–Jaguaruana II | Raster local |
| INCRA via Ibama · Imóveis rurais privados · SIGEF | ArcGIS REST |
| ESA WorldCover · Cobertura do solo (2021) | Raster local |
| ANEEL · Linhas de transmissão (GGT) | ArcGIS REST |
| MapBiomas Brasil · 2024 | ArcGIS cache SIRGAS 2000 |
| ICMBio / CECAV · Cavidades CANIE (05/2026) | WMS |
| FUNAI/CMR · Terras indígenas | WMS |
| INCRA · Territórios quilombolas (via Ibama) | ArcGIS REST |
| IPHAN · Sítios arqueológicos (SICG) | WMS |
| Angicos · RN | GeoJSON |
| Caucaia · CE | GeoJSON |
| Mossoró · RN | GeoJSON |
| RN · Patrimônio estadual · somente Natal | GeoJSON |
| CE · Bens estaduais · somente Fortaleza | GeoJSON |
| IBGE · Estados, municípios e localidades | GeoJSON |

Esta tabela contém somente registros do JSON. O catálogo apresentado pela aplicação também acrescenta entradas fixas; não se deve usar 23 como total do catálogo composto. Nenhum endpoint foi revalidado nesta etapa de inventário.

Conjuntos físicos: quatro TIFF GLO-30 e derivados; WorldCover TIFF/PNG; modelos e capturas RAIPA A2; amostras COG; ZIPs e GeoJSON de malhas; CSV Palmares e seu índice; imagens de marca; relatórios e saídas de teste. A relação detalhada por arquivo e hash permanece no inventário privado.

Os 126 arquivos inventariados somam 422.056.234 bytes. Esse total inclui arquivos-fonte compactados e saídas que podem ser dispensáveis para o runtime; não é tamanho estimado de implantação.

## Anexo E — as três orientações revisadas na interface

### Atlas linear: ADA e escala inicial 1:4.500

NATUREZA: Regra aprovada.

ORIENTAÇÃO Em empreendimentos lineares, começar em A3 paisagem a 1:4.500, com foco na ADA, mantendo escala ajustável. A AII é contexto e não deve definir sozinha a extensão de todas as folhas de detalhe.

COMO PROCEDER Selecionar eixo e ADA corretos, configurar sobreposição e grade, gerar índice e folhas ao longo do corredor. Conferir início, meio e fim, continuidade, cobertura da ADA e escala.

LIMITES E PENDÊNCIAS Quantidade de folhas depende do eixo e dos quadros. A exportação integral de atlas extensos precisa de teste próprio; não extrapolar a validação de uma folha.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-raster/angicos/prancha.mts. Versão preliminar para revisão de Janderson.

### Folha e orientação padrão

NATUREZA: Regra aprovada.

ORIENTAÇÃO Criar novos mapas e atlas em A3 paisagem. Permitir A4, A2, A1, A0 e orientação retrato ou paisagem quando compatíveis com o produto. Usar nomes dos formatos na interface. Não alterar o papel de produtos já salvos ao mudar o padrão.

COMO PROCEDER Escolher modelo, conferir folha/orientação, ajustar enquadramento e salvar. Ao trocar formato, conferir que legenda, norte, mapas de situação e logos continuam dentro da folha.

LIMITES E PENDÊNCIAS Aprovação posterior de A3 paisagem prevalece sobre os ensaios iniciais A2; Plantas atualmente oferece A3 e A4.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

### Logos da empresa e do cliente

NATUREZA: Regra aprovada.

ORIENTAÇÃO Permitir selecionar empresa do grupo e cliente, carregar, substituir ou remover logos, com proporção preservada e transparência quando houver.

COMO PROCEDER Cadastrar marcas do projeto. Em cada produto, ajustar ou ocultar quando necessário. Na prévia de Plantas, Adicionar logos do projeto importa as imagens salvas no cadastro para posicionamento na folha.

LIMITES E PENDÊNCIAS Trocar logo do projeto não deve modificar silenciosamente pranchas aprovadas. No Estúdio Cartográfico, não presumir herança automática do novo cadastro enquanto a integração estiver pendente.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: ProjectInformationPreview.tsx; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

Estas três revisões foram lidas pela interface. Não se deve marcar automaticamente as 27 restantes como revisadas. A frase de limite sobre herança automática de logos no manual é histórica: os adaptadores novos de mapa/planta já usam as logos do cadastro em seus fluxos limitados, sem significar herança universal em todas as operações.

## Anexo F — as 29 regras e procedimentos do manual

Transcrição do arquivo-base da versão 1. Situação geral: para revisão. A aprovação das três entradas na interface é armazenamento separado. A conversa completa não foi indexada. Procedimentos históricos precisam ser atualizados sem apagar sua procedência.

### M01 · Folha e orientação padrão

Natureza: Regra aprovada

Orientação: Criar novos mapas e atlas em A3 paisagem. Permitir A4, A2, A1, A0 e orientação retrato ou paisagem quando compatíveis com o produto. Usar nomes dos formatos na interface. Não alterar o papel de produtos já salvos ao mudar o padrão.

Procedimento: Escolher modelo, conferir folha/orientação, ajustar enquadramento e salvar. Ao trocar formato, conferir que legenda, norte, mapas de situação e logos continuam dentro da folha.

Limites: Aprovação posterior de A3 paisagem prevalece sobre os ensaios iniciais A2; Plantas atualmente oferece A3 e A4.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

### M02 · Escala cartográfica e conferência do PDF

Natureza: Regra aprovada

Orientação: A escala decorre do enquadramento geográfico e da dimensão física do quadro. Aproximar feições altera a escala; aumentar o zoom da folha apenas muda a visualização do editor. Exibir escala numérica e gráfica coerentes.

Procedimento: Exportar PDF, conferir formato e medir um intervalo de coordenadas: denominador = distância no terreno em metros / distância no PDF em metros. Imprimir em 100%, sem ajustar à página.

Limites: A conferência vale para o arquivo efetivamente exportado; o rótulo de escala na tela, sozinho, não prova exatidão.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-raster/angicos/prancha.mts; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

### M03 · Atlas linear: ADA e escala inicial 1:4.500

Natureza: Regra aprovada

Orientação: Em empreendimentos lineares, começar em A3 paisagem a 1:4.500, com foco na ADA, mantendo escala ajustável. A AII é contexto e não deve definir sozinha a extensão de todas as folhas de detalhe.

Procedimento: Selecionar eixo e ADA corretos, configurar sobreposição e grade, gerar índice e folhas ao longo do corredor. Conferir início, meio e fim, continuidade, cobertura da ADA e escala.

Limites: Quantidade de folhas depende do eixo e dos quadros. A exportação integral de atlas extensos precisa de teste próprio; não extrapolar a validação de uma folha.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-raster/angicos/prancha.mts. Versão preliminar para revisão de Janderson.

### M04 · Mapas de situação: Brasil e região

Natureza: Regra aprovada

Orientação: Usar dois mapas de situação como padrão dos novos mapas e atlas: Brasil e região do empreendimento. Manter opção de ajuste. Preservar o padrão visual aprovado desses dois quadros.

Procedimento: Escolher o quadro principal, nacional ou regional para enquadrar suas feições. Ajustar base e camadas por quadro quando a ferramenta suportar; salvar o produto e conferir os três mapas no arquivo exportado.

Limites: Mover ou redimensionar o quadro na folha é diferente de aproximar ou arrastar suas feições.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-layout.mts. Versão preliminar para revisão de Janderson.

### M05 · Elementos técnicos e referência espacial

Natureza: Regra aprovada

Orientação: Incluir legenda, norte, escala, referências espaciais e fontes. Adotar SIRGAS 2000; definir fuso UTM, hemisfério e unidades conforme a localização e a operação, sem fixar a zona da LT Angicos para todo o Brasil.

Procedimento: Conferir títulos, grade, rótulos, orientação, fontes, data, autoria e posição dos elementos. Verificar a norma e a especificação técnica efetivamente aplicáveis ao produto.

Limites: SIRGAS 2000 é referência geodésica, não uma certificação ABNT. Não declarar conformidade integral com ABNT apenas pela aparência da prancha.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Diretrizes cartográficas da conversa; previa-raster/angicos/prancha.mts. Versão preliminar para revisão de Janderson.

### M06 · Biblioteca de modelos e produtos

Natureza: Regra aprovada

Orientação: Manter mapas e atlas do projeto disponíveis para abrir, editar, salvar, duplicar e exportar, inclusive os criados pela Atena. Separar modelo reutilizável de produto salvo. A biblioteca deve poder crescer.

Procedimento: Selecionar modelo por finalidade, verificar camadas necessárias e montar produto com dados do projeto. Para preservar original, usar Salvar como novo/cópia. Reabrir original e cópia para conferir.

Limites: Salvar como modelo reutilizável foi aprovado como necessidade; sua implementação ainda precisa ser concluída. Não inventar dados ausentes para completar um modelo.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

### M07 · Edição visual da prancha

Natureza: Procedimento observado na prévia

Orientação: Usar seleção múltipla, guias e distribuição com espaçamento igual para organizar elementos, mantendo tudo dentro da folha.

Procedimento: Ativar Editar elementos; selecionar vários com Shift + clique; abrir Configurar folha → Seleção e distribuição. Selecionar ao menos três para distribuir horizontal ou verticalmente. Usar desfazer/refazer e salvar antes de exportar.

Limites: A paridade dessas ferramentas no publicado depende de teste da revisão implantada; observação na prévia não certifica produção.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; comparação visual de 07/12/2026. Versão preliminar para revisão de Janderson.

### M08 · Simbologia por produto e mapas-base

Natureza: Regra aprovada

Orientação: Permitir selecionar o mapa-base de cada produto/quadro. Editar contorno e preenchimento separadamente, com espessura e transparência; linhas com cor/espessura, pontos com cor/tamanho/símbolo.

Procedimento: Definir estilo no contexto do produto, salvar, reabrir e conferir o mapa e a legenda no PDF. Diferenciar visibilidade e estilo do produto dos padrões compartilhados da camada.

Limites: Não alterar outros mapas aprovados ao editar uma prancha. Base remota indisponível não deve ser substituída silenciosamente por conteúdo fictício.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-layout.mts. Versão preliminar para revisão de Janderson.

### M09 · ADA, AID e AII: parâmetros e origem

Natureza: Regra aprovada com parâmetro a conferir

Orientação: Diretriz inicial da LT Angicos: ADA de 30 m para cada lado do eixo; AID de 250 m para cada lado da linha; AII formada pelos municípios inteiros do IBGE interceptados. Distâncias precisam ser explícitas e ajustáveis conforme o projeto.

Procedimento: Resolver o eixo atualizado, conferir CRS/unidades, apresentar o plano e gerar resultados persistidos com parâmetros e procedência. Verificar geometrias e municípios resultantes antes de usar no atlas.

Limites: Foi observado formulário calculando AID a partir da ADA. Isso difere de 250 m a partir do eixo; não tratar as duas medidas como equivalentes. Confirmar a referência antes de executar.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedido de ADA/AID/AII da conversa; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

### M10 · Municípios e estados: fonte IBGE e nomes

Natureza: Regra aprovada

Orientação: Usar malhas oficiais do IBGE com códigos e nomes oficiais dos municípios. No mapa inicial, oferecer municípios brasileiros; no projeto, priorizar os municípios onde o empreendimento está.

Procedimento: Registrar edição/fonte, mostrar rótulos em zoom adequado e conferir nomes no mapa 2D e na prancha. Na AII, preservar os nomes e códigos dos municípios.

Limites: Evitar carregar geometrias e rótulos nacionais detalhados sem controle de escala, recorte e desempenho.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-ibge-dados.mts; previa-ibge.tsx. Versão preliminar para revisão de Janderson.

### M11 · Conexões e árvore de camadas

Natureza: Regra aprovada

Orientação: Organizar fontes em Gestão e Conexões e apresentar grupos por instituição/tema, com subcamadas que possam ser ligadas e desligadas. Descobrir subcamadas pelo serviço quando disponível.

Procedimento: Cadastrar endereço/tipo, consultar capacidades, mostrar cobertura, procedência e disponibilidade. Selecionar somente subcamadas necessárias. Diferenciar fonte cadastrada de serviço disponível e camada ativa.

Limites: WMS fornece imagem; cruzamentos e atributos dependem de WFS, ArcGIS REST ou vetor validado. Não presumir capacidade analítica de uma imagem.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-conexoes.tsx; previa-local.config.mts. Versão preliminar para revisão de Janderson.

### M12 · Patrimônio estadual e municipal: cobertura

Natureza: Regra aprovada

Orientação: Agrupar patrimônio cultural estadual e identificar claramente quando a base cobrir somente a capital ou outro município. No recorte do projeto, separar bens por município e esfera de proteção.

Procedimento: Confirmar fonte oficial, cobertura e instrumento de proteção. Exibir dados ao clicar e opções de visibilidade por grupo. Distinguir bem tombado, inventariado e manifestação imaterial.

Limites: Não apresentar cobertura municipal como estadual nem inventário como tombamento. Não concluir relação completa apenas pelo mapa disponível.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de patrimônio cultural estadual e bens por município nesta conversa. Versão preliminar para revisão de Janderson.

### M13 · Sítios arqueológicos: ficha ao clicar

Natureza: Regra aprovada

Orientação: Em todos os sítios, no mapa inicial e no projeto, mostrar nome, código IPHAN, classificação e síntese disponíveis, com fonte. A janela pode incluir outros dados oficiais pertinentes.

Procedimento: Consultar a camada/ficha e preencher somente o que estiver presente. Para tipologia, conferir ficha oficial pelo código no SICG/CNSA antes de registrar como confirmada.

Limites: Classificação cadastral, síntese e tipologia são campos distintos. Quando a tipologia não puder ser confirmada, declarar Não confirmada; não deduzir pelo nome.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de informações dos sítios e consulta SICG/CNSA nesta conversa. Versão preliminar para revisão de Janderson.

### M14 · Acervo da Atena: fonte, confirmação e alcance

Natureza: Regra aprovada

Orientação: Guardar conhecimento confirmado dos sítios com fonte e data para consultas futuras. Separar dados oficiais, tipologia confirmada, inferência e observações do usuário.

Procedimento: Registrar código estável do sítio, campo confirmado, valor, fonte e data; manter atualização rastreável e acesso compatível com os dados. Distinguir conhecimento geral de dados de projeto.

Limites: Acervo global e recuperação automática ainda precisam de integração/validação; o cadastro local Ensinar a Atena não equivale a uma base oficial atualizada.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos sobre acervo global da Atena; AtenaKnowledgePreview.tsx. Versão preliminar para revisão de Janderson.

### M15 · Empreendimentos IPHAN na AII

Natureza: Regra aprovada

Orientação: Para identificar licenciamentos/empreendimentos na AII, usar a camada de empreendimentos do IPHAN, não a lista de projetos internos. Preservar nome e número do processo IPHAN.

Procedimento: Cruzar geometrias da fonte com a AII atual e guardar fonte, data e parâmetros. Ao clicar, mostrar nome e processo; nas tabelas/planilhas, manter o número completo como texto.

Limites: Não fixar contagens históricas na regra: 57 ou 105 pertencem a consultas e recortes anteriores e devem ser recalculados para a base e a geometria atuais.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de empreendimentos IPHAN e processos nesta conversa; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

### M16 · Recortes de consulta e cruzamentos

Natureza: Regra aprovada

Orientação: Usar o recorte explicitado no pedido. AII por municípios, ADA/AID e faixa de 25 km do eixo são recortes diferentes.

Procedimento: Antes do cruzamento, informar qual geometria será usada e quais camadas participarão. Para faixa de sítios de 25 km, medir a partir do eixo. Para relação municipal da AII, usar todos os municípios indicados.

Limites: Não transferir automaticamente uma escolha de recorte da planilha para todo o Geoportal. Separar inclusões e sobreposições para não duplicar contagens.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de sítios até 25 km e planilha por todos os municípios da AII. Versão preliminar para revisão de Janderson.

### M17 · Atena: conhecimento e ferramentas reais

Natureza: Regra aprovada

Orientação: Atena deve atuar no aplicativo inteiro, resolver o contexto do projeto e utilizar as ferramentas disponíveis. Conhecer um procedimento não concede permissão nem prova que sua ferramenta esteja integrada.

Procedimento: Interpretar pedido, resolver projeto/camadas, apresentar parâmetros e plano quando necessário, executar ferramenta autorizada, verificar resultado, salvar produto e oferecer abertura no mapa/Estúdio.

Limites: Usar linguagem natural sem exigir código/SQL do usuário. Informar bloqueios específicos. Não declarar ação concluída só porque foi descrita no chat.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de autonomia da Atena; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

### M18 · Navegação e organização do projeto

Natureza: Regra aprovada

Orientação: Concentrar informações, membros e histórico em Gerenciar projeto. Manter Arquivos, Mapa & Análise, Mapas e Atlas e Estúdio de Plantas como áreas de trabalho. Convites devem partir dos membros do projeto.

Procedimento: Manter projeto e produto ao navegar, permitir voltar ao mapa geral e retornar ao projeto. Priorizar projetos acessados recentemente pelo usuário.

Limites: Ferramentas deve expandir dentro da barra lateral na prévia; mudanças de apresentação não comprovam ausência de funcionalidades no publicado.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-local.config.mts; decisões de navegação nesta conversa. Versão preliminar para revisão de Janderson.

### M19 · Informações do projeto e cadastro incompleto

Natureza: Procedimento observado na prévia

Orientação: Cadastrar identificação, cliente, logos, estudo/fase, responsável, processo IPHAN, referência espacial e fontes. Permitir salvar mesmo incompleto e destacar pendências em laranja.

Procedimento: Usar Gerenciar projeto → Informações; preencher o que estiver disponível, salvar e reabrir. O lembrete deve listar pendências. Se algo não se aplicar, registrar isso explicitamente.

Limites: Hoje o cadastro é local ao navegador. A aplicação automática aos novos produtos e persistência no servidor ainda precisam ser integradas; produtos aprovados não são reescritos.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: client/src/components/ProjectInformationPreview.tsx. Versão preliminar para revisão de Janderson.

### M20 · Logos da empresa e do cliente

Natureza: Regra aprovada

Orientação: Permitir selecionar empresa do grupo e cliente, carregar, substituir ou remover logos, com proporção preservada e transparência quando houver.

Procedimento: Cadastrar marcas do projeto. Em cada produto, ajustar ou ocultar quando necessário. Na prévia de Plantas, Adicionar logos do projeto importa as imagens salvas no cadastro para posicionamento na folha.

Limites: Trocar logo do projeto não deve modificar silenciosamente pranchas aprovadas. No Estúdio Cartográfico, não presumir herança automática do novo cadastro enquanto a integração estiver pendente.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: ProjectInformationPreview.tsx; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

### M21 · Plantas: camadas de organização

Natureza: Procedimento observado na prévia

Orientação: Organizar desenhos, imagens e logos em camadas nomeadas, com opção de ligar e desligar. Nesta ferramenta, criar camada significa criar uma camada de organização da planta.

Procedimento: Informar nome em Camadas da planta → Adicionar camada; selecionar essa camada ao inserir elementos ou imagens; salvar versão e conferir visibilidade após reabrir.

Limites: Camada de organização não é importação automática de uma camada GIS do projeto. Não afirmar suporte a DWG/DXF apenas porque existe um link Arquivos CAD.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts. Versão preliminar para revisão de Janderson.

### M22 · Plantas: imagens, posição e exportação

Natureza: Procedimento observado na prévia

Orientação: Adicionar PNG, JPEG ou WebP de até 4 MB, com limites internos de imagem. Posicionar imagens e logos por arraste ou campos X/Y/largura/altura em milímetros; ajustar opacidade e camada.

Procedimento: Selecionar a imagem, ajustar posição/tamanho, salvar versão e reabrir. Exportar SVG e conferir imagem embutida e posição. No ensaio, uma logo foi preservada em X=260 mm e Y=260 mm.

Limites: Dimensões físicas da imagem não alteram a escala do desenho. Imagens não viram geometrias GIS. Exportação direta da planta em PDF ainda não foi implementada nesta etapa.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts; ensaio de 07/12/2026. Versão preliminar para revisão de Janderson.

### M23 · Plantas: implantação UTM no mapa

Natureza: Procedimento existente a validar por projeto

Orientação: Manter desenho local separado de implantação georreferenciada. Para enviar uma planta ao mapa, definir origem, fuso, hemisfério, rotação e unidade corretamente em SIRGAS 2000.

Procedimento: Conferir os parâmetros, salvar a versão e usar Enviar versão ao mapa. Verificar a posição resultante contra referência independente antes de considerar a implantação correta.

Limites: Valores iniciais são exemplos da interface, não coordenadas oficiais do empreendimento. Não exportar logos/imagens como perímetros de implantação.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts. Versão preliminar para revisão de Janderson.

### M24 · Exportação de vetores e preservação de atributos

Natureza: Regra aprovada

Orientação: Oferecer arquivo original e formatos compatíveis como Shapefile ZIP, KML e GeoJSON; GPX conforme suporte e geometria. Preservar nomes, códigos e processos IPHAN.

Procedimento: Escolher formato, baixar e reabrir em GIS independente; conferir CRS, feições, atributos, acentos e arquivos auxiliares do Shapefile.

Limites: Um formato desejado não é automaticamente suportado. Se indisponível ou incompatível, informar o limite em vez de gerar arquivo com extensão enganosa.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-exportar-vetor.mts; pedidos de formatos nesta conversa. Versão preliminar para revisão de Janderson.

### M25 · GeoTIFF e COG: processamento real

Natureza: Fluxo aprovado com disponibilidade a conferir

Orientação: Importar GeoTIFF, validar referência e extensão, processar COG e usar raster georreferenciado nos mapas/atlas. Guardar TIFF original não equivale a gerar COG.

Procedimento: Verificar worker/adaptador, executar ingestão, conferir estado, raster/tiles, CRS, escala e uso no arquivo exportado.

Limites: Indisponibilidade do worker foi observada no publicado em 02/12; isso não certifica o estado atual nem prova migração de banco faltante.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Auditoria de 02/12/2026; previa-local-raster.mts. Versão preliminar para revisão de Janderson.

### M26 · Relevo, uso do solo e cavidades

Natureza: Diretrizes aprovadas com disponibilidade a verificar

Orientação: Foram solicitados Copernicus GLO-30 para relevo, elevação, declividade e curvas; MapBiomas para uso/cobertura; base oficial CECAV para cavidades; além de fontes fundiárias e elétricas.

Procedimento: Identificar origem, edição, cobertura, licença e método de derivação. Para CECAV, priorizar conexão; se necessário usar download oficial e atualização de 30 dias, com verificação da edição.

Limites: Estas solicitações não comprovam cobertura nacional, funcionamento contínuo ou atualização agendada. Relevo sombreado, declividade e curvas são produtos distintos e precisam de validação própria.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de bases temáticas nesta conversa; relatório comparativo de 02/12/2026. Versão preliminar para revisão de Janderson.

### M27 · Limpar mapa e navegação mundial

Natureza: Regra aprovada

Orientação: Limpar mapa deve deixar apenas o fundo, sem apagar arquivos, projetos ou produtos. Permitir religar camadas. O mapa mundial não deve repetir vários mundos ao afastar nem ficar restrito ao Brasil.

Procedimento: Desligar seleções, IBGE, conexões e sobreposições pessoais; conferir mapa-base e reativação. No zoom mínimo, manter uma visualização mundial única.

Limites: A limpeza deve respeitar preferências por usuário; não usar uma alteração global compartilhada para limpar apenas a visualização pessoal.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos Limpar mapa e mundo sem repetição; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

### M28 · Prévia, publicado e rastreabilidade

Natureza: Regra aprovada

Orientação: Validar mudanças na prévia antes de alterar o publicado. Registrar mudanças em commits e envio ao repositório, identificando trabalho do Codex e explicando processos no código/documentação.

Procedimento: Testar fluxo real, salvar/reabrir/exportar, registrar limites e evidências. Preservar alterações de terceiros. Implantação, merge e migração exigem escopo próprio; não inferir migração faltante só por diferença visual.

Limites: Não versionar credenciais, dados sensíveis ou acervo arqueológico no repositório público. Publicar regras gerais não significa publicar dados dos projetos.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Instruções de commit/push e revisão antes de publicar nesta conversa. Versão preliminar para revisão de Janderson.

### M29 · Ensinar a Atena: revisão e integração pendente

Natureza: Limite técnico atual

Orientação: Esta área prepara orientações e conhecimento para revisão. O conteúdo cadastrado fica neste navegador; o modelo não foi treinado e ainda não consulta automaticamente os registros ao responder.

Procedimento: Revisar título, conteúdo, fonte, categoria e ressalvas; marcar revisão e salvar. Para implantação futura, adicionar persistência no servidor, escopo/permissões, recuperação de contexto e testes com ferramentas reais.

Limites: Conhecimento não substitui validação espacial, fonte oficial, permissão ou implementação. Não transformar sugestões ou exemplos históricos em regras globais.

Fonte: Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: client/src/components/AtenaKnowledgePreview.tsx. Versão preliminar para revisão de Janderson.

## Anexo G — comparação funcional completa, C01–C74

Mantém o escopo da inspeção anterior de 07/12/2026. Consulte os complementos desta versão para GPX, contagens do acervo, produtos/modelos, revisões e versões dos dados. “Não encontrado” significa não demonstrado na área examinada; não é prova de ausência em todo o servidor.

## Projeto e navegação

### C01 · Organização do workspace — diferença

Prévia: Quatro abas de trabalho; gestão no menu Gerenciar projeto; Atena no cabeçalho.

Publicado: Sete abas: Visão Geral, Membros, Arquivos, Mapa & Análise, Estúdio, Plantas e Histórico.

Ação recomendada: Integrar o cabeçalho e a separação entre gestão e produção sem remover funções existentes.

Como validar: Navegar pelas quatro áreas e voltar de Informações/Membros/Histórico sem perder o produto aberto.

Evidência: previa-informacoes.txt; publicado-informacoes.txt

Natureza: interface

### C02 · Informações ampliadas — diferença

Prévia: Cadastro com identificação, estudo, fase, descrição, responsável, registro, processo, CRS e créditos.

Publicado: Visão Geral mostra cliente, datas e quantidade de membros.

Ação recomendada: Implementar formulário autorizado e persistência no servidor. O formulário da prévia não é uma API pronta.

Como validar: Salvar dados parciais, recarregar e abrir com outro usuário autorizado; negar acesso de usuário externo.

Evidência: previa-informacoes.txt; publicado-informacoes.txt

Natureza: interface + persistência

### C03 · Cadastro incompleto como lembrete — diferença

Prévia: Permite salvar incompleto e mostra aviso laranja com sete pendências no ensaio.

Publicado: Não foi localizado indicador equivalente na Visão Geral.

Ação recomendada: Separar obrigatoriedade técnica de completude cadastral e mostrar pendências sem bloquear rascunhos.

Como validar: Salvar com campos opcionais vazios, conferir aviso e eliminá-lo somente após completar os dados.

Evidência: previa-informacoes.txt; publicado-informacoes.txt

Natureza: interface

### C04 · Logos associadas ao projeto — diferença

Prévia: Empresa e cliente possuem imagem, prévia e preferência para novos produtos.

Publicado: Logos aparecem no Estúdio por produto; a Visão Geral não oferece cadastro de marcas do projeto.

Ação recomendada: Persistir identidade do projeto e copiar a configuração para novos produtos sem reescrever os aprovados.

Como validar: Criar dois produtos com ambas as logos, reabrir e comparar com um produto antigo preservado.

Evidência: previa-informacoes.txt; publicado-corredor.txt

Natureza: persistência + interface

### C05 · Botão Configurações do projeto — falha

Prévia: Gerenciar projeto abre áreas concretas.

Publicado: O clique em Configurações não abriu painel nem navegação. Na branch de deploy consultada o botão não possui onClick.

Ação recomendada: Ligar o botão a uma função real ou retirar o controle até existir destino; confirmar o código efetivamente implantado.

Como validar: Clicar com permissão de edição; exigir destino visível e retorno seguro.

Evidência: publicado-informacoes.txt; fonte ProjectDetail.tsx:208–212

Natureza: interface / código candidato

### C06 · Ferramentas no menu lateral — diferença

Prévia: Grupo expansível dentro da barra, com Atena e Gestão e Conexões.

Publicado: Menu flutuante com Observações, Malha de Campo, Mapas Técnicos, Repositório, Conexões e Upload GIS.

Ação recomendada: Consolidar entradas e manter ferramentas de projeto dentro do workspace; evitar atalhos concorrentes.

Como validar: Abrir/fechar com mouse e teclado; nenhum submenu deve ficar atrás da barra.

Evidência: publicado-menu.txt; previa-local.config.mts

Natureza: interface

### C07 · Membros e histórico — presente

Prévia: Acessíveis por Gerenciar projeto.

Publicado: Abas Membros e Histórico carregaram conteúdo; existe Adicionar Membro.

Ação recomendada: Preservar estas funções ao reorganizar. Convites não foram enviados nesta auditoria.

Como validar: Em homologação, convidar membro, verificar papéis e histórico sem expor outro projeto.

Evidência: publicado-informacoes.txt; navegação direta observada

Natureza: interface

### C08 · Projetos recentemente acessados — pendente

Prévia: Código da prévia utiliza preferência local de recentes.

Publicado: Lista Meus Projetos aparece; a ordenação por último acesso não foi demonstrada com acessos controlados.

Ação recomendada: Definir e testar histórico por usuário; não tratar ordem atual como prova de implementação.

Como validar: Abrir A, depois B; recarregar e conferir B antes de A para o mesmo usuário.

Evidência: previa-local.config.mts:563; mapa inicial observado

Natureza: persistência a confirmar

## Arquivos e camadas

### C09 · Apresentação dos arquivos — diferença

Prévia: Lista compacta, busca por nome/tipo e botão Adicionar arquivo.

Publicado: Área de upload extensa e lista sem campo de busca na tela inspecionada.

Ação recomendada: Trazer a busca e recolher o upload quando não estiver em uso.

Como validar: Buscar arquivo pelo nome e tipo; cancelar upload deve preservar a lista.

Evidência: previa-arquivos.txt; publicado-arquivos.txt

Natureza: interface

### C10 · Formatos no botão de download — diferença

Prévia: Menu Arquivo original, Shapefile ZIP, KML e GeoJSON.

Publicado: Botão Download do KMZ oferece o caminho do original; não foi mostrado menu de conversão nessa lista.

Ação recomendada: Integrar exportação de vetores autorizados preservando atributos e CRS.

Como validar: Exportar a mesma camada nos formatos compatíveis e reimportar conferindo contagem e atributos.

Evidência: previa-exportacoes.txt; publicado-arquivos.txt

Natureza: interface + exportador

### C11 · GPX e demais formatos solicitados — pendente

Prévia: O menu observado não inclui GPX.

Publicado: Também não foi demonstrado GPX na lista do projeto.

Ação recomendada: Registrar requisito aberto em ambos; definir quais geometrias o formato aceita, sem conversão enganosa.

Como validar: Exportar pontos/linhas em GPX e testar num leitor independente; explicitar incompatibilidade de polígonos.

Evidência: previa-exportacoes.txt; publicado-arquivos.txt

Natureza: interface

### C12 · Versões e visualização no mapa — presente

Prévia: Histórico de versões e Abrir no mapa.

Publicado: Arquivo KMZ tem v1, histórico e Visualizar no mapa; mapa carregou 135 feições.

Ação recomendada: Preservar original e histórico; não interpretar diferença de volume como perda de migração.

Como validar: Em homologação, adicionar nova versão e retornar à anterior sem perder o arquivo original.

Evidência: previa-arquivos.txt; publicado-arquivos.txt; publicado-mapa.txt

Natureza: interface

### C13 · Tratamento de TIFF — diferença

Prévia: Importação local de raster pela prévia; opção do publicado não tem equivalência visual idêntica.

Publicado: Arquivos separa guardar TIFF original de processar COG; este segundo depende de serviço.

Ação recomendada: Preservar essa distinção útil do publicado. Não confundir guardar uma imagem com criar raster georreferenciado.

Como validar: Upload sintético isolado: original íntegro; COG válido, pirâmides e recorte reais quando o serviço estiver disponível.

Evidência: publicado-arquivos.txt; previa-mapa.txt

Natureza: pipeline / serviço

### C14 · Processamento COG de ponta a ponta — pendente

Prévia: Adapter local indicado na interface.

Publicado: Adapter direct-local e upload de até 100 MB indicados; nenhuma camada raster aprovada neste projeto.

Ação recomendada: Não declarar worker operacional por existir botão; testar ingestão, fila, reprojeção, tiles e reabertura em QA.

Como validar: GeoTIFF conhecido deve produzir COG validado e amostra raster coerente, sem alterar projeto real.

Evidência: publicado-mapa.txt; previa-mapa.txt

Natureza: infraestrutura a confirmar

## Mapa e análise

### C15 · Organização dos painéis — diferença

Prévia: Camadas, Análises e Resultados com cards agrupados/recolhíveis.

Publicado: Controles reunidos numa coluna longa, com cards e instruções expostos.

Ação recomendada: Aplicar grupos de tarefas e recolhimento mantendo seleção, visibilidade e proveniência.

Como validar: Alternar as três áreas sem perder seleção; cabeçalho e mapa devem continuar acessíveis.

Evidência: previa-mapa.txt; publicado-mapa.txt

Natureza: interface

### C16 · Atalhos ADA, AID e AII — diferença

Prévia: Atalhos na operação espacial, com Desenhar com a Atena.

Publicado: Mapa & Análise oferece operação espacial genérica; ADA/AID/AII ficam na página Atena.

Ação recomendada: Disponibilizar os atalhos no contexto do mapa, reutilizando a operação validada.

Como validar: Partir de eixo real, revisar larguras e origem da AID; gerar AII por municípios IBGE com fonte registrada.

Evidência: previa-analises.txt; publicado-mapa.txt; publicado-atena-central.txt

Natureza: interface

### C17 · Malha de pontos no workspace — diferença

Prévia: Botão Criar malha de pontos dentro de Análises.

Publicado: Menu geral oferece Malha de Campo; não apareceu atalho equivalente na coluna deste projeto.

Ação recomendada: Integrar a ferramenta no projeto e abrir com o contexto correto, sem duplicar algoritmos.

Como validar: Gerar malha sintética isolada, salvar como resultado e exportar/reabrir com CRS e espaçamento conferidos.

Evidência: previa-analises.txt; publicado-menu.txt; publicado-mapa.txt

Natureza: interface

### C18 · Desenho e edição básica — presente

Prévia: Barra com ponto, linha, polígono, editar e excluir.

Publicado: As mesmas ferramentas básicas estão presentes.

Ação recomendada: Traduzir nomes acessíveis em inglês e preservar o vínculo ao projeto. Não desenhamos no publicado.

Como validar: Teste de teclado e criação/edição/exclusão em projeto QA, conferindo autorização e histórico.

Evidência: previa-mapa.txt; publicado-mapa.txt

Natureza: interface

### C19 · Árvore de camadas próprias — presente

Prévia: Hierarquia, visibilidade pessoal, seletor de grupo e seleção analítica independente.

Publicado: Hierarquia equivalente aparece e a camada KMZ carregou após o estado inicial de espera.

Ação recomendada: Preservar essa infraestrutura; melhorar a distinção entre carregando, vazio e erro.

Como validar: Carregar novamente; vazio só pode aparecer após concluir a consulta sem camadas.

Evidência: previa-mapa.txt; publicado-mapa.txt

Natureza: interface

### C20 · Folha dentro de Mapa & Análise — diferença

Prévia: Botão Prévia A2 para alternar construção e prancha no projeto de ensaio.

Publicado: Botão Imprimir mapa abre captura da vista atual; o Estúdio é outra aba.

Ação recomendada: Unificar o caminho para o Estúdio sem perder a impressão rápida; remover rigidez de A2 na integração geral.

Como validar: Abrir a prancha do mesmo produto a partir do mapa, editar e retornar com o mesmo contexto.

Evidência: previa-mapa.txt; publicado-impressao-falha.txt

Natureza: interface

### C21 · Impressão direta da vista atual — falha

Prévia: Prévia usa renderizador próprio de prancha; não é o mesmo caminho de captura.

Publicado: Primeira captura falhou por vista/camadas mudando; segunda por tile z=11 x=751 y=1114. PDF ficou indisponível.

Ação recomendada: Aguardar estabilidade, identificar camada/tile com erro e permitir repetir com diagnóstico. Não atribuir a oklch sem reproduzir.

Como validar: Capturar vista estável em A4 e A3 paisagem; testar erro de tile sem liberar PDF parcial silencioso.

Evidência: publicado-impressao-falha.txt; publicado-impressao-falha.jpg

Natureza: renderização / rede

### C22 · Simbologia no mapa e análise — pendente

Prévia: Editor de simbologia existe e produtos têm símbolos específicos.

Publicado: Há seção Editar simbologia e símbolos no Estúdio; alterações completas no mapa não foram executadas.

Ação recomendada: Testar separadamente estilo da camada e estilo do produto; não classificá-los ausentes por painel fechado.

Como validar: Em QA alterar contorno, preenchimento, opacidade, linha e ponto e conferir persistência e PDF.

Evidência: publicado-mapa.txt; publicado-corredor.txt; previa-mapa.txt

Natureza: interface

## Estúdio cartográfico

### C23 · Fluxo e apresentação — diferença

Prévia: Produto em edição, biblioteca, botões por tarefa e estado Versão salva.

Publicado: Formulário lateral com biblioteca em seletor e folha abaixo/ao lado conforme largura.

Ação recomendada: Trazer o fluxo de produção da prévia mantendo funções já existentes do publicado.

Como validar: Pessoa abre produto salvo, identifica rascunho, edita, salva cópia e retorna ao original.

Evidência: previa-estudio-completo.jpg; publicado-estudio-completo.jpg

Natureza: interface

### C24 · Biblioteca de modelos — diferença

Prévia: Doze cartões, com grupos e requisitos de dados explícitos.

Publicado: Sete opções: localização, influência, topografia/relevo, hidrografia, sítios, malha planejada e corredor ADA.

Ação recomendada: Adicionar os modelos que faltam sem simular dados inexistentes; distinguir modelo de produto salvo.

Como validar: Revisar cada cartão, requisitos, bloqueio por falta de dados e resultado real.

Evidência: previa-modelos.txt; publicado-modelos.txt

Natureza: interface

### C25 · Tipos de mapas separados — diferença

Prévia: Relevo/hipsometria, topografia, uso do solo, detalhe, delimitação de sítio, executados e planejado × executado separados.

Publicado: Parte foi agrupada em Topografia/relevo ou Sítios/unidades; uso do solo e executado não aparecem como opções próprias.

Ação recomendada: Completar tipologias e critérios de nomenclatura; manter possibilidade de adicionar modelos futuramente.

Como validar: Cada tipo deve carregar estilo, camadas requeridas e carimbo adequados, com título editável.

Evidência: previa-modelos.txt; publicado-modelos.txt

Natureza: interface

### C26 · A3 paisagem como início — presente

Prévia: A3 horizontal no produto aberto; formato e orientação editáveis.

Publicado: Nova prancha inicia em A3 e Paisagem; não é recurso ausente.

Ação recomendada: Preservar padrão e permitir retrato/paisagem e tamanhos disponíveis.

Como validar: Criar rascunho e alternar tamanho/orientação; conferir elementos dentro da folha.

Evidência: previa-multisselecao.txt; publicado-corredor.txt

Natureza: interface

### C27 · Brasil e região como mapas de situação — presente

Prévia: Dois quadros de situação no modelo.

Publicado: Os dois quadros aparecem nos controles e no PDF A3 exportado.

Ação recomendada: Preservar padrão; diferença de traçado/escala dos quadros decorre também do projeto comparado.

Como validar: Novo produto deve conter Brasil e região, com enquadramento ajustável e fonte.

Evidência: publicado-mapa-A3.pdf; previa-mapa-A3.pdf

Natureza: interface

### C28 · Mover, redimensionar e desfazer — presente

Prévia: Edição visual dos elementos e histórico de alterações.

Publicado: Mover/redimensionar mapa, legenda, norte e situações, com Desfazer/Refazer, já existem.

Ação recomendada: Não reimplementar como se estivesse ausente; ampliar seleção e alinhamento.

Como validar: Mover e redimensionar em rascunho QA; desfazer, refazer e comparar PDF.

Evidência: publicado-multisselecao.txt; previa-multisselecao.txt

Natureza: interface

### C29 · Seleção múltipla e distribuição — diferença

Prévia: Shift + clique manteve Legenda e Norte; painel indicou dois elementos e distribuir exige três.

Publicado: Shift + clique selecionou somente Norte; não apareceu distribuição conjunta.

Ação recomendada: Implementar seleção múltipla, distribuição horizontal/vertical e preservação das extremidades.

Como validar: Selecionar três, distribuir, salvar, reabrir e comparar espaçamentos no PDF.

Evidência: previa-multisselecao.txt; publicado-multisselecao.txt

Natureza: interface

### C30 · Zoom e arraste das feições em cada quadro — diferença

Prévia: Enquadrar mapa oferece principal, nacional e regional, com aproximar/afastar e escala dinâmica.

Publicado: Controles observados movem/redimensionam caixas e fazem zoom da folha; não apareceu modo equivalente de enquadrar feições.

Ação recomendada: Separar zoom da folha, edição da caixa e navegação do conteúdo cartográfico.

Como validar: Aproximar feições nos três quadros, salvar e reabrir; escala principal deve acompanhar o conteúdo.

Evidência: previa-enquadramento.txt; publicado-multisselecao.txt

Natureza: interface

### C31 · Guias, trava e alinhamento — diferença

Prévia: Guias, trava de posição, ajuste preciso, alinhamento e restauração do enquadramento.

Publicado: Não foram encontrados controles equivalentes no Estúdio inspecionado.

Ação recomendada: Integrar gradualmente sem expor medidas de papel como escolha de formato.

Como validar: Travar legenda, tentar arrastar e conferir bloqueio; destravar e alinhar com situação.

Evidência: previa-multisselecao.txt; publicado-multisselecao.txt

Natureza: interface

### C32 · Revisão técnica visível — diferença

Prévia: Painel mostra CRS, extensão métrica e aviso de corte da área.

Publicado: Interface informa escala vazia/automática e impressão a 100%, sem painel equivalente observado.

Ação recomendada: Adicionar avisos calculados por geometria, não apenas checklist visual.

Como validar: Reduzir extensão de enquadramento e exigir aviso antes de exportar um produto de localização completo.

Evidência: previa-multisselecao.txt; publicado-corredor.txt

Natureza: interface

### C33 · Produto salvo recorta a área de referência — limite da prévia

Prévia: Mapa de localização em 1:440.000 mostra aviso de corte; o PDF exportado confirma visão parcial.

Publicado: Não é comparação geométrica válida com o outro lote.

Ação recomendada: Ajustar enquadramento do produto ou identificá-lo como detalhe antes de aprovação final.

Como validar: No mapa de localização completo, envelope de todas as camadas alvo deve caber no quadro sem corte.

Evidência: previa-multisselecao.txt; previa-mapa-A3.pdf

Natureza: dados / configuração do produto

### C34 · Mapas-base por produto — presente

Prévia: Prévia utiliza satélite no produto exportado e permite selecionar fundo.

Publicado: Seletor Fundo do mapa existe; a exportação deste ensaio usou Cartográfico.

Ação recomendada: Não chamar fundo branco de defeito quando Cartográfico foi selecionado. Validar também satélite.

Como validar: Mudar fundo em rascunho QA, salvar e verificar pixels reais e créditos no PDF.

Evidência: publicado-corredor.txt; previa-mapa-A3.pdf; publicado-mapa-A3.pdf

Natureza: interface

### C35 · Marcas prontas versus cadastro vazio — diferença

Prévia: Lista oferece Grupo Arqueo, Arqueogis, Arqueoproject e Arqueocean, além de cliente de teste.

Publicado: Há upload PNG da empresa e cliente; nenhum selecionado no ensaio. Ausência de seleção não prova tabela faltando.

Ação recomendada: Integrar biblioteca institucional revisada e herança do projeto; manter upload autorizado.

Como validar: Selecionar cada empresa e cliente e conferir proporção, posicionamento e presença no PDF.

Evidência: previa-multisselecao.txt; publicado-corredor.txt

Natureza: cadastro + interface

### C36 · Simbologia de produto — presente

Prévia: Contorno, preenchimento e símbolos ajustáveis.

Publicado: Seção de simbologia e nove formatos de ponto anunciados; não é galeria completa do ArcGIS.

Ação recomendada: Preservar recurso e documentar alcance da galeria.

Como validar: Alterar estilo de uma cópia e confirmar que o original não mudou.

Evidência: publicado-corredor.txt; publicado-multisselecao.txt

Natureza: interface

### C37 · Exportação PDF A3 — presente

Prévia: PDF baixado e inspecionado: 420 × 297 mm, uma página, satélite e dois mapas de situação.

Publicado: PDF baixado e inspecionado: 420 × 297 mm, uma página, fundo cartográfico e dois mapas de situação.

Ação recomendada: Preservar exportador; conferir fontes, logos e legenda por modelo. Exportar não certifica ABNT integral.

Como validar: Conferir dimensões físicas, grade, escala gráfica e impressão em tamanho real.

Evidência: verificacao-pdfs.json; ambos os PDFs A3

Natureza: exportação verificada

### C38 · Escala geométrica no PDF amostrado — presente

Prévia: Grade de 25 km ocupa aproximadamente 56,818 mm, compatível com 1:440.000.

Publicado: Grade de 25 km ocupa 62,5 mm, compatível com 1:400.000.

Ação recomendada: Manter teste matemático por produto. Isso não certifica datum de origem, acurácia de campo ou todas as escalas.

Como validar: Repetir medida em X e Y, com outros papéis e escala explícita, sem ajustar à página.

Evidência: medicao-grade-pdf.json; ambos os PDFs A3

Natureza: validação numérica amostral

### C39 · Salvar, copiar e reabrir no publicado — pendente

Prévia: Produtos salvos são listados na prévia; biblioteca mostra dez produtos do projeto de ensaio.

Publicado: Há Salvar, Duplicar e biblioteca; não salvamos nem alteramos produto real nesta execução.

Ação recomendada: Testar persistência em projeto QA separado; não concluir falha pela quantidade de produtos de outro projeto.

Como validar: Criar, salvar, recarregar, duplicar e editar cópia, preservando configuração e original.

Evidência: previa-estudio-completo.jpg; publicado-corredor.txt

Natureza: persistência a testar

## Atlas

### C40 · Retangular e corredor ADA — presente

Prévia: Biblioteca oferece atlas por grade e por corredor.

Publicado: Modo do atlas oferece Retangular e Corredor; texto explicita foco ADA e escala inicial 1:4.500 ajustável.

Ação recomendada: Preservar o que já chegou ao site; não registrar atlas como totalmente ausente.

Como validar: Selecionar eixo contínuo conhecido; conferir origem, sobreposição e foco ADA.

Evidência: publicado-corredor.txt; previa-modelos.txt

Natureza: interface

### C41 · Atlas como produto navegável no Estúdio — diferença

Prévia: Atlas aparece no mesmo seletor de produtos da prévia, com índice e edição por folha no fluxo desenvolvido.

Publicado: Modo corredor inspecionado apresenta parâmetros e exportação; não foi encontrada navegação do índice e de folhas editáveis nesse painel.

Ação recomendada: Unificar atlas persistido, índice, folha atual e exportação no Estúdio.

Como validar: Salvar atlas, reabrir índice, ir a folha central, editar e salvar cópia sem regenerar um produto desvinculado.

Evidência: publicado-corredor.txt; previa-modelos.txt

Natureza: interface + configuração do produto

### C42 · PDF completo de corredor e escala de cada folha — pendente

Prévia: Existem fluxos de ensaio; nesta execução não foi regenerado o atlas completo.

Publicado: Parâmetros foram inspecionados; exportação completa de corredor não foi disparada.

Ação recomendada: Executar teste em homologação com eixo e ADA controlados, inclusive múltiplos segmentos.

Como validar: Validar índice, total, cobertura contínua, sobreposição, numeração e escala 1:4.500 em todas as folhas.

Evidência: publicado-corredor.txt; escopo de auditoria

Natureza: renderizador / desempenho

## Plantas

### C43 · Organização de camadas na planta — diferença

Prévia: Painel Camadas da planta permite adicionar camada e ligar/desligar desenhos, vetores, fundo e logos.

Publicado: Tela inspecionada apresenta camada do desenho como campo de texto, sem o painel ampliado de camadas.

Ação recomendada: Integrar estrutura de camadas com visibilidade e versão, respeitando os dados atuais.

Como validar: Criar camada vazia, incluir elemento, desligar, salvar, reabrir e conferir SVG/JSON.

Evidência: previa-plantas.txt; publicado-plantas.txt

Natureza: interface + documento versionado

### C44 · Adicionar imagens e posicionar logos — diferença

Prévia: Painel Imagens e logos, adicionar imagem e logos do projeto; posição/tamanho de elementos de folha.

Publicado: Não há esse painel na tela e no componente candidato consultado.

Ação recomendada: Implementar imagens com limites, validação e vínculo de propriedade; nunca deslocar fundo georreferenciado como logo.

Como validar: Inserir duas logos e foto, reposicionar, salvar/reabrir e conferir exportação.

Evidência: previa-plantas.txt; publicado-plantas.txt

Natureza: interface + armazenamento

### C45 · Planta com geometrias reais — diferença

Prévia: Planta aberta contém AII, AID, ADA e eixo, CRS EPSG:31984 e satélite georreferenciado.

Publicado: Editor observado permite desenho em coordenadas locais e implantação UTM, mas não oferece o fluxo automático equivalente de camadas reais.

Ação recomendada: Integrar leitura autorizada das camadas e snapshot geográfico; generalizar CRS e projeto.

Como validar: Conferir vértices, atributos, anéis internos, extensão raster e transformação metros/milímetros.

Evidência: previa-plantas.txt; publicado-plantas.txt; previa-planta-georreferenciada.mts

Natureza: GIS + renderização + persistência

### C46 · Ferramentas básicas e versões — presente

Prévia: Linha, retângulo, círculo, texto, cota e bloco; salvar versão/cópia e importar/exportar JSON/SVG.

Publicado: As seis ferramentas e controles equivalentes estão presentes; planta Teste QA aparece no seletor após carregar.

Ação recomendada: Preservar; não confundir uma nova planta vazia com falha de carregamento.

Como validar: Em QA criar e reabrir versão, restaurar uma anterior e comparar o SVG.

Evidência: previa-plantas.txt; publicado-plantas.txt

Natureza: interface

### C47 · Ação Nova explícita — diferença

Prévia: Botão Nova ao lado da versão.

Publicado: Nova planta é opção do seletor.

Ação recomendada: Pode ser alinhado à prévia por clareza; não é ausência funcional total.

Como validar: Abrir nova sem sobrescrever a atual; avisar sobre alterações não salvas.

Evidência: previa-plantas.txt; publicado-plantas.txt

Natureza: interface

### C48 · PDF direto e importação CAD completa — pendente

Prévia: Exportações observadas são JSON e SVG; não há botão de PDF da planta.

Publicado: Também JSON e SVG; Arquivos CAD é link para arquivos, não demonstra importar DWG/DXF.

Ação recomendada: Registrar requisito aberto em ambos. Não vender editor CAD completo com base nessas ferramentas.

Como validar: Definir exportação PDF com escala física; testar DWG/DXF somente se houver importador implementado.

Evidência: previa-plantas.txt; publicado-plantas.txt

Natureza: interface

### C49 · Snapshot, abrangência e nível de detalhe — limite da prévia

Prévia: Geometrias são cópia da criação; escala automática 1:1.145.000 cobre toda a AII e não é planta de detalhe.

Publicado: Não há prova de equivalência desse fluxo no publicado.

Ação recomendada: Indicar snapshot e data; criar recortes de detalhe e escala adequados; não sincronizar silenciosamente.

Como validar: Atualizar fonte em QA: versão antiga permanece; nova geração incorpora a alteração explicitamente.

Evidência: previa-plantas.txt; previa-planta-georreferenciada.mts

Natureza: interface

## Atena e conhecimento

### C50 · Ensinar a Atena — diferença

Prévia: Formulário, importação do manual, fontes, revisão e busca; 30 registros, 27 para revisão.

Publicado: Página Atena tem pedidos e modelos, sem seção Ensinar a Atena observada.

Ação recomendada: Criar base compartilhada com autoria, fonte, revisão, versões e permissões.

Como validar: Conteúdo não revisado não orienta ação; revisado é citado; revogado deixa de orientar novos pedidos.

Evidência: previa-atena.txt; publicado-atena-central.txt

Natureza: persistência + recuperação

### C51 · Aplicação das regras revisadas — diferença

Prévia: Adaptadores de mapas, atlas e plantas consultam registros revisados e registram orientações usadas.

Publicado: O fluxo de conhecimento revisado da prévia não aparece na central publicada.

Ação recomendada: Portar recuperação e resolução de conflitos para o servidor, com autorização e precedência do pedido explícito.

Como validar: Solicitar atlas sem repetir papel/escala; exigir ADA, A3 paisagem, 1:4.500 e citar regras; pedido explícito diferente deve prevalecer.

Evidência: previa-atena-conhecimento.mts; previa-atena-produtos.mts; previa-atena.txt

Natureza: orquestração + recuperação

### C52 · Pergunta livre sobre ferramentas — falha

Prévia: Prévia tem comandos específicos de trabalho; não é prova de conversação geral.

Publicado: Pergunta Quais ferramentas você pode usar... recebeu Comando não suportado; Ajuda respondeu lista de comandos.

Ação recomendada: Melhorar interpretação e resposta explicativa sem executar ações; não confundir chat determinístico com IA geral.

Como validar: Perguntar capacidades e limites em linguagem natural; obter resposta útil e fiel às ferramentas disponíveis.

Evidência: publicado-atena.txt

Natureza: interpretação / experiência

### C53 · Plano e confirmação — presente

Prévia: Prévia exibe plano antes de executar.

Publicado: Central dispõe de análise, seleção independente, revisão de plano, histórico e modelos.

Ação recomendada: Preservar revisão e autorização; conhecimento nunca concede permissões novas.

Como validar: Pedido sem confirmar não cria camada; confirmar com usuário sem permissão deve ser negado.

Evidência: publicado-atena-central.txt; previa-atena.txt

Natureza: interface

### C54 · Atena no contexto do Estúdio — diferença

Prévia: Trabalhar com a Atena no Estúdio e botão no cabeçalho do projeto.

Publicado: Há chat flutuante geral e Criar com a Atena em Plantas, sem o botão contextual equivalente no Estúdio observado.

Ação recomendada: Passar projeto, produto e estado autorizado do editor à ação contextual.

Como validar: Abrir Atena pelo produto e conferir que o pedido não usa outro projeto ou sobrescreve o original.

Evidência: previa-modelos.txt; publicado-corredor.txt; publicado-plantas.txt

Natureza: interface

### C55 · Modelos especializados e bloqueios — presente

Prévia: Manual diferencia regra de equipe de dado técnico confirmado.

Publicado: Central mostra modelos de influência, sítios e prospecção; relevo, preditivo e coerência sinalizados bloqueados.

Ação recomendada: Preservar bloqueios por falta de evidência; biblioteca não deve fabricar dados para parecer completa.

Como validar: Modelo sem dados suficientes deve explicar o bloqueio e pedir a fonte adequada.

Evidência: publicado-atena-central.txt; previa-atena.txt

Natureza: interface

### C56 · Regras de ADA e AID divergentes — pendente

Prévia: Camadas atuais identificadas como ADA 30 m/lado e AID 250 m/lado do eixo no ensaio.

Publicado: Central inicia ADA 35 m/lado e AID 250 m a partir da ADA; opção de origem pode ser alterada.

Ação recomendada: Não impor valor universal: carregar parâmetros aprovados por projeto. AID a partir da ADA não equivale a 250 m do eixo.

Como validar: Conferir distância em seção perpendicular e proveniência; apresentar largura/origem antes de calcular.

Evidência: publicado-atena-central.txt; previa-mapa-A3.pdf

Natureza: regra técnica / configuração

### C57 · Alcance real da IA e persistência — limite da prévia

Prévia: Conhecimento e cadastro usam localStorage; adaptador de mapas/plantas restringe projectId 11; status indica configured:false e preview-tools.

Publicado: Pergunta livre não foi interpretada; configuração do provedor no servidor não foi auditada.

Ação recomendada: Generalizar ferramentas e persistência; configurar IA e testar permissões/erros no ambiente próprio. Não é treinamento permanente do modelo.

Como validar: Outro navegador deve recuperar conhecimento autorizado; ferramenta deve funcionar em segundo projeto e negar projeto externo.

Evidência: ProjectInformationPreview.tsx; AtenaKnowledgePreview.tsx; previa-atena-produtos.mts:16; previa-local.config.mts:33

Natureza: arquitetura / bloqueador de publicação

## Fontes e mapa inicial

### C58 · Gestão e Conexões simplificada — diferença

Prévia: Somente quadro Conexões cadastradas, com fontes e ressalvas de cobertura.

Publicado: Além das conexões, ainda Bases oficiais, serviços remotos, SIGA, downloads legados e texto sobre caches.

Ação recomendada: Consolidar catálogo e retirar quadros redundantes; manter diagnósticos acessíveis dentro de cada fonte.

Como validar: Nenhuma fonte deve desaparecer; cada uma deve ter origem, cobertura, tipo e erro verificável.

Evidência: previa-conexoes.txt; publicado-conexoes.txt

Natureza: interface

### C59 · Catálogo temático versus institucional — diferença

Prévia: Grupos por tema: cavidades, fundiário, uso do solo, infraestrutura, relevo, águas e patrimônio.

Publicado: Painel principal organiza INDE por instituições e conectores; não reproduz a árvore temática da prévia.

Ação recomendada: Oferecer tema > fonte > subcamada, preservando catálogo institucional e busca.

Como validar: Abrir grupo, selecionar subcamada e fechar sem perder seleção; distinguir WMS visual de vetor analítico.

Evidência: previa-arvore.txt; publicado-arvore.txt

Natureza: interface

### C60 · IPHAN e descoberta automática — presente

Prévia: Grupo IPHAN no conjunto de conexões.

Publicado: Consulta de capacidades retornou 27 subcamadas WMS 1.3.0, incluindo Empreendimentos FCA, fca, Entrada_FCA, sítios, bens materiais e imateriais.

Ação recomendada: Preservar conector; validar atributos consultáveis e limites de análise separadamente.

Como validar: Marcar uma camada em QA, receber imagem, desligar; consultar atributo oficial com proveniência quando disponível.

Evidência: publicado-iphan-capacidades.txt; publicado-arvore.txt

Natureza: interface

### C61 · Fontes que já estão cadastradas no site — presente

Prévia: Prévia possui lista ampliada.

Publicado: Cadastro inclui IPHAN, FUNAI/CMR, três bases INCRA via Ibama, quilombolas, ANEEL GGT, CECAV, SP, MG, RS, MapBiomas e ANA.

Ação recomendada: Não recriar duplicatas; validar cada serviço e suas subcamadas na conexão existente.

Como validar: Separar cadastro existente, capacidades válidas, imagem válida e dados analíticos disponíveis.

Evidência: publicado-conexoes.txt

Natureza: interface

### C62 · Relevo, Palmares e recortes locais — diferença

Prévia: Catálogo lista Copernicus local, WorldCover local, Palmares por município, CE/Fortaleza, RN/Natal, patrimônios da AII e complementos RS.

Publicado: Essas entradas específicas não apareceram na lista publicada; isso não exclui outras fontes na INDE.

Ação recomendada: Integrar fontes e coberturas explicitamente; não chamar recorte municipal de cobertura estadual integral.

Como validar: Verificar extensão, licença, data e consulta; alternar cada fonte no recorte correto.

Evidência: previa-conexoes.txt; publicado-conexoes.txt

Natureza: catálogo + dados de referência

### C63 · Bens culturais ainda com localização pendente — pendente

Prévia: Árvore indica Maranguape com localização pendente e três pendências, além de municípios sem tombamento confirmado na pesquisa.

Publicado: Não há prova dessa organização no catálogo publicado.

Ação recomendada: Preservar pendências; não colocar coordenadas inventadas nem interpretar pesquisa inconclusiva como inexistência de bem.

Como validar: Cada bem confirmado deve ter fonte e geometria revisada; pendente deve continuar sem falso ponto exato.

Evidência: previa-arvore.txt; previa-conexoes.txt

Natureza: evidência / dados

### C64 · Busca por cidade — presente

Prévia: Caucaia retorna município e localidades.

Publicado: Caucaia retornou município CE IBGE 2303709, localidade e Caucaia do Alto SP.

Ação recomendada: Não repetir o diagnóstico antigo de busca sem resultados. Ampliar amostra antes de certificar toda a busca.

Como validar: Testar nomes com acentos, homônimos, projeto, arquivo e coordenadas; manter origem clara.

Evidência: previa-busca.txt; publicado-busca.txt

Natureza: interface

### C65 · Repetição de mundos no zoom mínimo — falha

Prévia: Após afastamentos, mantém uma representação mundial sem repetição horizontal visível.

Publicado: Após cinco afastamentos, a captura mostra vários mundos repetidos e grandes faixas vazias.

Ação recomendada: Ajustar zoom mínimo dinâmico, wrapping e limites de navegação mundiais, sem restringir ao Brasil.

Como validar: Testar telas de larguras distintas, afastar e arrastar entre continentes; não repetir nem bloquear outros países.

Evidência: previa-mundo.jpg; publicado-mundo.jpg

Natureza: mapa / renderização

### C66 · Projetos no mapa geral — diferença

Prévia: Botão Abrir Projetos e retorno contextual incluindo projectId e aba de origem.

Publicado: Lista Meus Projetos abre o workspace; Ver no mapa geral aponta para / sem parâmetro de contexto nessa tela.

Ação recomendada: Restaurar seleção geográfica e retorno ao projeto/aba de origem; não confundir empreendimentos IPHAN com projetos internos.

Como validar: Ir do projeto ao mapa geral, selecionar interesse e voltar ao mesmo projeto e aba.

Evidência: previa-informacoes.txt; publicado-informacoes.txt; mapa inicial observado

Natureza: interface

### C67 · Limpar mapa e consulta IPHAN — presente

Prévia: Limpar mapa e Consultar sítios IPHAN presentes.

Publicado: Ambos os controles continuam presentes no publicado; não foram removidos.

Ação recomendada: Testar desligamento/religamento em QA, pois limpar pode persistir preferências. Não foi acionado nesta auditoria.

Como validar: Ligar projeto, IBGE e IPHAN, limpar e reativar; só o fundo deve permanecer após limpar.

Evidência: publicado-busca.txt; previa-busca.txt

Natureza: interface

### C68 · Rodapé informativo no mapa inicial — diferença

Prévia: Interface da prévia sem a caixa permanente de modo e orientação para workspace.

Publicado: Publicado mostra Modo 2D, Visão Global, selecionados e instrução para abrir workspace.

Ação recomendada: Reavaliar e recolher informação secundária conforme a preferência de espaço de mapa.

Como validar: Conferir que seleção, escala e ajuda continuam acessíveis sem cobrir o mapa.

Evidência: publicado-busca.txt; previa-busca.txt

Natureza: interface

### C69 · CECAV, relevo derivado e atualização automática — pendente

Prévia: Entradas no catálogo não comprovam execução de atualização periódica.

Publicado: CECAV está cadastrado; não foi testada atualização agendada nem inventário completo.

Ação recomendada: Conferir fonte atual, tarefa de 30 dias quando aplicável, logs e verificação de mudanças; não confundir cache com atualização oficial.

Como validar: Executar rotina em homologação, registrar versão/hash/fonte/data e restaurar anterior se a nova falhar.

Evidência: previa-conexoes.txt; publicado-conexoes.txt

Natureza: agendamento / dados a confirmar

### C70 · Ficha de sítio, tipologia, acervo e cruzamentos — pendente

Prévia: Camadas de recortes e históricos existem no projeto da prévia.

Publicado: Consulta IPHAN está presente, mas ficha completa, tipologia confirmada e cruzamento com AII não foram executados neste projeto distinto.

Ação recomendada: Testar com fonte oficial e guardar afirmações confirmadas com fonte; não inferir migração pela ausência de dados de outro lote.

Como validar: Clicar sítio conhecido, conferir nome/código/classificação/síntese, cruzar geometria em QA e citar origem da tipologia.

Evidência: previa-mapa.txt; publicado-mapa.txt

Natureza: dados / consulta a testar

### C71 · 3D, medição, acessibilidade e desempenho — pendente

Prévia: Controles 2D/3D, medição e arraste aparecem.

Publicado: Controles equivalentes aparecem; marcadores têm nome genérico Marker e desenho apresenta rótulos em inglês.

Ação recomendada: Testar jornadas próprias e nomes acessíveis; não certificar 3D ou acessibilidade integral por captura de tela.

Como validar: Navegação por teclado, foco, leitores, mapa 3D com fontes compatíveis e carga grande em QA.

Evidência: publicado-mapa.txt; publicado-busca.txt; previa-busca.txt

Natureza: testes adicionais

## Integração e publicação

### C72 · Branches e produto publicado não são a mesma coisa — diferença

Prévia: Trabalho recente está em codex/informacoes-projeto-previa, commit remoto be60ee3; checkout local aa939bd.

Publicado: Branch candidata feat/deploy-login-proprio aponta a 956d812; a identidade do build realmente servido não foi comprovada.

Ação recomendada: Identificar SHA do build e imagem/serviço em execução antes de comparar migrações. Não fazer merge automático.

Como validar: Expor metadado atual confiável e confrontar SHA, build e artefato implantado.

Evidência: ls-remote desta execução; GitHub consultado

Natureza: entrega / infraestrutura

### C73 · Migrações Drizzle efetivamente aplicadas — pendente

Prévia: Checkout local tem journal até 0014; prévia também usa JSON/localStorage.

Publicado: Branch candidata contém journal 0000–0025; existem migrations de produtos, conexões, acervo, marcas e plantas. Isso não prova aplicação na VPS.

Ação recomendada: Ler journal real de migração e schema no banco, sem executar db:push como diagnóstico.

Como validar: Comparar histórico aplicado, tabelas, índices e permissões com o SHA implantado; ensaiar backup e rollback antes de alterar.

Evidência: drizzle/meta/_journal.json da branch; package.json

Natureza: banco a confirmar

### C74 · Portabilidade e segurança do protótipo — limite da prévia

Prévia: Vite injeta módulos de prévia; backend local e comandos de ensaio dependem do projeto 11 e de arquivos locais.

Publicado: Publicado usa rotas e persistência próprias. Não é seguro substituí-lo pela pasta da prévia.

Ação recomendada: Portar funcionalidades para módulos do aplicativo, validar contratos, permissões, armazenamento e logs; remover dependências da máquina pessoal.

Como validar: Build e suíte em ambiente limpo; segundo projeto, dois papéis de usuário, recarga e falhas de serviço testados.

Evidência: previa-local.config.mts; previa-atena-produtos.mts; código da prévia

Natureza: arquitetura / bloqueador de publicação

## Anexo H — comparações visuais

Cadastro ampliado e Visão Geral publicada.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Modelos cartográficos: cartões da prévia e seletor publicado.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Plantas: camadas, imagens e editor básico publicado.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Ensinar a Atena na prévia e central publicada.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Gestão e Conexões nos dois ambientes.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Busca por Caucaia presente nos dois ambientes.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Repetição mundial ainda observada no publicado.

[Imagem disponível no PDF e no pacote privado da auditoria.]

PDFs A3 exportados de projetos distintos; comparação de recursos, não de traçado.

[Imagem disponível no PDF e no pacote privado da auditoria.]

Falha de captura direta por tile no publicado.

[Imagem disponível no PDF e no pacote privado da auditoria.]

## Plano de transferência sem perda de conteúdo

| Frente | O que precisa ser feito | Aceitação |
| --- | --- | --- |
| Código e interface | Portar recursos selecionados da prévia para componentes/rotas/serviços reais; não instalar o plugin demonstrativo como backend. | Build em ambiente limpo e jornadas por perfil. |
| Projetos e camadas | Mapear identidade do projeto, arquivos e versões; preservar originais, atributos e procedência. | Contagens, hashes, CRS e comparação espacial antes/depois. |
| Conhecimento da equipe | Migrar registros e revisões autorizadas para base compartilhada. | Pedido cita regra revisada; não revisado/revogado não orienta ação. |
| Acervo técnico IPHAN | Reconciliar observações e campos, preservando ausência de tipologia e erros da fonte. | Sem duplicação silenciosa, inferência ou confirmação falsa. |
| Logos e documentos | Selecionar marcas aprovadas e documentos úteis; excluir clientes fictícios do conjunto inicial. | Abrir produtos em outro navegador e conferir as duas logos e fontes. |
| Produtos e templates | Separar modelos, produtos, versões e arquivos gerados; remapear IDs. | Reabrir, copiar, editar e exportar sem alterar original. |
| Rasters e derivados | Provisionar GDAL/PROJ e storage próprio; registrar CRS, licença e resolução. | COG real e mapa georreferenciado coerente após reabertura. |
| Operação e liberação | Identificar build/banco reais, ensaiar backup/rollback, validar amostras e obter aprovação. | Não executar db:push por tentativa nem confundir código no Git com deploy. |

Conhecimento de equipe e cadastro ampliado podem exigir schema novo ou extensão das estruturas existentes. Plantas e produtos com documento JSON exigem compatibilidade e validação mesmo sem nova coluna. Definir isso após inspecionar o schema real; não gerar SQL por adivinhação.

## Critérios para considerar a transferência completa

1. Identidade do build implantado e migrações aplicadas comprovadas na VPS.

2. Código integrado sem dependência dos caminhos deste Windows, sem usuário admin fixo e sem respostas simuladas em produção.

3. Projeto correto e versões corretas de arquivos associados aos IDs do destino.

4. Conhecimentos/revisões, logos, produtos e plantas disponíveis em outro navegador autorizado.

5. Sítios e empreendimentos com atributos preservados e tipologias não confirmadas mantidas como pendentes.

6. Atlas e mapas exportados em A3 paisagem com escala física conferida e dados reais; modelos bloqueados quando faltarem insumos.

7. Backup e restauração demonstrados, com seleção de ensaios e acervo real separados.

8. Revisão humana e autorização de publicação, sem apagar o histórico da prévia.

## Fontes e limites desta entrega

Comparação atual em 07/12/2026, conta autenticada disponível. Não equivale a testar todas as permissões, todos os projetos, todos os estados ou todos os caminhos de erro.

Projeto publicado 1 é Lote 02 Leilão 01/2027; projeto 11 da prévia é Lote 12 Angicos–Jaguaruana II–Pecém IV. Diferenças de arquivos, geometrias e contagens são dados de projetos distintos, não prova de perda em migração.

Não foram criados/excluídos projetos, camadas, produtos, conexões, convites ou geometrias no publicado. Navegação, consulta, chat explicativo e download podem gerar logs normais de acesso.

Salvar/reabrir/cópias, importações, execução GIS, COG, backups, restauração, agendamento e envio de convites não foram executados no publicado nesta auditoria; receberam testes de aceitação para homologação.

As duas exportações A3 e uma amostra de grade foram verificadas; isto não certifica ABNT integral, escalas de todas as folhas, acurácia da imagem ou datum dos arquivos de origem.

Capturas estreitas registram a janela disponível. Não atribuir diferenças visuais exclusivamente ao CSS sem controlar largura e estado; a captura completa de Plantas veio de outra aba, com largura diferente.

A versão da aplicação em execução, migrações aplicadas, banco, volumes, variáveis e worker exigem acesso autorizado à VPS ou evidência do desenvolvedor. Nenhuma migração foi executada.

Capturas, PDFs de projeto, conteúdo de camadas e posições geográficas permanecem no pacote local privado. Apenas a especificação textual sem acervo será versionada.

Inventário novo: leitura somente de estado, código e metadados de arquivos locais; três orientações lidas pela interface. Não foram executados cálculos GIS, ingestões, alterações de revisão ou validações remotas adicionais nesta ampliação.

Não há dados de API secreta, credenciais, geometria bruta ou fichas arqueológicas integrais neste relatório. Os arquivos inventariados não foram copiados para o Git público. Conteúdo no Git e implantação continuam etapas distintas.

Rastreabilidade: estado local examinado com SHA-256 a6e7df415fae4e15779024b0d0ebb615bda4871a5255701229ffa0b14bb16ab6. Inventário detalhado e evidências ficam no pacote privado. Um hash identifica o snapshot, não certifica sua correção técnica.
