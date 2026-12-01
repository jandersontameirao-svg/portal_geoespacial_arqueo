# Conferência documental do Lote 12 — Leilão de Transmissão 1/2027

Responsável pela análise e pela alteração da prévia: **Codex**, a pedido de Janderson. Consulta: **30/11/2026**. Produção não alterada.

**Atualização posterior na mesma data:** a SE Angicos e os seccionamentos na SE Angicos foram incorporados à prévia. As pendências de cadastro descritas na análise inicial abaixo são superadas, nesse escopo, pela seção de complementação ao final. Permanecem as ressalvas sobre licenciamento, precisão municipal e áreas de obra não confirmadas.

## Resultado e limite da análise

Os documentos oficiais fornecem uma base substancial para planejar o trabalho: diretrizes, vértices, faixas, relatórios socioambientais R3, estimativas fundiárias R5, fotografias, desenhos R4 e bases geográficas. **Não bastam para declarar o lote completamente cadastrado, licenciado ou com diagnóstico arqueológico concluído.** O KMZ enviado pelo usuário contém apenas as duas diretrizes principais e suas faixas/vértices; não representa sozinho todas as instalações do lote.

Foram inventariados os dois ZIPs oficiais e examinados os relatórios centrais R3/R5, fichas-resumo e sínteses disponíveis, além das seções pertinentes do estudo socioambiental R1. Inventário de arquivo não equivale a leitura integral de todas as fotografias, desenhos, arquivos GIS ou anexos contidos nesses pacotes. A leitura textual de PDF tampouco substitui a conferência cartográfica de todos os desenhos. Não se afirma auditoria integral de cada arquivo nem validação em campo.

## Fontes e procedência

Portal oficial: <https://leilao.aneel.gov.br/editalTransmissao>.

Cadastro público consultado: <https://leilao.aneel.gov.br/api/Edital/ListaEditais?AnoEdital=2027&TipoRamo=1> — registro 309, Leilão 1/2027-ANEEL.

Pacotes vinculados pelo próprio portal:

