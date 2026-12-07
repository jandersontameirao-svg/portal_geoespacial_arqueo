# Geoportal — comparação atual entre prévia e publicado

**Data:** 07/12/2026 · **Autor:** Codex · **Natureza:** observação, análise e recomendação; sem implantação.

O publicado contém parte importante do trabalho, mas ainda não reproduz o workspace e os fluxos recentes da prévia. Estúdio, Plantas, atlas por corredor, busca por município e descoberta de subcamadas IPHAN já estão presentes. As lacunas mais importantes são o cadastro ampliado, a base revisada de conhecimento, a edição avançada do Estúdio e a planta real com camadas/imagens. A própria prévia tem limitações que impedem tratá-la como uma versão pronta para copiar à VPS.

**Matriz:** 74 verificações. diferença: 34; falha: 4; presente: 19; pendente: 13; limite da prévia: 4.

## Como interpretar

“Diferença” registra comportamento ou apresentação observada; “falha” é problema reproduzido; “presente” evita pedir novamente algo já entregue; “pendente” não tem evidência suficiente; “limite da prévia” precisa de trabalho antes de publicar. Ausente na tela inspecionada não significa inexistente em todo o sistema.

## Percurso da auditoria

1. Acesso autenticado ao projeto publicado e identificação do lote, sem novo login.
2. Visão Geral, Configurações, Membros, Histórico e comparação com o cadastro ampliado da prévia.
3. Mapa & Análise, carregamento de camadas, desenho, operação espacial e organização dos painéis.
4. Arquivos, versões, vínculo ao mapa e menu de formatos da prévia.
5. Biblioteca de modelos, pranchas, papel, orientação, logos e mapas-base.
6. Seleção simples e com Shift, controles de distribuição e enquadramento de feições.
7. Exportação de um PDF A3 paisagem em cada ambiente e conferência física/visual.
8. Atlas retangular e corredor: parâmetros, foco ADA e padrão 1:4.500; sem exportação completa.
9. Plantas: ferramentas, versões, imagens, camadas e planta real georreferenciada da prévia.
10. Chat Atena: pergunta explicativa e comando Ajuda, sem confirmar ações de criação.
11. Central Atena e comparação com Ensinar a Atena e conhecimentos revisados.
12. Gestão e Conexões, mapa inicial, busca Caucaia, capacidades IPHAN e zoom mundial.
13. Consulta das branches e arquivos candidatos no GitHub; distinção entre código, interface e banco da VPS.

## Prioridades de correção

- P1 — Corrigir a captura de impressão direta e reproduzir a falha de tile com diagnóstico por camada.
- P1 — Portar conhecimento e cadastro para persistência compartilhada, com permissões, autoria e revisão; retirar a dependência de localStorage para produção.
- P1 — Integrar planta real, imagens e logos com contrato versionado, CRS por projeto e validação do raster.
- P1 — Validar atlas por corredor completo: continuidade da ADA, índice, folhas e escala física, em homologação.
- P2 — Completar Estúdio: modelos, multisseleção, distribuição, enquadramento por quadro e avisos técnicos.
- P2 — Consolidar navegação, atalhos GIS, downloads por formato e catálogo temático; corrigir Configurações sem ação e repetição mundial.
- P3 — Revisar acabamento, tradução de controles, rótulos acessíveis, impressão de todas as tipologias e desempenho com projetos grandes.

## Projeto e navegação

### C01 · Organização do workspace — diferença

- **Prévia:** Quatro abas de trabalho; gestão no menu Gerenciar projeto; Atena no cabeçalho.
- **Publicado:** Sete abas: Visão Geral, Membros, Arquivos, Mapa & Análise, Estúdio, Plantas e Histórico.
- **Ação recomendada:** Integrar o cabeçalho e a separação entre gestão e produção sem remover funções existentes.
- **Como validar:** Navegar pelas quatro áreas e voltar de Informações/Membros/Histórico sem perder o produto aberto.
- **Evidência desta execução:** previa-informacoes.txt; publicado-informacoes.txt
- **Natureza:** interface

### C02 · Informações ampliadas — diferença

- **Prévia:** Cadastro com identificação, estudo, fase, descrição, responsável, registro, processo, CRS e créditos.
- **Publicado:** Visão Geral mostra cliente, datas e quantidade de membros.
- **Ação recomendada:** Implementar formulário autorizado e persistência no servidor. O formulário da prévia não é uma API pronta.
- **Como validar:** Salvar dados parciais, recarregar e abrir com outro usuário autorizado; negar acesso de usuário externo.
- **Evidência desta execução:** previa-informacoes.txt; publicado-informacoes.txt
- **Natureza:** interface + persistência

### C03 · Cadastro incompleto como lembrete — diferença

- **Prévia:** Permite salvar incompleto e mostra aviso laranja com sete pendências no ensaio.
- **Publicado:** Não foi localizado indicador equivalente na Visão Geral.
- **Ação recomendada:** Separar obrigatoriedade técnica de completude cadastral e mostrar pendências sem bloquear rascunhos.
- **Como validar:** Salvar com campos opcionais vazios, conferir aviso e eliminá-lo somente após completar os dados.
- **Evidência desta execução:** previa-informacoes.txt; publicado-informacoes.txt
- **Natureza:** interface

### C04 · Logos associadas ao projeto — diferença

- **Prévia:** Empresa e cliente possuem imagem, prévia e preferência para novos produtos.
- **Publicado:** Logos aparecem no Estúdio por produto; a Visão Geral não oferece cadastro de marcas do projeto.
- **Ação recomendada:** Persistir identidade do projeto e copiar a configuração para novos produtos sem reescrever os aprovados.
- **Como validar:** Criar dois produtos com ambas as logos, reabrir e comparar com um produto antigo preservado.
- **Evidência desta execução:** previa-informacoes.txt; publicado-corredor.txt
- **Natureza:** persistência + interface

### C05 · Botão Configurações do projeto — falha

- **Prévia:** Gerenciar projeto abre áreas concretas.
- **Publicado:** O clique em Configurações não abriu painel nem navegação. Na branch de deploy consultada o botão não possui onClick.
- **Ação recomendada:** Ligar o botão a uma função real ou retirar o controle até existir destino; confirmar o código efetivamente implantado.
- **Como validar:** Clicar com permissão de edição; exigir destino visível e retorno seguro.
- **Evidência desta execução:** publicado-informacoes.txt; fonte ProjectDetail.tsx:208–212
- **Natureza:** interface / código candidato

### C06 · Ferramentas no menu lateral — diferença

