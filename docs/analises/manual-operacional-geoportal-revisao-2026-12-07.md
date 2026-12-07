# Manual operacional do Geoportal — versão para revisão

Preparado por Codex em 07/12/2026 a pedido de Janderson. **29 registros para revisão**, consolidados da conversa e da implementação local. A revisão confirma a transcrição das decisões; não certifica disponibilidade no publicado.

## Como usar

Cada registro distingue regra aprovada, procedimento observado e pendência. Conferir contexto, fonte e limites antes de marcar como revisado. A área Ensinar a Atena continua local ao navegador; consulta automática e persistência no servidor são pendentes. Nenhum conteúdo deste manual concede permissões, executa ferramentas ou altera o publicado. Não contém geometrias, fichas de sítios, processos individuais ou acervo.

O arquivo `config/atena/manual-geoportal-revisao-v1.json` alimenta o botão Importar manual para revisão. A importação acrescenta somente IDs ausentes e preserva registros já editados; reimportar não sobrescreve revisões.

## 1. Folha e orientação padrão

**ID:** manual-v1-folha · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Criar novos mapas e atlas em A3 paisagem. Permitir A4, A2, A1, A0 e orientação retrato ou paisagem quando compatíveis com o produto. Usar nomes dos formatos na interface. Não alterar o papel de produtos já salvos ao mudar o padrão.

**Como proceder:** Escolher modelo, conferir folha/orientação, ajustar enquadramento e salvar. Ao trocar formato, conferir que legenda, norte, mapas de situação e logos continuam dentro da folha.

**Limites:** Aprovação posterior de A3 paisagem prevalece sobre os ensaios iniciais A2; Plantas atualmente oferece A3 e A4.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

## 2. Escala cartográfica e conferência do PDF

**ID:** manual-v1-escala · **Natureza:** Regra aprovada · **Revisão:** a revisar.

A escala decorre do enquadramento geográfico e da dimensão física do quadro. Aproximar feições altera a escala; aumentar o zoom da folha apenas muda a visualização do editor. Exibir escala numérica e gráfica coerentes.

**Como proceder:** Exportar PDF, conferir formato e medir um intervalo de coordenadas: denominador = distância no terreno em metros / distância no PDF em metros. Imprimir em 100%, sem ajustar à página.

**Limites:** A conferência vale para o arquivo efetivamente exportado; o rótulo de escala na tela, sozinho, não prova exatidão.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-raster/angicos/prancha.mts; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

## 3. Atlas linear: ADA e escala inicial 1:4.500

**ID:** manual-v1-atlas · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Em empreendimentos lineares, começar em A3 paisagem a 1:4.500, com foco na ADA, mantendo escala ajustável. A AII é contexto e não deve definir sozinha a extensão de todas as folhas de detalhe.

**Como proceder:** Selecionar eixo e ADA corretos, configurar sobreposição e grade, gerar índice e folhas ao longo do corredor. Conferir início, meio e fim, continuidade, cobertura da ADA e escala.

**Limites:** Quantidade de folhas depende do eixo e dos quadros. A exportação integral de atlas extensos precisa de teste próprio; não extrapolar a validação de uma folha.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-layout.mts; previa-raster/angicos/prancha.mts. Versão preliminar para revisão de Janderson.

## 4. Mapas de situação: Brasil e região

**ID:** manual-v1-situacao · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Usar dois mapas de situação como padrão dos novos mapas e atlas: Brasil e região do empreendimento. Manter opção de ajuste. Preservar o padrão visual aprovado desses dois quadros.

**Como proceder:** Escolher o quadro principal, nacional ou regional para enquadrar suas feições. Ajustar base e camadas por quadro quando a ferramenta suportar; salvar o produto e conferir os três mapas no arquivo exportado.

**Limites:** Mover ou redimensionar o quadro na folha é diferente de aproximar ou arrastar suas feições.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-layout.mts. Versão preliminar para revisão de Janderson.

