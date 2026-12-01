# Comparação do Geoportal publicado com a prévia

Auditoria por **Codex**, solicitada por Janderson, em **01/12/2026**. Site: <https://geoportal.sigpa.com.br/>. Referência local: prévia na porta 46178, projeto Lote 12. Nenhuma implantação, alteração de projeto, criação de análise, upload ou gravação de produto foi realizada em produção.

## Resultado

O publicado já possui Estúdio Cartográfico, Estúdio de Plantas, Atena, áreas de influência, malhas, conexões e atlas. **Não é correto tratar esses módulos como inexistentes ou substituir o sistema inteiro pela prévia.** As principais lacunas observadas são o processamento COG indisponível, a falta do fluxo de atlas por corredor a 1:4.500 nas telas examinadas, parâmetros de influência diferentes dos aprovados para o Lote 12, fontes cadastradas sem camada técnica selecionada e diferenças na organização do Estúdio.

Também há uma diferença de dados: o Lote 12 atualizado não apareceu nos projetos acessíveis na sessão publicada; a sessão mostrou dois projetos. Isso não prova inexistência em todo o banco ou em outras permissões. A migração do projeto, suas geometrias e produtos é trabalho separado da instalação de funcionalidades.

## Método e limites

Navegação real pelo navegador autenticado, inspeção de DOM e capturas atuais. Comparação com a interface atual da prévia e leitura pontual do adaptador local. As capturas, textos de evidência e PDF baixado foram mantidos em pasta privada `outputs/auditoria-publicado-2026-12-01`. Os arquivos privados e imagens de projetos não integram este commit público.

Não foram usados resultados históricos como prova do estado atual. A auditoria não certifica segurança, permissões de outros usuários, disponibilidade contínua das fontes, conformidade integral ABNT, instalação da VPS, persistência de novas gravações ou execução autônoma da IA. Não foram enviados novos pedidos ao chat de produção. Abrir páginas, selecionar um projeto para consulta e exportar o mapa existente não equivale a testar todos os serviços de criação.

Alguns controles aparecem inicialmente desabilitados enquanto carregam e tornam-se disponíveis em seguida. Esses estados transitórios **não foram classificados como falha**. O catálogo INDE carregou instituições; não foi considerado vazio a partir de seu estado inicial de carregamento.

As superfícies do navegador apresentaram larguras diferentes durante parte da captura. Portanto, diferenças de posição/tamanho de pixels não fundamentam conclusões de regressão visual. Os achados abaixo se apoiam em controles, mensagens, resultados e conteúdo efetivamente observados. As tentativas de padronização temporária de viewport foram revertidas.

## Percurso realizado

| Passo | Superfície | Estado observado |
|---|---|---|
| 1 | Projeto publicado e lista de projetos | Acessíveis; duas entradas na sessão; organização em sete abas |
| 2 | Estúdio publicado e Estúdio da prévia | Ambos abrem; interfaces e biblioteca de modelos diferentes |
| 3 | Papel, marcas e exportação do Estúdio publicado | Seletores presentes; PDF A3 efetivamente baixado |
| 4 | Mapa e Análise | Vetor do projeto renderizado; desenho, simbologia e buffer presentes; COG explicitamente indisponível |
| 5 | Plantas | Desenho 2D, versão/cópia, JSON/SVG e implantação UTM presentes; gravação não executada |
| 6 | Gestão e Conexões e catálogo no mapa | Cadastro e catálogo existem; quatro conexões pedem índice; quadros paralelos continuam na página |
| 7 | Atena do chat, página Atena e Assistente | Três superfícies observadas; modelos e revisão existem; execução por IA não testada |
| 8 | Busca do mapa inicial | Busca abriu; consulta por Jaguaruana retornou nenhum resultado nessa sessão |
| 9 | Atlas Automático | Página acessível; grade retangular e mapa índice anunciados; escala 1:4.500 ausente da lista examinada |
| 10 | Malha de Campo | Ferramenta acessível em página própria; entrada inicial exige importação de geometria |

## O que já existe e deve ser aproveitado