- **Prévia:** Grupo expansível dentro da barra, com Atena e Gestão e Conexões.
- **Publicado:** Menu flutuante com Observações, Malha de Campo, Mapas Técnicos, Repositório, Conexões e Upload GIS.
- **Ação recomendada:** Consolidar entradas e manter ferramentas de projeto dentro do workspace; evitar atalhos concorrentes.
- **Como validar:** Abrir/fechar com mouse e teclado; nenhum submenu deve ficar atrás da barra.
- **Evidência desta execução:** publicado-menu.txt; previa-local.config.mts
- **Natureza:** interface

### C07 · Membros e histórico — presente

- **Prévia:** Acessíveis por Gerenciar projeto.
- **Publicado:** Abas Membros e Histórico carregaram conteúdo; existe Adicionar Membro.
- **Ação recomendada:** Preservar estas funções ao reorganizar. Convites não foram enviados nesta auditoria.
- **Como validar:** Em homologação, convidar membro, verificar papéis e histórico sem expor outro projeto.
- **Evidência desta execução:** publicado-informacoes.txt; navegação direta observada
- **Natureza:** interface

### C08 · Projetos recentemente acessados — pendente

- **Prévia:** Código da prévia utiliza preferência local de recentes.
- **Publicado:** Lista Meus Projetos aparece; a ordenação por último acesso não foi demonstrada com acessos controlados.
- **Ação recomendada:** Definir e testar histórico por usuário; não tratar ordem atual como prova de implementação.
- **Como validar:** Abrir A, depois B; recarregar e conferir B antes de A para o mesmo usuário.
- **Evidência desta execução:** previa-local.config.mts:563; mapa inicial observado
- **Natureza:** persistência a confirmar


## Arquivos e camadas

### C09 · Apresentação dos arquivos — diferença

- **Prévia:** Lista compacta, busca por nome/tipo e botão Adicionar arquivo.
- **Publicado:** Área de upload extensa e lista sem campo de busca na tela inspecionada.
- **Ação recomendada:** Trazer a busca e recolher o upload quando não estiver em uso.
- **Como validar:** Buscar arquivo pelo nome e tipo; cancelar upload deve preservar a lista.
- **Evidência desta execução:** previa-arquivos.txt; publicado-arquivos.txt
- **Natureza:** interface

### C10 · Formatos no botão de download — diferença

- **Prévia:** Menu Arquivo original, Shapefile ZIP, KML e GeoJSON.
- **Publicado:** Botão Download do KMZ oferece o caminho do original; não foi mostrado menu de conversão nessa lista.
- **Ação recomendada:** Integrar exportação de vetores autorizados preservando atributos e CRS.
- **Como validar:** Exportar a mesma camada nos formatos compatíveis e reimportar conferindo contagem e atributos.
- **Evidência desta execução:** previa-exportacoes.txt; publicado-arquivos.txt
- **Natureza:** interface + exportador

### C11 · GPX e demais formatos solicitados — pendente

- **Prévia:** O menu observado não inclui GPX.
- **Publicado:** Também não foi demonstrado GPX na lista do projeto.
- **Ação recomendada:** Registrar requisito aberto em ambos; definir quais geometrias o formato aceita, sem conversão enganosa.
- **Como validar:** Exportar pontos/linhas em GPX e testar num leitor independente; explicitar incompatibilidade de polígonos.
- **Evidência desta execução:** previa-exportacoes.txt; publicado-arquivos.txt
- **Natureza:** interface

### C12 · Versões e visualização no mapa — presente

- **Prévia:** Histórico de versões e Abrir no mapa.
- **Publicado:** Arquivo KMZ tem v1, histórico e Visualizar no mapa; mapa carregou 135 feições.
- **Ação recomendada:** Preservar original e histórico; não interpretar diferença de volume como perda de migração.
- **Como validar:** Em homologação, adicionar nova versão e retornar à anterior sem perder o arquivo original.
- **Evidência desta execução:** previa-arquivos.txt; publicado-arquivos.txt; publicado-mapa.txt
- **Natureza:** interface

### C13 · Tratamento de TIFF — diferença

- **Prévia:** Importação local de raster pela prévia; opção do publicado não tem equivalência visual idêntica.
- **Publicado:** Arquivos separa guardar TIFF original de processar COG; este segundo depende de serviço.
- **Ação recomendada:** Preservar essa distinção útil do publicado. Não confundir guardar uma imagem com criar raster georreferenciado.
- **Como validar:** Upload sintético isolado: original íntegro; COG válido, pirâmides e recorte reais quando o serviço estiver disponível.
- **Evidência desta execução:** publicado-arquivos.txt; previa-mapa.txt
- **Natureza:** pipeline / serviço

### C14 · Processamento COG de ponta a ponta — pendente

- **Prévia:** Adapter local indicado na interface.
- **Publicado:** Adapter direct-local e upload de até 100 MB indicados; nenhuma camada raster aprovada neste projeto.
- **Ação recomendada:** Não declarar worker operacional por existir botão; testar ingestão, fila, reprojeção, tiles e reabertura em QA.
- **Como validar:** GeoTIFF conhecido deve produzir COG validado e amostra raster coerente, sem alterar projeto real.
- **Evidência desta execução:** publicado-mapa.txt; previa-mapa.txt
- **Natureza:** infraestrutura a confirmar


## Mapa e análise

### C15 · Organização dos painéis — diferença

- **Prévia:** Camadas, Análises e Resultados com cards agrupados/recolhíveis.
- **Publicado:** Controles reunidos numa coluna longa, com cards e instruções expostos.
- **Ação recomendada:** Aplicar grupos de tarefas e recolhimento mantendo seleção, visibilidade e proveniência.
- **Como validar:** Alternar as três áreas sem perder seleção; cabeçalho e mapa devem continuar acessíveis.
- **Evidência desta execução:** previa-mapa.txt; publicado-mapa.txt
- **Natureza:** interface

### C16 · Atalhos ADA, AID e AII — diferença

- **Prévia:** Atalhos na operação espacial, com Desenhar com a Atena.
- **Publicado:** Mapa & Análise oferece operação espacial genérica; ADA/AID/AII ficam na página Atena.
- **Ação recomendada:** Disponibilizar os atalhos no contexto do mapa, reutilizando a operação validada.
- **Como validar:** Partir de eixo real, revisar larguras e origem da AID; gerar AII por municípios IBGE com fonte registrada.
- **Evidência desta execução:** previa-analises.txt; publicado-mapa.txt; publicado-atena-central.txt
- **Natureza:** interface

### C17 · Malha de pontos no workspace — diferença

- **Prévia:** Botão Criar malha de pontos dentro de Análises.
- **Publicado:** Menu geral oferece Malha de Campo; não apareceu atalho equivalente na coluna deste projeto.
- **Ação recomendada:** Integrar a ferramenta no projeto e abrir com o contexto correto, sem duplicar algoritmos.
- **Como validar:** Gerar malha sintética isolada, salvar como resultado e exportar/reabrir com CRS e espaçamento conferidos.
- **Evidência desta execução:** previa-analises.txt; publicado-menu.txt; publicado-mapa.txt
- **Natureza:** interface