## 5. Elementos técnicos e referência espacial

**ID:** manual-v1-elementos · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Incluir legenda, norte, escala, referências espaciais e fontes. Adotar SIRGAS 2000; definir fuso UTM, hemisfério e unidades conforme a localização e a operação, sem fixar a zona da LT Angicos para todo o Brasil.

**Como proceder:** Conferir títulos, grade, rótulos, orientação, fontes, data, autoria e posição dos elementos. Verificar a norma e a especificação técnica efetivamente aplicáveis ao produto.

**Limites:** SIRGAS 2000 é referência geodésica, não uma certificação ABNT. Não declarar conformidade integral com ABNT apenas pela aparência da prancha.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Diretrizes cartográficas da conversa; previa-raster/angicos/prancha.mts. Versão preliminar para revisão de Janderson.

## 6. Biblioteca de modelos e produtos

**ID:** manual-v1-modelos · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Manter mapas e atlas do projeto disponíveis para abrir, editar, salvar, duplicar e exportar, inclusive os criados pela Atena. Separar modelo reutilizável de produto salvo. A biblioteca deve poder crescer.

**Como proceder:** Selecionar modelo por finalidade, verificar camadas necessárias e montar produto com dados do projeto. Para preservar original, usar Salvar como novo/cópia. Reabrir original e cópia para conferir.

**Limites:** Salvar como modelo reutilizável foi aprovado como necessidade; sua implementação ainda precisa ser concluída. Não inventar dados ausentes para completar um modelo.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

## 7. Edição visual da prancha

**ID:** manual-v1-edicao · **Natureza:** Procedimento observado na prévia · **Revisão:** a revisar.

Usar seleção múltipla, guias e distribuição com espaçamento igual para organizar elementos, mantendo tudo dentro da folha.

**Como proceder:** Ativar Editar elementos; selecionar vários com Shift + clique; abrir Configurar folha → Seleção e distribuição. Selecionar ao menos três para distribuir horizontal ou verticalmente. Usar desfazer/refazer e salvar antes de exportar.

**Limites:** A paridade dessas ferramentas no publicado depende de teste da revisão implantada; observação na prévia não certifica produção.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; comparação visual de 07/12/2026. Versão preliminar para revisão de Janderson.

## 8. Simbologia por produto e mapas-base

**ID:** manual-v1-simbologia · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Permitir selecionar o mapa-base de cada produto/quadro. Editar contorno e preenchimento separadamente, com espessura e transparência; linhas com cor/espessura, pontos com cor/tamanho/símbolo.

**Como proceder:** Definir estilo no contexto do produto, salvar, reabrir e conferir o mapa e a legenda no PDF. Diferenciar visibilidade e estilo do produto dos padrões compartilhados da camada.

**Limites:** Não alterar outros mapas aprovados ao editar uma prancha. Base remota indisponível não deve ser substituída silenciosamente por conteúdo fictício.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-produtos.tsx; previa-layout.mts. Versão preliminar para revisão de Janderson.

## 9. ADA, AID e AII: parâmetros e origem

**ID:** manual-v1-influencia · **Natureza:** Regra aprovada com parâmetro a conferir · **Revisão:** a revisar.

Diretriz inicial da LT Angicos: ADA de 30 m para cada lado do eixo; AID de 250 m para cada lado da linha; AII formada pelos municípios inteiros do IBGE interceptados. Distâncias precisam ser explícitas e ajustáveis conforme o projeto.

**Como proceder:** Resolver o eixo atualizado, conferir CRS/unidades, apresentar o plano e gerar resultados persistidos com parâmetros e procedência. Verificar geometrias e municípios resultantes antes de usar no atlas.

**Limites:** Foi observado formulário calculando AID a partir da ADA. Isso difere de 250 m a partir do eixo; não tratar as duas medidas como equivalentes. Confirmar a referência antes de executar.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedido de ADA/AID/AII da conversa; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

