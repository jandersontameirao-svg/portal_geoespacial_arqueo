# Conhecimento revisado no atlas da prévia — 07/12/2026

Implementação por Codex, somente na prévia. Não modifica o modelo de IA nem o publicado.

O chat lê registros `revisado` da chave local `geoportal-atena-knowledge-preview-v1` e envia o contexto ao adaptador da prévia. `atlasKnowledge` filtra novamente, extrai somente papel, orientação e escala da seção de orientação e mantém pedidos explícitos acima dos padrões. Conteúdo cadastrado não concede permissões, não fornece URLs de execução nem IDs de geometrias. Conflitos nos padrões impedem inferência silenciosa. A integração está limitada ao fluxo de atlas; não é recuperação geral por LLM.

O plano e a execução informam os títulos consultados e retornam `knowledgeUsed` com ID, fonte e data. O motor de atlas existente continua responsável pela geometria: o foco ADA já é regra desse motor. Portanto, este teste demonstra recuperação de parâmetros e procedência, não que o texto livre redefina o cálculo espacial.

## Verificação

- O usuário reafirmou ADA, A3 paisagem e 1:4.500 neste pedido. Somente o registro correspondente foi marcado como revisado para o ensaio; os outros 29 registros continuam para revisão.
- Pedido no chat: “Crie um atlas do empreendimento seguindo o padrão revisado.”
- Resposta: ADA, A3 paisagem e 1:4.500, citando “Atlas linear: ADA e escala inicial 1:4.500”.
- Confirmação abriu Estúdio com `modelo=corredor`, `papel=A3`, `orientacao=landscape`, `foco=ada`, `escala=4500`.
- Índice e primeira folha de detalhe disponíveis, com 380 detalhes. Foi exportada uma folha, não o atlas inteiro.
- PDF examinado: 420 × 297 mm. Intervalo de 500 m da grade mede 111,111111 mm: denominador calculado 4500,0.
- Cinco verificações determinísticas em `preview/previa-atena-conhecimento.check.mts`: exclusão de não revisados, recuperação de parâmetros, precedência do pedido, conflito e isolamento de pedidos sem atlas.

## Limites

Dados e marcação de revisão continuam locais ao navegador. Em produção será preciso persistência autorizada no servidor, autoria da revisão e escopo por usuário/projeto; não confiar em uma marcação enviada pelo cliente como aprovação autenticada. A prévia também mantém dependências específicas da LT Angicos e não deve ser instalada como backend de produção. O registro do manual que descreve ausência de recuperação é histórico e deve ser revisado à luz desta integração parcial; não foi alterada uma revisão humana silenciosamente.