### C18 · Desenho e edição básica — presente

- **Prévia:** Barra com ponto, linha, polígono, editar e excluir.
- **Publicado:** As mesmas ferramentas básicas estão presentes.
- **Ação recomendada:** Traduzir nomes acessíveis em inglês e preservar o vínculo ao projeto. Não desenhamos no publicado.
- **Como validar:** Teste de teclado e criação/edição/exclusão em projeto QA, conferindo autorização e histórico.
- **Evidência desta execução:** previa-mapa.txt; publicado-mapa.txt
- **Natureza:** interface

### C19 · Árvore de camadas próprias — presente

- **Prévia:** Hierarquia, visibilidade pessoal, seletor de grupo e seleção analítica independente.
- **Publicado:** Hierarquia equivalente aparece e a camada KMZ carregou após o estado inicial de espera.
- **Ação recomendada:** Preservar essa infraestrutura; melhorar a distinção entre carregando, vazio e erro.
- **Como validar:** Carregar novamente; vazio só pode aparecer após concluir a consulta sem camadas.
- **Evidência desta execução:** previa-mapa.txt; publicado-mapa.txt
- **Natureza:** interface

### C20 · Folha dentro de Mapa & Análise — diferença

- **Prévia:** Botão Prévia A2 para alternar construção e prancha no projeto de ensaio.
- **Publicado:** Botão Imprimir mapa abre captura da vista atual; o Estúdio é outra aba.
- **Ação recomendada:** Unificar o caminho para o Estúdio sem perder a impressão rápida; remover rigidez de A2 na integração geral.
- **Como validar:** Abrir a prancha do mesmo produto a partir do mapa, editar e retornar com o mesmo contexto.
- **Evidência desta execução:** previa-mapa.txt; publicado-impressao-falha.txt
- **Natureza:** interface

### C21 · Impressão direta da vista atual — falha

- **Prévia:** Prévia usa renderizador próprio de prancha; não é o mesmo caminho de captura.
- **Publicado:** Primeira captura falhou por vista/camadas mudando; segunda por tile z=11 x=751 y=1114. PDF ficou indisponível.
- **Ação recomendada:** Aguardar estabilidade, identificar camada/tile com erro e permitir repetir com diagnóstico. Não atribuir a oklch sem reproduzir.
- **Como validar:** Capturar vista estável em A4 e A3 paisagem; testar erro de tile sem liberar PDF parcial silencioso.
- **Evidência desta execução:** publicado-impressao-falha.txt; publicado-impressao-falha.jpg
- **Natureza:** renderização / rede

### C22 · Simbologia no mapa e análise — pendente

- **Prévia:** Editor de simbologia existe e produtos têm símbolos específicos.
- **Publicado:** Há seção Editar simbologia e símbolos no Estúdio; alterações completas no mapa não foram executadas.
- **Ação recomendada:** Testar separadamente estilo da camada e estilo do produto; não classificá-los ausentes por painel fechado.
- **Como validar:** Em QA alterar contorno, preenchimento, opacidade, linha e ponto e conferir persistência e PDF.
- **Evidência desta execução:** publicado-mapa.txt; publicado-corredor.txt; previa-mapa.txt
- **Natureza:** interface


## Estúdio cartográfico

### C23 · Fluxo e apresentação — diferença

- **Prévia:** Produto em edição, biblioteca, botões por tarefa e estado Versão salva.
- **Publicado:** Formulário lateral com biblioteca em seletor e folha abaixo/ao lado conforme largura.
- **Ação recomendada:** Trazer o fluxo de produção da prévia mantendo funções já existentes do publicado.
- **Como validar:** Pessoa abre produto salvo, identifica rascunho, edita, salva cópia e retorna ao original.
- **Evidência desta execução:** previa-estudio-completo.jpg; publicado-estudio-completo.jpg
- **Natureza:** interface

### C24 · Biblioteca de modelos — diferença

- **Prévia:** Doze cartões, com grupos e requisitos de dados explícitos.
- **Publicado:** Sete opções: localização, influência, topografia/relevo, hidrografia, sítios, malha planejada e corredor ADA.
- **Ação recomendada:** Adicionar os modelos que faltam sem simular dados inexistentes; distinguir modelo de produto salvo.
- **Como validar:** Revisar cada cartão, requisitos, bloqueio por falta de dados e resultado real.
- **Evidência desta execução:** previa-modelos.txt; publicado-modelos.txt
- **Natureza:** interface

### C25 · Tipos de mapas separados — diferença

- **Prévia:** Relevo/hipsometria, topografia, uso do solo, detalhe, delimitação de sítio, executados e planejado × executado separados.
- **Publicado:** Parte foi agrupada em Topografia/relevo ou Sítios/unidades; uso do solo e executado não aparecem como opções próprias.
- **Ação recomendada:** Completar tipologias e critérios de nomenclatura; manter possibilidade de adicionar modelos futuramente.
- **Como validar:** Cada tipo deve carregar estilo, camadas requeridas e carimbo adequados, com título editável.
- **Evidência desta execução:** previa-modelos.txt; publicado-modelos.txt
- **Natureza:** interface

### C26 · A3 paisagem como início — presente

- **Prévia:** A3 horizontal no produto aberto; formato e orientação editáveis.
- **Publicado:** Nova prancha inicia em A3 e Paisagem; não é recurso ausente.
- **Ação recomendada:** Preservar padrão e permitir retrato/paisagem e tamanhos disponíveis.
- **Como validar:** Criar rascunho e alternar tamanho/orientação; conferir elementos dentro da folha.
- **Evidência desta execução:** previa-multisselecao.txt; publicado-corredor.txt
- **Natureza:** interface

### C27 · Brasil e região como mapas de situação — presente

- **Prévia:** Dois quadros de situação no modelo.
- **Publicado:** Os dois quadros aparecem nos controles e no PDF A3 exportado.
- **Ação recomendada:** Preservar padrão; diferença de traçado/escala dos quadros decorre também do projeto comparado.
- **Como validar:** Novo produto deve conter Brasil e região, com enquadramento ajustável e fonte.
- **Evidência desta execução:** publicado-mapa-A3.pdf; previa-mapa-A3.pdf
- **Natureza:** interface

### C28 · Mover, redimensionar e desfazer — presente