- [Estudos R1, R3, R4 e R5 — versão inicial de 10/09/2026](https://download.aneel.gov.br/2027/L001/Lote%2012/12-LT500kV-PecemIV-JaguarII-Angicos_e_SE_Angicos_10-09-2026.zip).
- [Banco geográfico R3](https://download.aneel.gov.br/2027/L001/Lote%2012/12-R3_Geo.zip).

Os índices foram lidos por requisições HTTP Range; os documentos selecionados foram extraídos com verificação CRC do ZIP. Inventários, originais extraídos, textos por página e hashes dos PDFs ficam na pasta privada `outputs/lote12-atualizacao`, fora deste commit. Os ZIPs integrais não foram baixados. Não foram enviados dados de sítios, geometrias ou cadastros fundiários ao repositório público.

**Observação:** na consulta, o registro do portal retornou `ListaEditalDocumento: []` e `DataEdital: null`. Isso comprova apenas a ausência desses documentos nesse registro consultado; não prova inexistência em outros canais. A composição deve ser reconferida no edital e anexos finais quando publicados.

## Composição do lote e diferença em relação à prévia

O cadastro oficial identifica o Lote 12 nos estados CE e RN e condiciona sua licitação à existência de proposta válida para o Lote 9.

| Instalação | Evidência e conferência | Situação na atualização por KMZ |
|---|---|---|
| LT 500 kV Angicos–Jaguaruana II C1, CS | R3: 161,43 km, 32 vértices, faixa de servidão de 48 m; tabela 34, p.107 | Diretriz incorporada |
| LT 500 kV Jaguaruana II–Pecém IV C1, CS | R3: 205,96 km, 33 vértices, faixa de servidão de 48 m; tabela 37, p.113 | Diretriz incorporada; atributo do KMZ informa 205,91 km |
| SE 500 kV Angicos | Consta na composição oficial; o banco R3 tem arquivos `SE_500kV_Angicos` e `se_angicos_ponto` | Não está identificada como camada própria no KMZ do usuário |
| Seccionamento João Câmara III–Açu III C2 na SE Angicos | Divulgação inicial: 2 × 1,83 km; R3 dos seccionamentos: 1,83 e 2,17 km, faixa de 65 m | Falta incorporar e conciliar a divergência documental |
| Seccionamento Açu III–Monte Verde C1 na SE Angicos | Divulgação: 2 × 7,70 km; R3: diretriz de 7,70 km com faixa de 70 m | Falta incorporar; preservar distinção entre extensão de diretriz e de circuitos |

**Recomendação:** não somar comprimentos sem explicitar se são de eixo, ramal ou circuito. A diferença de 50 m entre o atributo do KMZ e o R3 de Jaguaruana–Pecém precisa ser confrontada com os vértices oficiais, CRS e método de cálculo; não foi corrigida artificialmente.

O R3 de Angicos–Monte Verde também abrange a LT Angicos–Monte Verde C3 de 46,03 km e seccionamentos na SE Monte Verde. **A presença no mesmo relatório não os transforma automaticamente em obras do Lote 12.** A seleção deve seguir a composição oficial do lote e o edital final.

## Municípios e áreas de influência

R3 Angicos–Jaguaruana, tabela 34: Afonso Bezerra, Angicos, Ipanguaçu, Açu, Mossoró e Baraúna/RN; Jaguaruana/CE.

R3 Jaguaruana–Pecém, tabela 37: Jaguaruana, Palhano, Beberibe, Cascavel, Chorozinho, Pacajus, Acarape, Guaiúba, Palmácia, Maranguape e Caucaia/CE.

São 17 municípios distintos nas listas das duas LTs. A prévia também encontrou 17 municípios por interseção do eixo com a malha IBGE 2024 simplificada. Isso é uma concordância de quantidade; a malha simplificada deve ser substituída pela precisão adequada antes de análise conclusiva de divisa.

**Decisão já autorizada pelo usuário:** manter ADA de 30 m para cada lado, AID de 250 m para cada lado e AII composta pelos municípios interceptados pelo eixo. Esses são parâmetros da prévia; não foram apresentados como delimitação aprovada pelo licenciador.

**Diferença essencial:** a ADA adotada tem 60 m de largura total; a faixa de servidão indicada pelo R3 para as duas LTs tem 48 m totais. Devem existir como conceitos/camadas separados. A faixa de servidão não substitui automaticamente ADA, faixa de obras ou área de instalação de subestação.

## Arqueologia: achados mais relevantes

### Angicos–Jaguaruana II

R3, seção 3.5.3, pp.92–93: o estudo contabiliza **76 sítios no corredor de estudo** e **cinco a menos de 1 km da diretriz**. O texto informa desvio das poligonais conhecidas e considera raio de 250 m em torno de sítios sem poligonal disponível.

O mesmo trecho ressalva **Pacatanha**, cuja poligonal, segundo o relatório, cobre a área prevista para expansão da SE Jaguaruana II. Isso precisa ser tratado separadamente da interseção com o eixo da LT. A conclusão geral de desvio de sítios não deve apagar essa ressalva específica.

### Jaguaruana II–Pecém IV

R3, seção 3.5.3, pp.96–97: **44 sítios no corredor de estudo**, **oito a menos de 1 km da diretriz** e a mesma ressalva relativa a Pacatanha e à expansão da SE Jaguaruana II. A planilha-síntese, p.2, distingue explicitamente a expansão da SE da passagem do eixo.

**Não somar 76 e 44 como 120 sítios únicos:** os corredores podem compartilhar ocorrências. Deduplicar por identificador oficial e preservar polígonos e pontos de representação distintos.

**Não confundir com os 57 empreendimentos IPHAN anteriormente listados na prévia.** Empreendimentos/processos de licenciamento são outra classe de dado. Além disso, aquela lista foi calculada para a AII do trecho antigo e não representa o lote ampliado.

O R1 socioambiental, pp.51–52, cita 57 sítios e 37 cavernas para seu corredor amplo Angicos–Jaguaruana. O R3 mais detalhado usa outra base/recorte e contabiliza 76 sítios. As duas contagens devem manter fonte, versão e recorte; nenhuma é contagem automática de ADA/AID.

**Recomendação de análise:** cruzar separadamente eixo, ADA adotada, AID adotada, AII, faixa de servidão, expansão da SE Jaguaruana II, SE Angicos e seccionamentos. Usar polígonos oficiais onde houver; pontos sem limites não representam extensão integral do sítio. Confirmar ficha, código, tipologia, processo e situação atual de cada ocorrência relevante no IPHAN.

## Outros componentes socioambientais

| Componente | Angicos–Jaguaruana | Jaguaruana–Pecém | Consequência para o planejamento |
|---|---|---|---|
| Assentamentos | R3/ficha: nove interceptados | R3/ficha: sete interceptados | Confirmar polígonos e tratativas; não deduplicados entre trechos |
| Mineração | R3: 46 processos, cinco concessões de lavra | R3: 51 processos, sem concessões de lavra | Atualizar ANM e separar situação processual de lavra física |
| Cavidades | Ficha: zero cadastradas até 1 km; R3 destaca potencial espeleológico muito alto e médio | Ficha: zero cadastradas até 1 km; síntese registra desvio da Caverna da Cruz | Ausência de registro próximo não comprova ausência de cavidade em campo |
| Vegetação | Formação savânica predominante; Caatinga | Formação savânica predominante; Caatinga | Refino de torres/acessos e supressão em etapas posteriores |
| Hidrografia | Atenção à travessia Piranhas–Açu e sazonalidade | Travessias e açudes | Validar APP, acessos e pontos de implantação |
| Proteção ambiental | R3 informa ausência de travessia direta de UC | Travessia do Corredor Ecológico do Rio Pacoti | Separar corredor ecológico, UC e zonas; a síntese recomenda refinamento e licenciamento |
| Comunidades tradicionais | Consultas e ausência de poligonais devem ser rastreadas | Síntese: consultas parcialmente atendidas; resposta INCRA/CE pendente no fechamento do R3 | Não interpretar ausência de polígono como ausência de território |
| Benfeitorias | Ficha: zero edificações afetadas | Ficha: nove benfeitorias e estimativa de seis relocações | Conferir vistoria e projeto executivo |

A síntese Jaguaruana–Pecém registra Boqueirão da Arara a aproximadamente 3.034,16 m da diretriz e recomenda preservar o afastamento. É dado do estudo, não distância recalculada nesta análise. Margens pequenas precisam ser novamente medidas com a geometria correta. Os documentos citam critérios normativos de épocas distintas; sua aplicação atual não foi objeto de parecer jurídico.

A síntese Angicos–Jaguaruana, p.1, acrescenta informação relevante em relação ao R1: a localização de Picadas teria sido confirmada em campo e pelo INCRA/RN, e a de Itu informada pelo órgão. Registra também resposta do IDEMA de que a APA das Carnaúbas **não foi oficialmente instituída**, havendo avaliação de nova delimitação. Portanto, a referência do R1 a essa APA não deve virar automaticamente uma camada rotulada como UC vigente. Trata-se de relato documental a reconfirmar com o órgão, sem certificação independente de situação atual nesta análise.

## Fundiário e maturidade dos dados

R5 Angicos–Jaguaruana: estimativa de 305 imóveis potencialmente interferidos, a partir de CAR/SIGEF e extrapolação; total geral estimativo de R$ 2.928.748,18, tabela de resumo, p.56.

R5 Jaguaruana–Pecém: estimativa de 514 imóveis pelo mesmo tipo de abordagem; total geral estimativo de R$ 13.422.730,04, resumo, p.63. Atenção ao maior valor fundiário e à dinâmica de ocupação industrial do CIPP/Caucaia.

São valores fundiários de referência do R5, **não CAPEX total, orçamento de arqueologia ou cadastro individualizado de todos os imóveis**. O próprio relatório recomenda levantamentos individualizados posteriores. Há diferença interna de centavos entre resumo de servidão e trecho descritivo no R5 Jaguaruana–Pecém; manter o valor do quadro geral sem reconstruir orçamento a partir de transcrição textual.

O R5 dos seccionamentos possui escopo agrupado com Angicos–Monte Verde; não atribuir seu total integral ao Lote 12 sem separar as instalações.

## O que já existe e o que ainda falta

| Necessidade | Evidência disponível | Pendência |
|---|---|---|
| Diretrizes das duas LTs | KMZ do usuário, R3 e banco geográfico | Confrontar vértices e diferença de extensão |
| SE Angicos e seccionamentos | Inventário do banco e anexos oficiais | Extrair/conferir e cadastrar como instalações próprias |
| Expansão SE Jaguaruana II | Banco geográfico e desenhos; ressalva Pacatanha | Conferir polígono de intervenção efetivo e responsabilidade/licenciamento |
| Sítios e outros temas | Shapefiles temáticos e diagnóstico R3 | Atualizar bases; deduplicar; validar fichas e geometrias |
| Licenças e manifestação IPHAN | R3 é estudo preliminar | Não foi confirmada neste levantamento uma licença ou manifestação conclusiva específica do lote |
| Áreas finais de obra | Diretrizes e faixas referenciais | Torres, praças, canteiros, acessos novos/melhorados, áreas de empréstimo/bota-fora e ocupações temporárias |
| Escopo contratual definitivo | Cadastro e estudos de planejamento | Edital/anexos finais, obrigações e responsabilidades consolidadas |
| Diagnóstico arqueológico conclusivo | Subsídios secundários | Processos/fichas atualizados, requisitos do IPHAN e estudos de campo cabíveis |

## Atualização da prévia e como reproduzir

O script `preview/atualizar-lote12.mts` opera offline, **com servidor parado**, sobre cópia local do estado. Lê o KMZ informado na linha de comando; valida duas linhas e coordenadas; calcula buffers com Turf; seleciona municípios por interseção; preserva backup e hash; grava o estado por substituição atômica. Os resultados antigos são mantidos como históricos e desligados. Não há alteração de banco de produção.

No ambiente raiz da prévia, com os módulos espelhados e dependências já existentes: `node previa-geoportal/node_modules/tsx/dist/cli.mjs atualizar-lote12.mts "caminho/do/Lote 12.kmz"`.

O renderizador de atlas passa a planejar cada diretriz separadamente e só então numerar as folhas; não desenha um segmento fictício para unir os eixos. Conferência do endpoint local: A3 paisagem, 1:4.500, sobreposição de 10%, grade de 1.000 m — 348 folhas de detalhe planejadas e nenhum aviso retornado. Isso é validação de planejamento, não inspeção de 348 páginas de PDF.

**Próxima validação recomendada:** confrontar a geometria oficial completa antes de novos cruzamentos, atualizar as análises IPHAN e conferir produtos antigos no Estúdio. Mapas, tabelas e atlas históricos não foram automaticamente certificados para o lote ampliado.

## Complementação executada — 30/11/2026

Codex incorporou o polígono `SE_500kV_Angicos.shp`, os dois KMZ de seccionamentos **na SE Angicos** e os dois shapefiles `Diretriz_final` das LTs. O KMZ de seccionamentos na SE Monte Verde foi identificado e excluído desta importação por não integrar a composição do Lote 12 consultada. Originais e estado anterior preservados na pasta privada.

### Divergências conferidas

- Foram comparados **todos os 65 vértices** das LTs com as tabelas dos R3, inclusive pórticos: diferença máxima de 0,780 m, compatível com o arredondamento das coordenadas publicadas.
- Angicos–Jaguaruana: os vértices V31/V32 do KMZ do usuário diferiam aproximadamente 19,1 m dos oficiais.
- Jaguaruana–Pecém: foram identificadas alterações nos vértices V3, V4 e V8. O deslocamento do V3 entre arquivos chega a 2.958 m, principalmente ao longo do segmento. O maior desvio bidirecional dos vértices aos segmentos das duas geometrias é de 571,4 m; são métricas diferentes, não uma translação uniforme do eixo.
- Foram adotados os shapefiles oficiais, corroborados pelas coordenadas do R3. Não se alterou artificialmente a geometria para obter um comprimento informado.
- A extensão elipsoidal sobre GRS80, calculada pelo método inverso de Vincenty, é **161.425,731 m** e **205.964,906 m**. Arredondadas para centésimos de km, concordam com **161,43 km e 205,96 km**. As extensões planas UTM 24S são 161.445,788 m e 205.899,143 m; não devem ser confundidas com distâncias elipsoidais. Foram conferidas referências independentes de 1° no equador e no meridiano para o cálculo de distância.
- Os ramais oficiais de João Câmara III–Açu III na SE Angicos medem, em grade UTM, **1.828,382 m e 2.171,133 m**, confirmando o par **1,83/2,17 km** do R3 e contrariando a igualdade sugerida na divulgação inicial.
- Açu III–Monte Verde apresenta **uma diretriz cartográfica comum de 7.699,721 m**. Não se inventou um segundo eixo para representar dois circuitos. A contagem elétrica de circuitos permanece distinta da geometria disponível.

### Camadas e regras aplicadas

- `Eixo.geojson`: duas LTs oficiais + três diretrizes de seccionamento. Assim o atlas por corredor inclui os seccionamentos.
- `SE Angicos · ANEEL.geojson`: polígono oficial, aproximadamente **50,568 ha** pelo cálculo geográfico de área utilizado na prévia.
- `Seccionamentos · ANEEL.geojson`: cópia temática independente, desligada por padrão para evitar desenho duplicado sobre `Eixo`.
- `Faixas de servidão dos seccionamentos · ANEEL.geojson`: três polígonos originais, desligados por padrão, separados da ADA.
- **ADA:** união dos buffers de 30 m para cada lado de todas as diretrizes com o polígono real da SE Angicos, sem acrescentar automaticamente 30 m ao terreno da SE. Área aproximada: **23,283 km²**.
- **AID:** união dos buffers de 250 m em torno das diretrizes e do polígono da SE. Área aproximada: **190,617 km²**.
- **AII:** municípios IBGE interceptados pelas diretrizes ou pelo polígono da SE; permanecem **17**, com nomes e códigos oficiais. A malha ainda é a versão simplificada IBGE 2024 da prévia.

A expansão da SE Jaguaruana II não foi automaticamente assumida como área de intervenção: permanece necessária a confirmação de escopo e do polígono efetivamente destinado à obra, inclusive pela ressalva de Pacatanha. O projeto agora contém as instalações solicitadas, sem representar confirmação de todas as áreas auxiliares de execução.

### Reprodução e verificação

`completar-lote12-aneel.mts` faz conferência sem modificar o estado por padrão. Com `--apply`, exige que a porta local 46178 esteja livre, guarda backup, aplica uma assinatura SHA-256 dos componentes de origem e grava o estado atomicamente. A trava evita que o servidor ativo volte a salvar sua cópia antiga em memória. Uma segunda aplicação da mesma assinatura é recusada.

No diretório raiz da prévia, com os arquivos extraídos nos caminhos registrados no relatório privado:

```powershell
node previa-geoportal/node_modules/tsx/dist/cli.mjs completar-lote12-aneel.mts
# Parar apenas o servidor da prévia antes da aplicação:
node previa-geoportal/node_modules/tsx/dist/cli.mjs completar-lote12-aneel.mts --apply
# Reiniciar o servidor e conferir a persistência:
node validar-complementacao-lote12.cjs
```

Validações concluídas: cinco diretrizes, 74 vértices dentro de ADA e AID, polígono da SE integralmente coberto pela ADA, ADA contida na AID, 17 municípios com nome/código e sete resultados históricos preservados e desligados. A prévia reaberta mostrou as cinco feições no eixo e as três novas camadas; a visibilidade pessoal de ADA/AID/AII/Eixo/SE foi ligada pela interface.

O planejamento do atlas atualizado em A3 paisagem, 1:4.500, sobreposição de 10% e grade de 1.000 m retornou **360 folhas de detalhe**, sem avisos. Não se afirma inspeção de um PDF de 360 páginas nesta etapa. Os resultados IPHAN antigos continuam históricos; não foram recalculados nem certificados para as novas geometrias.

Commit contém apenas scripts e documentação; nenhum dado GIS, cadastro fundiário, arquivo original ou estado da prévia foi publicado. Sem merge e sem alteração da VPS.

## Expansão da SE Jaguaruana II — conferência de 01/12/2026

**Conclusão:** os estudos oficiais disponibilizados no diretório do Lote 12 confirmam a vinculação técnica da expansão às duas LTs do lote. A expansão foi incorporada à prévia. Isso supera a pendência de confirmação técnica registrada nas seções anteriores; não certifica atribuição contratual definitiva ou licença ambiental.

### Evidência e limite da confirmação

No ZIP de estudos oficial já referenciado, arquivo `R4/SE JaguaruanaII/55-JCD-0001 - Relatório R4 - 0B.doc`, a introdução vincula a ampliação à instalação de duas entradas de linha de 500 kV para **Pecém IV e Angicos**. A seção **2.1, Características gerais**, descreve expressamente essas duas entradas na presente ampliação, além de conexões/reatores. A seção **2.2** prevê terraplenagem, drenagem, instalações civis e integração ao pátio existente. A seção 2.2.2 informa que a intervenção ficará no terreno da DUNAS, sem aquisição adicional. Não comprar terreno novo não significa ausência de intervenção no solo.

As duas LTs correspondem à composição publicada do Lote 12 e o R4 está no respectivo pacote oficial. **Essa associação documental sustenta a inclusão técnica para análise na prévia.** O R4, entretanto, mantém cabeçalho provisório `ANEEL LEILÃO XX/XXXX – LOTE XX`; o cadastro público consultado novamente em 01/12/2026 segue com `DataEdital: null` e `ListaEditalDocumento: []`. Não se concluiu que o edital final ou contrato já atribuiu definitivamente cada equipamento à futura concessionária. O nome do arquivo usa `JCD`, enquanto o código interno do documento aparece como `55-JGD-0001`; ambos foram preservados na identificação da fonte.

Os R3 Angicos–Jaguaruana, seção 3.5.3, pp.92–93, e Jaguaruana–Pecém, seção 3.5.3, pp.96–97, identificam a expansão e registram a interferência com a poligonal de Pacatanha. Este achado não foi transformado em nova autorização do IPHAN nem em contagem atualizada de sítios.

### Geometria escolhida e divergências

O banco oficial `12-R3_Geo.zip` apresenta `Expansao_SE_JaguaruanaII` nas pastas das duas LTs. As duas versões foram preservadas, com seus componentes `.shp/.shx/.dbf/.prj` e hashes. Suas áreas geográficas calculadas são aproximadamente **35.364,454 m²** e **35.486,794 m²**; a diferença simétrica em coordenadas UTM de origem é de aproximadamente **121,773 m²**.

**Decisão de análise na prévia:** usar a **união conservadora das duas versões** para não excluir área contemplada por uma delas. A camada identifica explicitamente esse método; não é apresentada como uma terceira poligonal oficial ou como levantamento novo. A união tem aproximadamente **3,549 ha**. As versões originais ficam em camada própria, desligada por padrão.

O R4 apresenta estimativa de aproximadamente **30.000 m²**. A diferença em relação às áreas cartográficas, de cerca de 35.500 m², permanece registrada para refinamento de engenharia; não houve redução artificial da geometria para coincidir com a estimativa textual. A área efetiva de execução deverá ser conferida com o arranjo executivo e com a intervenção arqueológica cabível.

### Alterações aplicadas

- Nova camada ligada: `Expansão SE Jaguaruana II · ANEEL.geojson`, identificada como união de versões.
- Nova camada de referência desligada: `Expansão Jaguaruana II · versões originais ANEEL.geojson`, com duas feições e procedência separada.
- ADA: mantém 30 m para cada lado das cinco diretrizes e o polígono da SE Angicos; acrescenta a área da expansão, sem buffer adicional. Passa de **23,283191 km²** para **23,315806 km²**. O incremento não é a área bruta da expansão, pois parte já estava dentro da ADA anterior.
- AID: recalculada como união dos buffers de 250 m dos eixos e dos polígonos das duas subestações. Passa de **190,617100 km²** para **190,695018 km²**.
- AII: recalculada por interseção dos eixos/áreas de intervenção com os municípios IBGE. Permanece com **17 municípios**; Jaguaruana/CE, código **2307007**, já pertencia ao conjunto. Fonte do código: [IBGE Cidades e Estados](https://www.ibge.gov.br/cidades-e-estados/ce/jaguaruana.html). A malha da prévia continua simplificada, com a ressalva de precisão registrada anteriormente.

### Reprodução e validação

`incluir-expansao-jaguaruana.mts` verifica os documentos/fontes esperados, preserva os dois polígonos, recusa diferença entre versões superior a 1.000 m² sem nova conferência, calcula a união e as áreas, e registra relatório com hashes. Esse limite é uma trava de revisão, não tolerância cartográfica oficial. Por padrão, gera apenas a conferência; `--apply` exige servidor parado, cria backup do estado inteiro e grava a atualização atomicamente. A mesma assinatura não pode ser aplicada duas vezes.

```powershell
# No diretório raiz da prévia, com as fontes oficiais já extraídas:
node previa-geoportal/node_modules/tsx/dist/cli.mjs incluir-expansao-jaguaruana.mts
# Parar apenas o servidor local antes de aplicar:
node previa-geoportal/node_modules/tsx/dist/cli.mjs incluir-expansao-jaguaruana.mts --apply
# Reiniciar a prévia e validar o estado persistido:
node validar-expansao-jaguaruana.cjs
```

Validação: as duas versões estão contidas na união; a expansão está integralmente na ADA; a ADA está integralmente na AID; os cinco eixos foram preservados; os 17 municípios e o identificador IBGE de Jaguaruana conferem; a assinatura da migração foi persistida. O projeto foi reaberto pela interface, as duas novas camadas apareceram e a visibilidade pessoal da expansão foi ligada. Não foram recalculados nesta etapa os cruzamentos IPHAN históricos nem os produtos PDF.

Originais, extração textual do DOC, inventário atualizado, relatório numérico e backup ficam em `outputs/lote12-atualizacao`, sem versionamento público. O DOC foi aberto somente para leitura, com macros desativadas, e não foi salvo pelo Word. Não foi alterada a produção, não houve merge e não foram instaladas dependências.