- Navegação para projetos, mapa 2D, controles de zoom, botão Limpar mapa e escala aproximada na tela.
- Árvore de grupos/camadas, visibilidade pessoal, seleção independente para análise e edição de simbologia.
- Estúdio com título, A4–A0, orientação, fundo, seleção de camadas, arraste/redimensionamento dos elementos, botões de salvar/duplicar e exportar.
- Campos distintos para marca da empresa e do cliente, com upload PNG. Upload e persistência das marcas não foram testados nesta auditoria.
- Atlas por linhas/colunas no Estúdio e outra página de Atlas Automático com descrição de mapa índice.
- Plantas com linhas, retângulos, círculos, textos, cotas, blocos, implantação UTM, versões e exportação JSON/SVG. Não é módulo ausente.
- Página Atena com buffer/interseção, ciclo de ADA/AID/AII e modelos. Alguns modelos são declaradamente bloqueados.
- Conexões IPHAN, FUNAI, INCRA, ANEEL, CECAV e patrimônio estadual cadastradas. Cadastro não comprova funcionamento de cada endpoint.
- Malha de Campo com entrada declarada KML/KMZ/GPX/GeoJSON/SHP.zip. A geração e os downloads não foram executados.

## Impressão efetivamente verificada

No Estúdio de um projeto publicado com vetor existente, foi escolhido **A3, paisagem**, sem salvar o produto, e acionado Exportar PDF. Resultado: um PDF de **uma página, 420 × 297 mm**. O texto contém referência SIRGAS2000/UTM 24S e escala principal **1:400.000**.

A posição dos rótulos de grade UTM foi extraída do PDF: coordenadas de 750.000 a 850.000 m com intervalos de 25.000 m; os intervalos horizontais medem aproximadamente **62,5 mm** no arquivo. Portanto, a escala da grade é coerente com **1:400.000**. Essa é validação numérica da grade nessa exportação, não certificação de todas as feições, insets, templates ou impressão física. A impressão deve permanecer em 100%, sem ajustar ao papel.

O erro antigo `oklch` **não foi reproduzido nesse caminho de exportação do Estúdio**. Não há evidência para tratá-lo como bloqueio geral atual. O botão Imprimir mapa do workspace e outros geradores não foram exportados nesta rodada.

## Correções e integrações prioritárias

As prioridades abaixo são recomendações de execução, não autorização de implantação. **Observado** significa evidência atual; **inferência** identifica a interpretação; **a validar** não é defeito comprovado.

### A01 — P1 — Disponibilizar processamento raster/COG

**Observado:** Mapa e Análise informa que o processamento raster/COG não está disponível no servidor e oferece guardar apenas o GeoTIFF original. Evidência privada: `16-publicado-COG.jpg` e `.txt`.

**Recomendação:** conferir configuração/capacidade do adaptador e worker de raster, armazenamento e rota de tiles no ambiente publicado. A causa exata não foi investigada na VPS. Não remover o aviso nem anunciar COG antes de o processamento funcionar.

**Aceitação:** em homologação, importar GeoTIFF sintético conhecido; verificar georreferência, COG válido, pirâmides/tiles e acesso por projeto; recarregar a sessão, visualizar a camada e exportar recorte. Implantar somente após esses testes. Registrar falha clara em arquivo inválido.

### A02 — P1 — Integrar atlas por corredor da ADA e escala personalizada

**Observado:** o Estúdio publicado oferece atlas por colunas/linhas. Na página Atlas Automático, a lista examinada contém 1:1.000, 1:2.500, 1:5.000, 1:10.000, 1:25.000 e 1:50.000. Não aparece 1:4.500 nem escolha de corredor da ADA nesse fluxo. A descrição anuncia índice para o atlas por grade; não confundir isso com ausência de qualquer índice. Evidência: `13-publicado-atlas-escalas.jpg/.txt`.

**Recomendação:** integrar ao Estúdio o planejamento por eixo/ADA, aceitando denominador numérico válido e 1:4.500 como perfil inicial de empreendimento linear. Reutilizar serviços existentes quando adequados; manter o atlas retangular.