- **Prévia:** Edição visual dos elementos e histórico de alterações.
- **Publicado:** Mover/redimensionar mapa, legenda, norte e situações, com Desfazer/Refazer, já existem.
- **Ação recomendada:** Não reimplementar como se estivesse ausente; ampliar seleção e alinhamento.
- **Como validar:** Mover e redimensionar em rascunho QA; desfazer, refazer e comparar PDF.
- **Evidência desta execução:** publicado-multisselecao.txt; previa-multisselecao.txt
- **Natureza:** interface

### C29 · Seleção múltipla e distribuição — diferença

- **Prévia:** Shift + clique manteve Legenda e Norte; painel indicou dois elementos e distribuir exige três.
- **Publicado:** Shift + clique selecionou somente Norte; não apareceu distribuição conjunta.
- **Ação recomendada:** Implementar seleção múltipla, distribuição horizontal/vertical e preservação das extremidades.
- **Como validar:** Selecionar três, distribuir, salvar, reabrir e comparar espaçamentos no PDF.
- **Evidência desta execução:** previa-multisselecao.txt; publicado-multisselecao.txt
- **Natureza:** interface

### C30 · Zoom e arraste das feições em cada quadro — diferença

- **Prévia:** Enquadrar mapa oferece principal, nacional e regional, com aproximar/afastar e escala dinâmica.
- **Publicado:** Controles observados movem/redimensionam caixas e fazem zoom da folha; não apareceu modo equivalente de enquadrar feições.
- **Ação recomendada:** Separar zoom da folha, edição da caixa e navegação do conteúdo cartográfico.
- **Como validar:** Aproximar feições nos três quadros, salvar e reabrir; escala principal deve acompanhar o conteúdo.
- **Evidência desta execução:** previa-enquadramento.txt; publicado-multisselecao.txt
- **Natureza:** interface

### C31 · Guias, trava e alinhamento — diferença

- **Prévia:** Guias, trava de posição, ajuste preciso, alinhamento e restauração do enquadramento.
- **Publicado:** Não foram encontrados controles equivalentes no Estúdio inspecionado.
- **Ação recomendada:** Integrar gradualmente sem expor medidas de papel como escolha de formato.
- **Como validar:** Travar legenda, tentar arrastar e conferir bloqueio; destravar e alinhar com situação.
- **Evidência desta execução:** previa-multisselecao.txt; publicado-multisselecao.txt
- **Natureza:** interface

### C32 · Revisão técnica visível — diferença

- **Prévia:** Painel mostra CRS, extensão métrica e aviso de corte da área.
- **Publicado:** Interface informa escala vazia/automática e impressão a 100%, sem painel equivalente observado.
- **Ação recomendada:** Adicionar avisos calculados por geometria, não apenas checklist visual.
- **Como validar:** Reduzir extensão de enquadramento e exigir aviso antes de exportar um produto de localização completo.
- **Evidência desta execução:** previa-multisselecao.txt; publicado-corredor.txt
- **Natureza:** interface

### C33 · Produto salvo recorta a área de referência — limite da prévia

- **Prévia:** Mapa de localização em 1:440.000 mostra aviso de corte; o PDF exportado confirma visão parcial.
- **Publicado:** Não é comparação geométrica válida com o outro lote.
- **Ação recomendada:** Ajustar enquadramento do produto ou identificá-lo como detalhe antes de aprovação final.
- **Como validar:** No mapa de localização completo, envelope de todas as camadas alvo deve caber no quadro sem corte.
- **Evidência desta execução:** previa-multisselecao.txt; previa-mapa-A3.pdf
- **Natureza:** dados / configuração do produto

### C34 · Mapas-base por produto — presente

- **Prévia:** Prévia utiliza satélite no produto exportado e permite selecionar fundo.
- **Publicado:** Seletor Fundo do mapa existe; a exportação deste ensaio usou Cartográfico.
- **Ação recomendada:** Não chamar fundo branco de defeito quando Cartográfico foi selecionado. Validar também satélite.
- **Como validar:** Mudar fundo em rascunho QA, salvar e verificar pixels reais e créditos no PDF.
- **Evidência desta execução:** publicado-corredor.txt; previa-mapa-A3.pdf; publicado-mapa-A3.pdf
- **Natureza:** interface

### C35 · Marcas prontas versus cadastro vazio — diferença

- **Prévia:** Lista oferece Grupo Arqueo, Arqueogis, Arqueoproject e Arqueocean, além de cliente de teste.
- **Publicado:** Há upload PNG da empresa e cliente; nenhum selecionado no ensaio. Ausência de seleção não prova tabela faltando.
- **Ação recomendada:** Integrar biblioteca institucional revisada e herança do projeto; manter upload autorizado.
- **Como validar:** Selecionar cada empresa e cliente e conferir proporção, posicionamento e presença no PDF.
- **Evidência desta execução:** previa-multisselecao.txt; publicado-corredor.txt
- **Natureza:** cadastro + interface

### C36 · Simbologia de produto — presente

- **Prévia:** Contorno, preenchimento e símbolos ajustáveis.
- **Publicado:** Seção de simbologia e nove formatos de ponto anunciados; não é galeria completa do ArcGIS.
- **Ação recomendada:** Preservar recurso e documentar alcance da galeria.
- **Como validar:** Alterar estilo de uma cópia e confirmar que o original não mudou.
- **Evidência desta execução:** publicado-corredor.txt; publicado-multisselecao.txt
- **Natureza:** interface

### C37 · Exportação PDF A3 — presente

- **Prévia:** PDF baixado e inspecionado: 420 × 297 mm, uma página, satélite e dois mapas de situação.
- **Publicado:** PDF baixado e inspecionado: 420 × 297 mm, uma página, fundo cartográfico e dois mapas de situação.
- **Ação recomendada:** Preservar exportador; conferir fontes, logos e legenda por modelo. Exportar não certifica ABNT integral.
- **Como validar:** Conferir dimensões físicas, grade, escala gráfica e impressão em tamanho real.
- **Evidência desta execução:** verificacao-pdfs.json; ambos os PDFs A3
- **Natureza:** exportação verificada

### C38 · Escala geométrica no PDF amostrado — presente

- **Prévia:** Grade de 25 km ocupa aproximadamente 56,818 mm, compatível com 1:440.000.
- **Publicado:** Grade de 25 km ocupa 62,5 mm, compatível com 1:400.000.
- **Ação recomendada:** Manter teste matemático por produto. Isso não certifica datum de origem, acurácia de campo ou todas as escalas.
- **Como validar:** Repetir medida em X e Y, com outros papéis e escala explícita, sem ajustar à página.
- **Evidência desta execução:** medicao-grade-pdf.json; ambos os PDFs A3
- **Natureza:** validação numérica amostral

### C39 · Salvar, copiar e reabrir no publicado — pendente