## 10. Municípios e estados: fonte IBGE e nomes

**ID:** manual-v1-ibge · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Usar malhas oficiais do IBGE com códigos e nomes oficiais dos municípios. No mapa inicial, oferecer municípios brasileiros; no projeto, priorizar os municípios onde o empreendimento está.

**Como proceder:** Registrar edição/fonte, mostrar rótulos em zoom adequado e conferir nomes no mapa 2D e na prancha. Na AII, preservar os nomes e códigos dos municípios.

**Limites:** Evitar carregar geometrias e rótulos nacionais detalhados sem controle de escala, recorte e desempenho.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-ibge-dados.mts; previa-ibge.tsx. Versão preliminar para revisão de Janderson.

## 11. Conexões e árvore de camadas

**ID:** manual-v1-fontes · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Organizar fontes em Gestão e Conexões e apresentar grupos por instituição/tema, com subcamadas que possam ser ligadas e desligadas. Descobrir subcamadas pelo serviço quando disponível.

**Como proceder:** Cadastrar endereço/tipo, consultar capacidades, mostrar cobertura, procedência e disponibilidade. Selecionar somente subcamadas necessárias. Diferenciar fonte cadastrada de serviço disponível e camada ativa.

**Limites:** WMS fornece imagem; cruzamentos e atributos dependem de WFS, ArcGIS REST ou vetor validado. Não presumir capacidade analítica de uma imagem.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-conexoes.tsx; previa-local.config.mts. Versão preliminar para revisão de Janderson.

## 12. Patrimônio estadual e municipal: cobertura

**ID:** manual-v1-patrimonio · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Agrupar patrimônio cultural estadual e identificar claramente quando a base cobrir somente a capital ou outro município. No recorte do projeto, separar bens por município e esfera de proteção.

**Como proceder:** Confirmar fonte oficial, cobertura e instrumento de proteção. Exibir dados ao clicar e opções de visibilidade por grupo. Distinguir bem tombado, inventariado e manifestação imaterial.

**Limites:** Não apresentar cobertura municipal como estadual nem inventário como tombamento. Não concluir relação completa apenas pelo mapa disponível.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de patrimônio cultural estadual e bens por município nesta conversa. Versão preliminar para revisão de Janderson.

## 13. Sítios arqueológicos: ficha ao clicar

**ID:** manual-v1-iphan-sitios · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Em todos os sítios, no mapa inicial e no projeto, mostrar nome, código IPHAN, classificação e síntese disponíveis, com fonte. A janela pode incluir outros dados oficiais pertinentes.

**Como proceder:** Consultar a camada/ficha e preencher somente o que estiver presente. Para tipologia, conferir ficha oficial pelo código no SICG/CNSA antes de registrar como confirmada.

**Limites:** Classificação cadastral, síntese e tipologia são campos distintos. Quando a tipologia não puder ser confirmada, declarar Não confirmada; não deduzir pelo nome.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de informações dos sítios e consulta SICG/CNSA nesta conversa. Versão preliminar para revisão de Janderson.

## 14. Acervo da Atena: fonte, confirmação e alcance

**ID:** manual-v1-iphan-acervo · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Guardar conhecimento confirmado dos sítios com fonte e data para consultas futuras. Separar dados oficiais, tipologia confirmada, inferência e observações do usuário.

**Como proceder:** Registrar código estável do sítio, campo confirmado, valor, fonte e data; manter atualização rastreável e acesso compatível com os dados. Distinguir conhecimento geral de dados de projeto.

**Limites:** Acervo global e recuperação automática ainda precisam de integração/validação; o cadastro local Ensinar a Atena não equivale a uma base oficial atualizada.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos sobre acervo global da Atena; AtenaKnowledgePreview.tsx. Versão preliminar para revisão de Janderson.

## 15. Empreendimentos IPHAN na AII

**ID:** manual-v1-empreendimentos · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Para identificar licenciamentos/empreendimentos na AII, usar a camada de empreendimentos do IPHAN, não a lista de projetos internos. Preservar nome e número do processo IPHAN.