**Aceitação:** abrir projeto com duas LTs, seccionamentos e ADA; gerar A3 paisagem a 1:4.500, com sobreposição configurável, índice e folhas sequenciais; conferir cobertura da ADA sem conectores fictícios entre eixos; salvar, reabrir e medir grade no PDF. Conferir áreas de subestação separadamente, pois corredor por eixo não garante cobrir toda área de pátio.

### A03 — P1 — Preservar o perfil de áreas de influência do Lote 12

**Observado:** a página Atena publicada inicia ADA com **35 m por lado** e AID de **250 m a partir da ADA**. Há seletor que permite escolher eixo/polígono original. Na prévia do Lote 12, o parâmetro autorizado é ADA linear de **30 m por lado**, acrescida das áreas de SE, e AID de **250 m dos eixos e áreas de intervenção**. São definições diferentes, não apenas nomes diferentes. Evidência: `10-publicado-atena-modelos.txt`.

**Recomendação:** salvar parâmetros e origem do buffer como perfil versionado do projeto. Não chamar todo padrão global de incorreto; ele precisa refletir a decisão específica do projeto. Mostrar claramente de qual geometria cada distância parte.

**Aceitação:** executar o mesmo conjunto de geometria/CRS e parâmetros em homologação e na referência; comparar áreas e diferenças espaciais com tolerância declarada; confirmar união dos pátios na ADA e buffer das áreas de obra na AID; AII por municípios completos IBGE com nomes/códigos e edição explícita. A diferença entre malha simplificada da prévia e malha de produção deve ser identificada, não ocultada por exigência de igualdade exata.

### A04 — P1 — Planejar a migração dos dados do Lote 12

**Observado:** o Lote 12 não aparece na lista de projetos acessíveis da sessão publicada. Na prévia existe o projeto atualizado com duas LTs, três diretrizes de seccionamento, SE Angicos, expansão Jaguaruana II e áreas de influência. Isso é diferença de conjunto de dados; não comprova defeito da lista ou ausência em outros acessos.

**Recomendação:** inventário de origem/destino, autorização de projeto/empresa, backup, mapeamento de IDs e importação com procedência, preservando versões. Não copiar o JSON inteiro da prévia sobre o banco publicado.

**Aceitação:** conferir os eixos e polígonos oficiais, parâmetros, fonte/CRS/hash e 17 municípios da referência; reabrir com usuário autorizado; verificar dados históricos separados, produtos e downloads; impedir visibilidade a usuário sem permissão.

### A05 — P1 — Completar as conexões cadastradas sem camada técnica

**Observado:** RS/IPHAE, MapBiomas e duas conexões ANA exibem a instrução para informar o índice da camada para ligar a fonte. Evidência: `09-publicado-conexoes.txt`.

**Recomendação:** consultar o serviço oficial atual e selecionar camada técnica compatível, CRS, cobertura/edição e licença. Não presumir equivalência de serviço ArcGIS REST em cache de tiles com MapServer dinâmico. A presença do endereço não significa uma camada operacional.

**Aceitação:** descobrir subcamadas, abrir grupo, ligar/desligar subcamada selecionada, carregar imagem no recorte de teste, confirmar transparência/legenda e mensagem de indisponibilidade; repetir após recarga. Não substituir automaticamente fonte oficial indisponível por dado simulado.

### A06 — P2 — Unificar Gestão e Conexões

**Observado:** além de Conexões cadastradas, ainda há Bases oficiais, blocos separados IPHAN/FUNAI/INCRA, consulta tabular SIGA, FUNAI/CMR e cartões de downloads antigos. O cadastro pode aparecer ligado enquanto outro bloco apresenta origem bloqueada. Há mensagens diferentes para serviços diferentes, e elas não devem ser tratadas como falha de toda a instituição. Evidência: `09-publicado-conexoes.jpg/.txt`.

**Recomendação:** uma lista/árvore de conexões com status por endpoint e subcamada; mover descrições avançadas e verificações para detalhes. Retirar os quadros redundantes solicitados pelo usuário, sem remover funções válidas de diagnóstico. Resolver TLS/DNS/HTTP com fonte e configuração verificadas, sem enfraquecer validação de certificados.