- **Prévia:** Produtos salvos são listados na prévia; biblioteca mostra dez produtos do projeto de ensaio.
- **Publicado:** Há Salvar, Duplicar e biblioteca; não salvamos nem alteramos produto real nesta execução.
- **Ação recomendada:** Testar persistência em projeto QA separado; não concluir falha pela quantidade de produtos de outro projeto.
- **Como validar:** Criar, salvar, recarregar, duplicar e editar cópia, preservando configuração e original.
- **Evidência desta execução:** previa-estudio-completo.jpg; publicado-corredor.txt
- **Natureza:** persistência a testar


## Atlas

### C40 · Retangular e corredor ADA — presente

- **Prévia:** Biblioteca oferece atlas por grade e por corredor.
- **Publicado:** Modo do atlas oferece Retangular e Corredor; texto explicita foco ADA e escala inicial 1:4.500 ajustável.
- **Ação recomendada:** Preservar o que já chegou ao site; não registrar atlas como totalmente ausente.
- **Como validar:** Selecionar eixo contínuo conhecido; conferir origem, sobreposição e foco ADA.
- **Evidência desta execução:** publicado-corredor.txt; previa-modelos.txt
- **Natureza:** interface

### C41 · Atlas como produto navegável no Estúdio — diferença

- **Prévia:** Atlas aparece no mesmo seletor de produtos da prévia, com índice e edição por folha no fluxo desenvolvido.
- **Publicado:** Modo corredor inspecionado apresenta parâmetros e exportação; não foi encontrada navegação do índice e de folhas editáveis nesse painel.
- **Ação recomendada:** Unificar atlas persistido, índice, folha atual e exportação no Estúdio.
- **Como validar:** Salvar atlas, reabrir índice, ir a folha central, editar e salvar cópia sem regenerar um produto desvinculado.
- **Evidência desta execução:** publicado-corredor.txt; previa-modelos.txt
- **Natureza:** interface + configuração do produto

### C42 · PDF completo de corredor e escala de cada folha — pendente

- **Prévia:** Existem fluxos de ensaio; nesta execução não foi regenerado o atlas completo.
- **Publicado:** Parâmetros foram inspecionados; exportação completa de corredor não foi disparada.
- **Ação recomendada:** Executar teste em homologação com eixo e ADA controlados, inclusive múltiplos segmentos.
- **Como validar:** Validar índice, total, cobertura contínua, sobreposição, numeração e escala 1:4.500 em todas as folhas.
- **Evidência desta execução:** publicado-corredor.txt; escopo de auditoria
- **Natureza:** renderizador / desempenho


## Plantas

### C43 · Organização de camadas na planta — diferença

- **Prévia:** Painel Camadas da planta permite adicionar camada e ligar/desligar desenhos, vetores, fundo e logos.
- **Publicado:** Tela inspecionada apresenta camada do desenho como campo de texto, sem o painel ampliado de camadas.
- **Ação recomendada:** Integrar estrutura de camadas com visibilidade e versão, respeitando os dados atuais.
- **Como validar:** Criar camada vazia, incluir elemento, desligar, salvar, reabrir e conferir SVG/JSON.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt
- **Natureza:** interface + documento versionado

### C44 · Adicionar imagens e posicionar logos — diferença

- **Prévia:** Painel Imagens e logos, adicionar imagem e logos do projeto; posição/tamanho de elementos de folha.
- **Publicado:** Não há esse painel na tela e no componente candidato consultado.
- **Ação recomendada:** Implementar imagens com limites, validação e vínculo de propriedade; nunca deslocar fundo georreferenciado como logo.
- **Como validar:** Inserir duas logos e foto, reposicionar, salvar/reabrir e conferir exportação.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt
- **Natureza:** interface + armazenamento

### C45 · Planta com geometrias reais — diferença

- **Prévia:** Planta aberta contém AII, AID, ADA e eixo, CRS EPSG:31984 e satélite georreferenciado.
- **Publicado:** Editor observado permite desenho em coordenadas locais e implantação UTM, mas não oferece o fluxo automático equivalente de camadas reais.
- **Ação recomendada:** Integrar leitura autorizada das camadas e snapshot geográfico; generalizar CRS e projeto.
- **Como validar:** Conferir vértices, atributos, anéis internos, extensão raster e transformação metros/milímetros.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt; previa-planta-georreferenciada.mts
- **Natureza:** GIS + renderização + persistência

### C46 · Ferramentas básicas e versões — presente

- **Prévia:** Linha, retângulo, círculo, texto, cota e bloco; salvar versão/cópia e importar/exportar JSON/SVG.
- **Publicado:** As seis ferramentas e controles equivalentes estão presentes; planta Teste QA aparece no seletor após carregar.
- **Ação recomendada:** Preservar; não confundir uma nova planta vazia com falha de carregamento.
- **Como validar:** Em QA criar e reabrir versão, restaurar uma anterior e comparar o SVG.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt
- **Natureza:** interface

### C47 · Ação Nova explícita — diferença

- **Prévia:** Botão Nova ao lado da versão.
- **Publicado:** Nova planta é opção do seletor.
- **Ação recomendada:** Pode ser alinhado à prévia por clareza; não é ausência funcional total.
- **Como validar:** Abrir nova sem sobrescrever a atual; avisar sobre alterações não salvas.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt
- **Natureza:** interface

### C48 · PDF direto e importação CAD completa — pendente

- **Prévia:** Exportações observadas são JSON e SVG; não há botão de PDF da planta.
- **Publicado:** Também JSON e SVG; Arquivos CAD é link para arquivos, não demonstra importar DWG/DXF.
- **Ação recomendada:** Registrar requisito aberto em ambos. Não vender editor CAD completo com base nessas ferramentas.
- **Como validar:** Definir exportação PDF com escala física; testar DWG/DXF somente se houver importador implementado.
- **Evidência desta execução:** previa-plantas.txt; publicado-plantas.txt
- **Natureza:** interface

### C49 · Snapshot, abrangência e nível de detalhe — limite da prévia

- **Prévia:** Geometrias são cópia da criação; escala automática 1:1.145.000 cobre toda a AII e não é planta de detalhe.
- **Publicado:** Não há prova de equivalência desse fluxo no publicado.
- **Ação recomendada:** Indicar snapshot e data; criar recortes de detalhe e escala adequados; não sincronizar silenciosamente.
- **Como validar:** Atualizar fonte em QA: versão antiga permanece; nova geração incorpora a alteração explicitamente.
- **Evidência desta execução:** previa-plantas.txt; previa-planta-georreferenciada.mts
- **Natureza:** interface


## Atena e conhecimento

### C50 · Ensinar a Atena — diferença

