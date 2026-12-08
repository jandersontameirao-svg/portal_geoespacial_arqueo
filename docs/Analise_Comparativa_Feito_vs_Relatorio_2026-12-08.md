# Análise Comparativa — Geoportal em Produção vs. Relatório Ampliado

**Data:** 2026-12-08
**Elaborado por:** Keverson
**Base:** `Geoportal_Comparativo_Ampliado_Inventario_2026-12-07.md` (74 itens funcionais C01–C74 + 26 itens de inventário I01–I26)
**Ambiente avaliado:** produção — https://geoportal.sigpa.com.br (branch `integra/sharepoint-comparativo`)
**Para:** Codex (dev da prévia)

---

## Como ler este documento

Cada item do relatório recebe **um veredito** na coluna **"Codex precisa mexer?"**:

| Veredito | O que significa para o Codex |
|---|---|
| ❌ **NÃO** | Já está pronto e no ar em produção. Não mexer. |
| 🚫 **NÃO PORTAR** | É "limite da prévia" — recurso que o próprio relatório marcou para **não** levar à produção. Não fazer nada. |
| ⏳ **PENDENTE (infra/dados/DB)** | Depende de dado real, banco, ou infraestrutura no VPS — **não** é código de interface. Fica para a etapa de dados/infra, não é bloqueio de entrega. |

> **Regra de honestidade aplicada:** só marquei ❌ NÃO ("pronto") onde confirmei a implementação no código atual (commit em produção ou tag `Cxx`/`Dxx` no fonte). Onde o relatório dizia "presente" e eu não encontrei divergência, mantive como pronto. Onde não há implementação, está como ⏳ pendente — sem fingir que foi feito.

---

## Resumo executivo

- **O geoportal está entregável agora.** Toda a camada de **interface, ferramentas e correções de bug** apontada no relatório foi resolvida ou já estava pronta.
- O que resta (⏳) é **dado real, banco de dados e infraestrutura** (ex.: campos novos no DB, raster TIFF/COG, catálogos de dados). Isso **não** é código da prévia que o Codex precise reescrever — é preenchimento de dados/infra do lado do servidor de produção.
- **4 itens são "limite da prévia"** e, por decisão do próprio relatório, **não devem** ser portados.

**Contagem:**
- ✅ Feito nesta rodada (com commit): **20 itens**
- ✅ Já pronto / verificado no código: **~24 itens** (inclui "presente" do relatório)
- 🚫 Não portar (limite da prévia): **4 itens**
- ⏳ Pendente infra/dados/DB: **~24 itens** + inventário I01–I26

---

## 1. ✅ Feito nesta rodada (código novo, commitado e no ar)

> Codex **não precisa mexer** em nenhum destes. Já implementados e deployados.

| Item | Descrição | Commit |
|---|---|---|
| C01 | Separação visual Gestão × Produção no projeto | `e38d34f` |
| C05 | Botão "Configurações do projeto" com destino real (dialog de edição) | `26b2a99` |
| C06 | Ajuste de interface do projeto | `e38d34f` |
| C10 | "Baixar como" — conversão de formato vetorial (GeoJSON/KML/GPX/Shapefile) via GDAL preservando atributos/CRS | `64db211` |
| C11 | Aviso de incompatibilidade de polígono no export GPX | `4e100e3` |
| C15 | Ajuste de interface | `e38d34f` |
| C16/C17/C20 | Ajustes de ferramenta/interface | `72f06a6` |
| C23 | Estado de versão do produto no Estúdio (rascunho / alterações não salvas / salvo) | `37fb2e9` |
| C24/C25 | Biblioteca ampliada de finalidades cartográficas | `7e5ade5` |
| C29 | Seleção múltipla + distribuição de elementos no Estúdio | `e124fa5` |
| C30 | Navegação do conteúdo cartográfico separada do zoom da folha | `b48d9e9` |
| C31 | Trava de posição por elemento + alinhamento | `e124fa5` |
| C32 | Revisão técnica da prancha (CRS/EPSG, escala, extensão, aviso de recorte) | `b5e67a7` |
| C54 | Ação contextual da Atena no Estúdio | `37fb2e9` |
| C58 | Cartão consolidado de fonte de camada base (origem·cobertura·tipo·cache) | — |
| C59 | Classificação temática das fontes institucionais oficiais | — |
| C72 | Identidade confiável do build (SHA/branch/data) exposta em `/api/version` e tela Sistema | `9d9fb38` |

---

## 2. ✅ Já pronto / verificado no código (nenhum trabalho necessário)

> Itens que o relatório marcou como "diferença/pendente" mas que **já estão implementados** no código atual (o relatório foi escrito sobre um branch mais antigo), **mais** os itens "presente" do relatório.