**Aceitação:** uma fonte cadastrada aparece uma vez, com identificação de endpoint e estado operacional específico; qualquer erro aponta para o serviço correto; usuário liga/desliga subcamadas sem atravessar cadastros paralelos.

### A07 — P2 — Levar a biblioteca de modelos para dentro do Estúdio

**Observado:** a prévia exibe modelos agrupados em Empreendimento, Meio físico, Arqueologia e Atlas, com requisitos de camadas. O Estúdio publicado observado oferece biblioteca de pranchas e edição básica; os modelos especializados aparecem na página Atena, com relevo/curvas, preditivo e coerência bloqueados. Evidências: `03-previa-estudio.jpg`, `previa-modelos.txt`, `10-publicado-atena-modelos.txt`.

**Recomendação:** catálogo comum ao Estúdio e à Atena, com requisitos/status, sem apresentar modelo bloqueado como concluído. Reutilizar produtos existentes e permitir biblioteca de empresa/cliente. Não basta renomear a aba.

**Aceitação:** escolher modelo, receber indicação de dados faltantes, montar a prancha a partir das camadas e salvar/reabrir sem perder escala, fundo, logos, fontes e simbologia. Não gerar relevo com dado não confirmado.

### A08 — P2 — Completar os controles de produção cartográfica

**Observado:** arraste/redimensionamento já existem no publicado. Não foram encontrados nesse Estúdio controles equivalentes aos modos da prévia para seleção múltipla, distribuição, desfazer/refazer, enquadramento das feições por quadro e zoom da folha. A biblioteca de novas pranchas inicia em A2 paisagem, enquanto a referência aprovada é A3 paisagem. Evidências: `02-publicado-estudio.jpg`, `04-publicado-atlas-logos.jpg`, `03-previa-estudio.jpg`.

**Recomendação:** separar zoom de folha de enquadramento cartográfico; expor escala e histórico de edição; disponibilizar seleção múltipla/alinhamento/distribuição com comandos simples. Aplicar A3 paisagem a novos produtos, preservando formatos de produtos existentes.

**Aceitação:** mover e distribuir três elementos, desfazer/refazer, mudar papel/orientação e enquadrar individualmente mapa principal e situações; salvar cópia e reabrir; conferir legenda dentro da folha e saída PDF correspondente. Nenhuma gravação de produção foi feita para testar isso nesta auditoria.

### A09 — P2 — Verificar a base dos mapas de situação

**Observado:** na captura do Estúdio publicado, o quadro nacional apresenta um ponto sobre fundo claro; na prévia, o mapa de Brasil tem limites reconhecíveis. O quadro regional publicado mostra o traçado com contexto reduzido. Isso é evidência visual dessa prancha, não prova de falha de todos os templates ou da causa de rede. Evidências: `02-publicado-estudio.jpg` e `03-previa-estudio.jpg`.

**Hipóteses:** ausência da geometria/contexto do mapa de situação ou diferença de template. Não foi demonstrada a causa.

**Aceitação:** PDF com Brasil/UFs e região do empreendimento, destaque coerente, escala própria por quadro, fontes e possibilidade de ajuste; testar ausência de rede e mensagens de falha. O ensaio numérico de escala principal não valida automaticamente esses quadros.

### A10 — P2 — Reduzir o percurso entre projeto, ferramentas e Atena

**Observado:** o publicado mantém sete abas no projeto e ferramentas adicionais no menu global; o Estúdio não apresenta o mesmo atalho Trabalhar com a Atena da prévia. Existem chat flutuante, página Atena e Assistente Atena. Malha de Campo abre por importação de arquivo em uma página própria. Evidências: passos 1, 5, 7 e 10.

**Recomendação:** manter o projeto/contexto selecionado ao abrir ferramentas; agrupar gestão em Gerenciar projeto; disponibilizar malha/análises no workspace; usar um contrato de ações da Atena que abra o produto no Estúdio, com confirmação adequada para gravações.