- **Prévia:** Formulário, importação do manual, fontes, revisão e busca; 30 registros, 27 para revisão.
- **Publicado:** Página Atena tem pedidos e modelos, sem seção Ensinar a Atena observada.
- **Ação recomendada:** Criar base compartilhada com autoria, fonte, revisão, versões e permissões.
- **Como validar:** Conteúdo não revisado não orienta ação; revisado é citado; revogado deixa de orientar novos pedidos.
- **Evidência desta execução:** previa-atena.txt; publicado-atena-central.txt
- **Natureza:** persistência + recuperação

### C51 · Aplicação das regras revisadas — diferença

- **Prévia:** Adaptadores de mapas, atlas e plantas consultam registros revisados e registram orientações usadas.
- **Publicado:** O fluxo de conhecimento revisado da prévia não aparece na central publicada.
- **Ação recomendada:** Portar recuperação e resolução de conflitos para o servidor, com autorização e precedência do pedido explícito.
- **Como validar:** Solicitar atlas sem repetir papel/escala; exigir ADA, A3 paisagem, 1:4.500 e citar regras; pedido explícito diferente deve prevalecer.
- **Evidência desta execução:** previa-atena-conhecimento.mts; previa-atena-produtos.mts; previa-atena.txt
- **Natureza:** orquestração + recuperação

### C52 · Pergunta livre sobre ferramentas — falha

- **Prévia:** Prévia tem comandos específicos de trabalho; não é prova de conversação geral.
- **Publicado:** Pergunta Quais ferramentas você pode usar... recebeu Comando não suportado; Ajuda respondeu lista de comandos.
- **Ação recomendada:** Melhorar interpretação e resposta explicativa sem executar ações; não confundir chat determinístico com IA geral.
- **Como validar:** Perguntar capacidades e limites em linguagem natural; obter resposta útil e fiel às ferramentas disponíveis.
- **Evidência desta execução:** publicado-atena.txt
- **Natureza:** interpretação / experiência

### C53 · Plano e confirmação — presente

- **Prévia:** Prévia exibe plano antes de executar.
- **Publicado:** Central dispõe de análise, seleção independente, revisão de plano, histórico e modelos.
- **Ação recomendada:** Preservar revisão e autorização; conhecimento nunca concede permissões novas.
- **Como validar:** Pedido sem confirmar não cria camada; confirmar com usuário sem permissão deve ser negado.
- **Evidência desta execução:** publicado-atena-central.txt; previa-atena.txt
- **Natureza:** interface

### C54 · Atena no contexto do Estúdio — diferença

- **Prévia:** Trabalhar com a Atena no Estúdio e botão no cabeçalho do projeto.
- **Publicado:** Há chat flutuante geral e Criar com a Atena em Plantas, sem o botão contextual equivalente no Estúdio observado.
- **Ação recomendada:** Passar projeto, produto e estado autorizado do editor à ação contextual.
- **Como validar:** Abrir Atena pelo produto e conferir que o pedido não usa outro projeto ou sobrescreve o original.
- **Evidência desta execução:** previa-modelos.txt; publicado-corredor.txt; publicado-plantas.txt
- **Natureza:** interface

### C55 · Modelos especializados e bloqueios — presente

- **Prévia:** Manual diferencia regra de equipe de dado técnico confirmado.
- **Publicado:** Central mostra modelos de influência, sítios e prospecção; relevo, preditivo e coerência sinalizados bloqueados.
- **Ação recomendada:** Preservar bloqueios por falta de evidência; biblioteca não deve fabricar dados para parecer completa.
- **Como validar:** Modelo sem dados suficientes deve explicar o bloqueio e pedir a fonte adequada.
- **Evidência desta execução:** publicado-atena-central.txt; previa-atena.txt
- **Natureza:** interface

### C56 · Regras de ADA e AID divergentes — pendente

- **Prévia:** Camadas atuais identificadas como ADA 30 m/lado e AID 250 m/lado do eixo no ensaio.
- **Publicado:** Central inicia ADA 35 m/lado e AID 250 m a partir da ADA; opção de origem pode ser alterada.
- **Ação recomendada:** Não impor valor universal: carregar parâmetros aprovados por projeto. AID a partir da ADA não equivale a 250 m do eixo.
- **Como validar:** Conferir distância em seção perpendicular e proveniência; apresentar largura/origem antes de calcular.
- **Evidência desta execução:** publicado-atena-central.txt; previa-mapa-A3.pdf
- **Natureza:** regra técnica / configuração

### C57 · Alcance real da IA e persistência — limite da prévia

- **Prévia:** Conhecimento e cadastro usam localStorage; adaptador de mapas/plantas restringe projectId 11; status indica configured:false e preview-tools.
- **Publicado:** Pergunta livre não foi interpretada; configuração do provedor no servidor não foi auditada.
- **Ação recomendada:** Generalizar ferramentas e persistência; configurar IA e testar permissões/erros no ambiente próprio. Não é treinamento permanente do modelo.
- **Como validar:** Outro navegador deve recuperar conhecimento autorizado; ferramenta deve funcionar em segundo projeto e negar projeto externo.
- **Evidência desta execução:** ProjectInformationPreview.tsx; AtenaKnowledgePreview.tsx; previa-atena-produtos.mts:16; previa-local.config.mts:33
- **Natureza:** arquitetura / bloqueador de publicação


## Fontes e mapa inicial

### C58 · Gestão e Conexões simplificada — diferença

- **Prévia:** Somente quadro Conexões cadastradas, com fontes e ressalvas de cobertura.
- **Publicado:** Além das conexões, ainda Bases oficiais, serviços remotos, SIGA, downloads legados e texto sobre caches.
- **Ação recomendada:** Consolidar catálogo e retirar quadros redundantes; manter diagnósticos acessíveis dentro de cada fonte.
- **Como validar:** Nenhuma fonte deve desaparecer; cada uma deve ter origem, cobertura, tipo e erro verificável.
- **Evidência desta execução:** previa-conexoes.txt; publicado-conexoes.txt
- **Natureza:** interface

### C59 · Catálogo temático versus institucional — diferença

- **Prévia:** Grupos por tema: cavidades, fundiário, uso do solo, infraestrutura, relevo, águas e patrimônio.
- **Publicado:** Painel principal organiza INDE por instituições e conectores; não reproduz a árvore temática da prévia.
- **Ação recomendada:** Oferecer tema > fonte > subcamada, preservando catálogo institucional e busca.
- **Como validar:** Abrir grupo, selecionar subcamada e fechar sem perder seleção; distinguir WMS visual de vetor analítico.
- **Evidência desta execução:** previa-arvore.txt; publicado-arvore.txt
- **Natureza:** interface

### C60 · IPHAN e descoberta automática — presente