**Como proceder:** Cruzar geometrias da fonte com a AII atual e guardar fonte, data e parâmetros. Ao clicar, mostrar nome e processo; nas tabelas/planilhas, manter o número completo como texto.

**Limites:** Não fixar contagens históricas na regra: 57 ou 105 pertencem a consultas e recortes anteriores e devem ser recalculados para a base e a geometria atuais.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de empreendimentos IPHAN e processos nesta conversa; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

## 16. Recortes de consulta e cruzamentos

**ID:** manual-v1-recortes · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Usar o recorte explicitado no pedido. AII por municípios, ADA/AID e faixa de 25 km do eixo são recortes diferentes.

**Como proceder:** Antes do cruzamento, informar qual geometria será usada e quais camadas participarão. Para faixa de sítios de 25 km, medir a partir do eixo. Para relação municipal da AII, usar todos os municípios indicados.

**Limites:** Não transferir automaticamente uma escolha de recorte da planilha para todo o Geoportal. Separar inclusões e sobreposições para não duplicar contagens.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de sítios até 25 km e planilha por todos os municípios da AII. Versão preliminar para revisão de Janderson.

## 17. Atena: conhecimento e ferramentas reais

**ID:** manual-v1-atena · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Atena deve atuar no aplicativo inteiro, resolver o contexto do projeto e utilizar as ferramentas disponíveis. Conhecer um procedimento não concede permissão nem prova que sua ferramenta esteja integrada.

**Como proceder:** Interpretar pedido, resolver projeto/camadas, apresentar parâmetros e plano quando necessário, executar ferramenta autorizada, verificar resultado, salvar produto e oferecer abertura no mapa/Estúdio.

**Limites:** Usar linguagem natural sem exigir código/SQL do usuário. Informar bloqueios específicos. Não declarar ação concluída só porque foi descrita no chat.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de autonomia da Atena; previa-local-fluxos.mts. Versão preliminar para revisão de Janderson.

## 18. Navegação e organização do projeto

**ID:** manual-v1-contexto · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Concentrar informações, membros e histórico em Gerenciar projeto. Manter Arquivos, Mapa & Análise, Mapas e Atlas e Estúdio de Plantas como áreas de trabalho. Convites devem partir dos membros do projeto.

**Como proceder:** Manter projeto e produto ao navegar, permitir voltar ao mapa geral e retornar ao projeto. Priorizar projetos acessados recentemente pelo usuário.

**Limites:** Ferramentas deve expandir dentro da barra lateral na prévia; mudanças de apresentação não comprovam ausência de funcionalidades no publicado.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-local.config.mts; decisões de navegação nesta conversa. Versão preliminar para revisão de Janderson.

## 19. Informações do projeto e cadastro incompleto

**ID:** manual-v1-cadastro · **Natureza:** Procedimento observado na prévia · **Revisão:** a revisar.

Cadastrar identificação, cliente, logos, estudo/fase, responsável, processo IPHAN, referência espacial e fontes. Permitir salvar mesmo incompleto e destacar pendências em laranja.

**Como proceder:** Usar Gerenciar projeto → Informações; preencher o que estiver disponível, salvar e reabrir. O lembrete deve listar pendências. Se algo não se aplicar, registrar isso explicitamente.

**Limites:** Hoje o cadastro é local ao navegador. A aplicação automática aos novos produtos e persistência no servidor ainda precisam ser integradas; produtos aprovados não são reescritos.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: client/src/components/ProjectInformationPreview.tsx. Versão preliminar para revisão de Janderson.

## 20. Logos da empresa e do cliente

**ID:** manual-v1-logos · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Permitir selecionar empresa do grupo e cliente, carregar, substituir ou remover logos, com proporção preservada e transparência quando houver.