**Aceitação:** um pedido de consulta/plano identifica projeto, dados e parâmetros corretos; ao confirmar em homologação, gerar análise e produto, abrir no Estúdio, salvar cópia e verificar original/cópia. Ter três telas de IA não prova compartilhamento de ferramentas/memória; essa integração permanece **a validar**.

### A11 — P2 — Melhorar busca por município

**Observado:** a busca do mapa inicial aceita projetos, arquivos e coordenadas; Jaguaruana retornou nenhum resultado na sessão, sem mudar o mapa. É uma reprodução específica, não prova da inexistência de todo serviço de geocodificação.

**Recomendação:** integrar busca municipal IBGE com nome/código/UF e separar resultados de projetos, arquivos e coordenadas, evitando ambiguidade de nomes.

**Aceitação:** procurar Jaguaruana/CE e Angicos/RN, localizar limites/centro informado, filtrar homônimos, selecionar projeto/arquivo e testar coordenadas válidas/inválidas. A busca não deve alterar geometria do projeto.

## Pontos que ainda exigem teste de gravação em homologação

1. Ação da Atena em linguagem natural até análise salva, registro no acervo e produto editável. A mensagem de apresentação do chat não comprova cobertura de todas as ferramentas.
2. Fichas IPHAN com nome/código/classificação/síntese e tipologia oficialmente confirmada; deduplicação e persistência do acervo global. Não foi feita consulta de sítio nesta rodada.
3. Exportação de camada em SHP, KML, GPX e GeoJSON, com atributos/CRS corretos. O download A3 não valida esses formatos.
4. Cadastro/recarga de logos da empresa e cliente e persistência no PDF; os campos existem, mas upload não foi realizado.
5. Atlas multipágina, índice e escala de todas as folhas, além de cobertura espacial e ordem. A página Atlas Automático declara índice, mas nenhum atlas novo foi gerado no publicado.
6. Gravação/reabertura/versionamento de plantas e cópias; existem controles e item salvo na sessão, sem ensaio de escrita.
7. Agendamento de atualização CECAV em 30 dias e demais bases: não foi consultado o scheduler/servidor; não declarar automação ausente nem operacional sem evidência.
8. Busca e seleção geométrica de empreendimentos IPHAN na AII, distinguindo empreendimentos de sítios. Não migrar os cruzamentos históricos como atuais.
9. Direitos de acesso, recuperação de backup e instalação na VPS: fora do teste somente de navegação.

## Limitações da própria prévia que afetam a migração

A prévia também requer ajustes: seu cabeçalho cartográfico ainda menciona o trecho Angicos–Jaguaruana, embora o projeto agora seja o Lote 12 ampliado; a biblioteca mistura modelos e produtos salvos; a tela observada mostra duas representações de visibilidade de camada que podem confundir o usuário.

Na leitura atual de `preview/previa-local-fluxos.mts`, há rotas do Estúdio limitadas ao projeto **11**, produtos no estado local e validações específicas para essa demonstração. Isso é **observação de código local**, não evidência do backend de produção. As novas funções precisam ser adaptadas a banco, autenticação, permissões, armazenamento e IDs reais. Publicar o adaptador de prévia como backend não estabelece paridade funcional.

## Ordem recomendada

- [ ] Confirmar conjunto de mudanças e contratos do backend; manter os módulos publicados que já funcionam.
- [ ] Resolver A01 e A05 em homologação com verificações de capacidade e de fontes.
- [ ] Implementar A02/A03 com parâmetros versionados e teste métrico de PDFs.
- [ ] Fazer inventário e migração controlada A04, somente quando autorizada.
- [ ] Integrar biblioteca/editor/contexto A07–A10, preservando produtos existentes.
- [ ] Simplificar conexões A06 e validar busca A11.
- [ ] Executar a jornada completa com dados sintéticos e usuário de teste, incluindo recarga e permissões.
- [ ] Revisar diff, backup e plano de reversão antes de qualquer implantação autorizada.

Este commit contém somente o relatório. Não altera o aplicativo nem comprova que as correções foram implementadas.