- **Prévia:** Grupo IPHAN no conjunto de conexões.
- **Publicado:** Consulta de capacidades retornou 27 subcamadas WMS 1.3.0, incluindo Empreendimentos FCA, fca, Entrada_FCA, sítios, bens materiais e imateriais.
- **Ação recomendada:** Preservar conector; validar atributos consultáveis e limites de análise separadamente.
- **Como validar:** Marcar uma camada em QA, receber imagem, desligar; consultar atributo oficial com proveniência quando disponível.
- **Evidência desta execução:** publicado-iphan-capacidades.txt; publicado-arvore.txt
- **Natureza:** interface

### C61 · Fontes que já estão cadastradas no site — presente

- **Prévia:** Prévia possui lista ampliada.
- **Publicado:** Cadastro inclui IPHAN, FUNAI/CMR, três bases INCRA via Ibama, quilombolas, ANEEL GGT, CECAV, SP, MG, RS, MapBiomas e ANA.
- **Ação recomendada:** Não recriar duplicatas; validar cada serviço e suas subcamadas na conexão existente.
- **Como validar:** Separar cadastro existente, capacidades válidas, imagem válida e dados analíticos disponíveis.
- **Evidência desta execução:** publicado-conexoes.txt
- **Natureza:** interface

### C62 · Relevo, Palmares e recortes locais — diferença

- **Prévia:** Catálogo lista Copernicus local, WorldCover local, Palmares por município, CE/Fortaleza, RN/Natal, patrimônios da AII e complementos RS.
- **Publicado:** Essas entradas específicas não apareceram na lista publicada; isso não exclui outras fontes na INDE.
- **Ação recomendada:** Integrar fontes e coberturas explicitamente; não chamar recorte municipal de cobertura estadual integral.
- **Como validar:** Verificar extensão, licença, data e consulta; alternar cada fonte no recorte correto.
- **Evidência desta execução:** previa-conexoes.txt; publicado-conexoes.txt
- **Natureza:** catálogo + dados de referência

### C63 · Bens culturais ainda com localização pendente — pendente

- **Prévia:** Árvore indica Maranguape com localização pendente e três pendências, além de municípios sem tombamento confirmado na pesquisa.
- **Publicado:** Não há prova dessa organização no catálogo publicado.
- **Ação recomendada:** Preservar pendências; não colocar coordenadas inventadas nem interpretar pesquisa inconclusiva como inexistência de bem.
- **Como validar:** Cada bem confirmado deve ter fonte e geometria revisada; pendente deve continuar sem falso ponto exato.
- **Evidência desta execução:** previa-arvore.txt; previa-conexoes.txt
- **Natureza:** evidência / dados

### C64 · Busca por cidade — presente

- **Prévia:** Caucaia retorna município e localidades.
- **Publicado:** Caucaia retornou município CE IBGE 2303709, localidade e Caucaia do Alto SP.
- **Ação recomendada:** Não repetir o diagnóstico antigo de busca sem resultados. Ampliar amostra antes de certificar toda a busca.
- **Como validar:** Testar nomes com acentos, homônimos, projeto, arquivo e coordenadas; manter origem clara.
- **Evidência desta execução:** previa-busca.txt; publicado-busca.txt
- **Natureza:** interface

### C65 · Repetição de mundos no zoom mínimo — falha

- **Prévia:** Após afastamentos, mantém uma representação mundial sem repetição horizontal visível.
- **Publicado:** Após cinco afastamentos, a captura mostra vários mundos repetidos e grandes faixas vazias.
- **Ação recomendada:** Ajustar zoom mínimo dinâmico, wrapping e limites de navegação mundiais, sem restringir ao Brasil.
- **Como validar:** Testar telas de larguras distintas, afastar e arrastar entre continentes; não repetir nem bloquear outros países.
- **Evidência desta execução:** previa-mundo.jpg; publicado-mundo.jpg
- **Natureza:** mapa / renderização

### C66 · Projetos no mapa geral — diferença

- **Prévia:** Botão Abrir Projetos e retorno contextual incluindo projectId e aba de origem.
- **Publicado:** Lista Meus Projetos abre o workspace; Ver no mapa geral aponta para / sem parâmetro de contexto nessa tela.
- **Ação recomendada:** Restaurar seleção geográfica e retorno ao projeto/aba de origem; não confundir empreendimentos IPHAN com projetos internos.
- **Como validar:** Ir do projeto ao mapa geral, selecionar interesse e voltar ao mesmo projeto e aba.
- **Evidência desta execução:** previa-informacoes.txt; publicado-informacoes.txt; mapa inicial observado
- **Natureza:** interface

### C67 · Limpar mapa e consulta IPHAN — presente

- **Prévia:** Limpar mapa e Consultar sítios IPHAN presentes.
- **Publicado:** Ambos os controles continuam presentes no publicado; não foram removidos.
- **Ação recomendada:** Testar desligamento/religamento em QA, pois limpar pode persistir preferências. Não foi acionado nesta auditoria.
- **Como validar:** Ligar projeto, IBGE e IPHAN, limpar e reativar; só o fundo deve permanecer após limpar.
- **Evidência desta execução:** publicado-busca.txt; previa-busca.txt
- **Natureza:** interface

### C68 · Rodapé informativo no mapa inicial — diferença

- **Prévia:** Interface da prévia sem a caixa permanente de modo e orientação para workspace.
- **Publicado:** Publicado mostra Modo 2D, Visão Global, selecionados e instrução para abrir workspace.
- **Ação recomendada:** Reavaliar e recolher informação secundária conforme a preferência de espaço de mapa.
- **Como validar:** Conferir que seleção, escala e ajuda continuam acessíveis sem cobrir o mapa.
- **Evidência desta execução:** publicado-busca.txt; previa-busca.txt
- **Natureza:** interface

### C69 · CECAV, relevo derivado e atualização automática — pendente

- **Prévia:** Entradas no catálogo não comprovam execução de atualização periódica.
- **Publicado:** CECAV está cadastrado; não foi testada atualização agendada nem inventário completo.
- **Ação recomendada:** Conferir fonte atual, tarefa de 30 dias quando aplicável, logs e verificação de mudanças; não confundir cache com atualização oficial.
- **Como validar:** Executar rotina em homologação, registrar versão/hash/fonte/data e restaurar anterior se a nova falhar.
- **Evidência desta execução:** previa-conexoes.txt; publicado-conexoes.txt
- **Natureza:** agendamento / dados a confirmar

### C70 · Ficha de sítio, tipologia, acervo e cruzamentos — pendente

- **Prévia:** Camadas de recortes e históricos existem no projeto da prévia.
- **Publicado:** Consulta IPHAN está presente, mas ficha completa, tipologia confirmada e cruzamento com AII não foram executados neste projeto distinto.
- **Ação recomendada:** Testar com fonte oficial e guardar afirmações confirmadas com fonte; não inferir migração pela ausência de dados de outro lote.
- **Como validar:** Clicar sítio conhecido, conferir nome/código/classificação/síntese, cruzar geometria em QA e citar origem da tipologia.
- **Evidência desta execução:** previa-mapa.txt; publicado-mapa.txt
- **Natureza:** dados / consulta a testar