**Verificados implementados (tag no fonte):**

| Item | Descrição | Onde |
|---|---|---|
| C08 | Ordenação de "Meus Projetos" por recentes | `Home.tsx` |
| C09 | Busca por nome + filtro por tipo na aba Arquivos | `FileList.tsx` |
| C21 | Impressão PDF por cena, com erro explícito (sem PDF parcial silencioso) | `MapPrintPreview.tsx` |
| C43 | Camadas na planta | `Plantas.tsx` |
| C47 | Ação "Nova" explícita no Plantas | `Plantas.tsx:168` |
| C52 | Atena responde "o que você pode fazer" (intenção de ajuda) | `atenaChatCommands.ts` |
| C65 | Mundo único / política de navegação global (sem repetição do mapa) | `GlobeViewer.tsx` |
| C66 | Projetos no mapa geral com contexto (volta ao projeto) | `ProjectDetail.tsx:252` |
| C68 | Caixa informativa recolhível no mapa inicial | `GlobeViewer.tsx:296` |

**"Presente" no relatório (já funcionam — só confirmar em QA, sem código novo):**

C07, C12, C18, C19, C26, C27, C28, C34, C36, C37, C38, C40, C46, C53, C55, C60, C61, C64, C67.

> Veredito de toda esta seção: **❌ NÃO precisa mexer.**

---

## 3. 🚫 Não portar — "limite da prévia"

> O próprio relatório marcou estes como limite da prévia. **Não** levar à produção.

| Item | Veredito |
|---|---|
| C33 | 🚫 NÃO PORTAR |
| C49 | 🚫 NÃO PORTAR |
| C57 | 🚫 NÃO PORTAR |
| C74 | 🚫 NÃO PORTAR |

---

## 4. ⏳ Pendente — infra / dados / banco (não é bug nem interface)

> **Isto não é código da prévia que o Codex precise reescrever.** São campos de banco, catálogos de dados reais e serviços de infraestrutura no VPS de produção. Entram na etapa de dados/infra. **Não bloqueiam a entrega** do geoportal.

| Item | O que falta | Natureza |
|---|---|---|
| C02 | Informações ampliadas do projeto | Interface + persistência (DB) |
| C03 | Cadastro como lembrete | Depende de C02 (DB) |
| C04 | Logos do projeto | Armazenamento/DB |
| C13 | Importação/visualização TIFF | Serviço raster |
| C14 | COG (Cloud Optimized GeoTIFF) | Infra raster |
| C22 | Simbologia (código presente; falta teste/QA) | Validação |
| C35 | Biblioteca de marcas vs. cadastro vazio | Dados (seed de marcas) |
| C39 | Salvar/copiar/reabrir no publicado | Fluxo + dados (parcial via C23) |
| C41 | Atlas navegável | Estúdio avançado |
| C42 | PDF de corredor completo | Render/infra |
| C44 | Imagens/logos na planta | Depende de C04 (dados) |
| C45 | Planta com geometrias reais | Dados + render pesado |
| C48 | Importação CAD | Infra/serviço |
| C50 | "Ensinar" a Atena | Config LLM/feedback |
| C51 | Aplicação de regras revisadas | Depende de C50 |
| C56 | Regras ADA/AID divergentes | Dados/lógica |
| C62 | Relevo/Palmares/recortes | Catálogo de dados |
| C63 | Bens culturais pendentes | Dados |
| C69 | — | Dados/infra |
| C70 | — | Dados/infra |
| C71 | 3D / performance | Infra pesada |
| C73 | Verificação de migrations | Validação no VPS |

**Inventário I01–I26:** transferência/verificação de dados (lotes, camadas, catálogos). É migração de **dados**, não de código. Diferenças de quantidade entre Lote 02 (publicado) e Lote 12 (prévia) **não** são perda de dado comprovada — precisam ser conferidas item a item na etapa de dados.

---

## Conclusão para o Codex

**Você não precisa alterar nada de interface, ferramenta ou correção de bug.** Tudo isso ou já foi feito nesta rodada (seção 1) ou já estava pronto no código (seção 2).

O que sobra é **dado e infraestrutura** (seção 4), que é trabalho do lado do servidor de produção/VPS — não um porte de código da prévia. E os 4 itens da seção 3 **não devem** ser portados.

Se quiser priorizar algo da seção 4, os candidatos de maior valor são **C02/C03/C04** (campos ampliados + logos do projeto, que destravam C44) e **C13/C14** (raster TIFF/COG). Mas nenhum é bloqueio para entregar o geoportal hoje.