**Como proceder:** Cadastrar marcas do projeto. Em cada produto, ajustar ou ocultar quando necessário. Na prévia de Plantas, Adicionar logos do projeto importa as imagens salvas no cadastro para posicionamento na folha.

**Limites:** Trocar logo do projeto não deve modificar silenciosamente pranchas aprovadas. No Estúdio Cartográfico, não presumir herança automática do novo cadastro enquanto a integração estiver pendente.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: ProjectInformationPreview.tsx; previa-produtos.tsx; previa-plantas.tsx. Versão preliminar para revisão de Janderson.

## 21. Plantas: camadas de organização

**ID:** manual-v1-plantas · **Natureza:** Procedimento observado na prévia · **Revisão:** a revisar.

Organizar desenhos, imagens e logos em camadas nomeadas, com opção de ligar e desligar. Nesta ferramenta, criar camada significa criar uma camada de organização da planta.

**Como proceder:** Informar nome em Camadas da planta → Adicionar camada; selecionar essa camada ao inserir elementos ou imagens; salvar versão e conferir visibilidade após reabrir.

**Limites:** Camada de organização não é importação automática de uma camada GIS do projeto. Não afirmar suporte a DWG/DXF apenas porque existe um link Arquivos CAD.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts. Versão preliminar para revisão de Janderson.

## 22. Plantas: imagens, posição e exportação

**ID:** manual-v1-plantas-imagens · **Natureza:** Procedimento observado na prévia · **Revisão:** a revisar.

Adicionar PNG, JPEG ou WebP de até 4 MB, com limites internos de imagem. Posicionar imagens e logos por arraste ou campos X/Y/largura/altura em milímetros; ajustar opacidade e camada.

**Como proceder:** Selecionar a imagem, ajustar posição/tamanho, salvar versão e reabrir. Exportar SVG e conferir imagem embutida e posição. No ensaio, uma logo foi preservada em X=260 mm e Y=260 mm.

**Limites:** Dimensões físicas da imagem não alteram a escala do desenho. Imagens não viram geometrias GIS. Exportação direta da planta em PDF ainda não foi implementada nesta etapa.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts; ensaio de 07/12/2026. Versão preliminar para revisão de Janderson.

## 23. Plantas: implantação UTM no mapa

**ID:** manual-v1-implantacao · **Natureza:** Procedimento existente a validar por projeto · **Revisão:** a revisar.

Manter desenho local separado de implantação georreferenciada. Para enviar uma planta ao mapa, definir origem, fuso, hemisfério, rotação e unidade corretamente em SIRGAS 2000.

**Como proceder:** Conferir os parâmetros, salvar a versão e usar Enviar versão ao mapa. Verificar a posição resultante contra referência independente antes de considerar a implantação correta.

**Limites:** Valores iniciais são exemplos da interface, não coordenadas oficiais do empreendimento. Não exportar logos/imagens como perímetros de implantação.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-plantas.tsx; previa-plantas.mts. Versão preliminar para revisão de Janderson.

## 24. Exportação de vetores e preservação de atributos

**ID:** manual-v1-exportacao · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Oferecer arquivo original e formatos compatíveis como Shapefile ZIP, KML e GeoJSON; GPX conforme suporte e geometria. Preservar nomes, códigos e processos IPHAN.

**Como proceder:** Escolher formato, baixar e reabrir em GIS independente; conferir CRS, feições, atributos, acentos e arquivos auxiliares do Shapefile.

**Limites:** Um formato desejado não é automaticamente suportado. Se indisponível ou incompatível, informar o limite em vez de gerar arquivo com extensão enganosa.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: previa-exportar-vetor.mts; pedidos de formatos nesta conversa. Versão preliminar para revisão de Janderson.

## 25. GeoTIFF e COG: processamento real

**ID:** manual-v1-raster · **Natureza:** Fluxo aprovado com disponibilidade a conferir · **Revisão:** a revisar.

Importar GeoTIFF, validar referência e extensão, processar COG e usar raster georreferenciado nos mapas/atlas. Guardar TIFF original não equivale a gerar COG.