### C71 · 3D, medição, acessibilidade e desempenho — pendente

- **Prévia:** Controles 2D/3D, medição e arraste aparecem.
- **Publicado:** Controles equivalentes aparecem; marcadores têm nome genérico Marker e desenho apresenta rótulos em inglês.
- **Ação recomendada:** Testar jornadas próprias e nomes acessíveis; não certificar 3D ou acessibilidade integral por captura de tela.
- **Como validar:** Navegação por teclado, foco, leitores, mapa 3D com fontes compatíveis e carga grande em QA.
- **Evidência desta execução:** publicado-mapa.txt; publicado-busca.txt; previa-busca.txt
- **Natureza:** testes adicionais


## Integração e publicação

### C72 · Branches e produto publicado não são a mesma coisa — diferença

- **Prévia:** Trabalho recente está em codex/informacoes-projeto-previa, commit remoto be60ee3; checkout local aa939bd.
- **Publicado:** Branch candidata feat/deploy-login-proprio aponta a 956d812; a identidade do build realmente servido não foi comprovada.
- **Ação recomendada:** Identificar SHA do build e imagem/serviço em execução antes de comparar migrações. Não fazer merge automático.
- **Como validar:** Expor metadado atual confiável e confrontar SHA, build e artefato implantado.
- **Evidência desta execução:** ls-remote desta execução; GitHub consultado
- **Natureza:** entrega / infraestrutura

### C73 · Migrações Drizzle efetivamente aplicadas — pendente

- **Prévia:** Checkout local tem journal até 0014; prévia também usa JSON/localStorage.
- **Publicado:** Branch candidata contém journal 0000–0025; existem migrations de produtos, conexões, acervo, marcas e plantas. Isso não prova aplicação na VPS.
- **Ação recomendada:** Ler journal real de migração e schema no banco, sem executar db:push como diagnóstico.
- **Como validar:** Comparar histórico aplicado, tabelas, índices e permissões com o SHA implantado; ensaiar backup e rollback antes de alterar.
- **Evidência desta execução:** drizzle/meta/_journal.json da branch; package.json
- **Natureza:** banco a confirmar

### C74 · Portabilidade e segurança do protótipo — limite da prévia

- **Prévia:** Vite injeta módulos de prévia; backend local e comandos de ensaio dependem do projeto 11 e de arquivos locais.
- **Publicado:** Publicado usa rotas e persistência próprias. Não é seguro substituí-lo pela pasta da prévia.
- **Ação recomendada:** Portar funcionalidades para módulos do aplicativo, validar contratos, permissões, armazenamento e logs; remover dependências da máquina pessoal.
- **Como validar:** Build e suíte em ambiente limpo; segundo projeto, dois papéis de usuário, recarga e falhas de serviço testados.
- **Evidência desta execução:** previa-local.config.mts; previa-atena-produtos.mts; código da prévia
- **Natureza:** arquitetura / bloqueador de publicação

## Código, branches e migrações

- Repositório: https://github.com/jandersontameirao-svg/portal_geoespacial_arqueo
- Branches observadas em leitura: Geoportal 03233fef; codex/previa-geoportal bb1391da; codex/informacoes-projeto-previa be60ee30; feat/deploy-login-proprio 956d812d; integra/comparativo-2026-12-02 550a16d0. Há outras branches; estes nomes não comprovam qual está servido.
- ProjectDetail.tsx da candidata de deploy tem Configurações sem ação (linhas 208–212) e abas estudio/plantas. O botão sem efeito foi observado na interface atual.
- Plantas.tsx da candidata usa studioPlants.list/save/implant e o tipo shared/plant. O arquivo consultado não contém o painel ampliado de imagens e o snapshot geográfico implementados na prévia.
- Journal candidato possui 26 entradas, de 0000 a 0025. 0020 cria produtos; 0023 trata acervo IPHAN; 0024 marcas; 0025 plantas. Existência de SQL não é prova de execução na VPS.
- studio_plants contém versions JSON. Portanto, ampliar o documento pode exigir validação e compatibilidade do JSON, mesmo que não exija nova coluna. O desenho definitivo da persistência do cadastro e conhecimento compartilhado ainda requer decisão.
- package.json define db:push como generate + migrate. Não o executar para descobrir o estado do banco.
- Não foi localizado README.md na raiz consultada da branch padrão (404). Isso não impediu a leitura dos arquivos específicos; não é conclusão de que o repositório está indisponível.

## Limites e verificações ainda necessárias

- Comparação atual em 07/12/2026, conta autenticada disponível. Não equivale a testar todas as permissões, todos os projetos, todos os estados ou todos os caminhos de erro.
- Projeto publicado 1 é Lote 02 Leilão 01/2027; projeto 11 da prévia é Lote 12 Angicos–Jaguaruana II–Pecém IV. Diferenças de arquivos, geometrias e contagens são dados de projetos distintos, não prova de perda em migração.
- Não foram criados/excluídos projetos, camadas, produtos, conexões, convites ou geometrias no publicado. Navegação, consulta, chat explicativo e download podem gerar logs normais de acesso.
- Salvar/reabrir/cópias, importações, execução GIS, COG, backups, restauração, agendamento e envio de convites não foram executados no publicado nesta auditoria; receberam testes de aceitação para homologação.
- As duas exportações A3 e uma amostra de grade foram verificadas; isto não certifica ABNT integral, escalas de todas as folhas, acurácia da imagem ou datum dos arquivos de origem.
- Capturas estreitas registram a janela disponível. Não atribuir diferenças visuais exclusivamente ao CSS sem controlar largura e estado; a captura completa de Plantas veio de outra aba, com largura diferente.
- A versão da aplicação em execução, migrações aplicadas, banco, volumes, variáveis e worker exigem acesso autorizado à VPS ou evidência do desenvolvedor. Nenhuma migração foi executada.
- Capturas, PDFs de projeto, conteúdo de camadas e posições geográficas permanecem no pacote local privado. Apenas a especificação textual sem acervo será versionada.

## Critério de liberação

Publicar somente após o desenvolvedor identificar o build/banco reais, integrar as diferenças selecionadas em homologação e executar os testes de aceitação. Esta auditoria não autoriza merge, migração ou deploy. Não foram alterados o código ou os dados de negócio do publicado.

As capturas e PDFs usados como evidência pertencem ao pacote privado da auditoria e não são adicionados ao Git público. Não há geometria, credencial ou acervo arqueológico neste texto.