**Como proceder:** Verificar worker/adaptador, executar ingestão, conferir estado, raster/tiles, CRS, escala e uso no arquivo exportado.

**Limites:** Indisponibilidade do worker foi observada no publicado em 02/12; isso não certifica o estado atual nem prova migração de banco faltante.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Auditoria de 02/12/2026; previa-local-raster.mts. Versão preliminar para revisão de Janderson.

## 26. Relevo, uso do solo e cavidades

**ID:** manual-v1-fontes-tematicas · **Natureza:** Diretrizes aprovadas com disponibilidade a verificar · **Revisão:** a revisar.

Foram solicitados Copernicus GLO-30 para relevo, elevação, declividade e curvas; MapBiomas para uso/cobertura; base oficial CECAV para cavidades; além de fontes fundiárias e elétricas.

**Como proceder:** Identificar origem, edição, cobertura, licença e método de derivação. Para CECAV, priorizar conexão; se necessário usar download oficial e atualização de 30 dias, com verificação da edição.

**Limites:** Estas solicitações não comprovam cobertura nacional, funcionamento contínuo ou atualização agendada. Relevo sombreado, declividade e curvas são produtos distintos e precisam de validação própria.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos de bases temáticas nesta conversa; relatório comparativo de 02/12/2026. Versão preliminar para revisão de Janderson.

## 27. Limpar mapa e navegação mundial

**ID:** manual-v1-limpar · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Limpar mapa deve deixar apenas o fundo, sem apagar arquivos, projetos ou produtos. Permitir religar camadas. O mapa mundial não deve repetir vários mundos ao afastar nem ficar restrito ao Brasil.

**Como proceder:** Desligar seleções, IBGE, conexões e sobreposições pessoais; conferir mapa-base e reativação. No zoom mínimo, manter uma visualização mundial única.

**Limites:** A limpeza deve respeitar preferências por usuário; não usar uma alteração global compartilhada para limpar apenas a visualização pessoal.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Pedidos Limpar mapa e mundo sem repetição; auditoria de 02/12/2026. Versão preliminar para revisão de Janderson.

## 28. Prévia, publicado e rastreabilidade

**ID:** manual-v1-entrega · **Natureza:** Regra aprovada · **Revisão:** a revisar.

Validar mudanças na prévia antes de alterar o publicado. Registrar mudanças em commits e envio ao repositório, identificando trabalho do Codex e explicando processos no código/documentação.

**Como proceder:** Testar fluxo real, salvar/reabrir/exportar, registrar limites e evidências. Preservar alterações de terceiros. Implantação, merge e migração exigem escopo próprio; não inferir migração faltante só por diferença visual.

**Limites:** Não versionar credenciais, dados sensíveis ou acervo arqueológico no repositório público. Publicar regras gerais não significa publicar dados dos projetos.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: Instruções de commit/push e revisão antes de publicar nesta conversa. Versão preliminar para revisão de Janderson.

## 29. Ensinar a Atena: revisão e integração pendente

**ID:** manual-v1-revisao · **Natureza:** Limite técnico atual · **Revisão:** a revisar.

Esta área prepara orientações e conhecimento para revisão. O conteúdo cadastrado fica neste navegador; o modelo não foi treinado e ainda não consulta automaticamente os registros ao responder.

**Como proceder:** Revisar título, conteúdo, fonte, categoria e ressalvas; marcar revisão e salvar. Para implantação futura, adicionar persistência no servidor, escopo/permissões, recuperação de contexto e testes com ferramentas reais.

**Limites:** Conhecimento não substitui validação espacial, fonte oficial, permissão ou implementação. Não transformar sugestões ou exemplos históricos em regras globais.

**Procedência:** Conversa de construção do Geoportal, consolidada por Codex em 07/12/2026. Referência: client/src/components/AtenaKnowledgePreview.tsx. Versão preliminar para revisão de Janderson.

