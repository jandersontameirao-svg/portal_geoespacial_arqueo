# Empreendimentos IPHAN na AII — 01/12/2026

Operação executada por Codex na prévia, usando a ferramenta existente da Atena (`atena.previewRun`). Nenhuma alteração no publicado. Os dados do projeto ficam no armazenamento privado da prévia e não integram este commit.

## Resultado observado

Projeto local 11: Lote 12 · Angicos–Jaguaruana II–Pecém IV. AII atual: 17 municípios IBGE, camada 12. Nova camada 46: `Empreendimentos IPHAN · AII.geojson`, visível, versão 1.

Consulta oficial: `https://geoserver.iphan.gov.br/geoserver/wfs`, camada `DBGEO:Empreendimentos`, WFS 2.0.0, saída GeoJSON EPSG:4326. Foram recebidas 324 feições candidatas no envelope da AII, em páginas de até 100. A ferramenta verifica total retornado e identificadores repetidos antes de salvar.

O filtro geométrico selecionou 105 feições com interseção em pelo menos um dos municípios da AII. Verificação independente no arquivo persistido: 105 identificadores únicos; nenhuma feição sem interseção; 105 registros com nome e processo preenchidos. Contagem de feições não implica 105 processos distintos nem situação atual do licenciamento.

As geometrias oficiais são preservadas integralmente: selecionar por interseção não significa recortar as linhas na fronteira municipal. O resultado histórico de 57 feições continua preservado, separado da nova camada.

## Reprodução pela API local (TypeScript)

Com a prévia já em execução, use a API do servidor para manter o estado em memória e o arquivo persistido sincronizados. Não importe o módulo de armazenamento em outro processo para gravar enquanto o servidor estiver ativo.

```typescript
const response = await fetch("http://127.0.0.1:46178/api/trpc/atena.previewRun", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ json: {
    projectId: 11,
    text: "Criar camada de todos os empreendimentos do IPHAN que intersectam os municípios da AII",
  } }),
});
const payload = await response.json();
if (!response.ok || payload.error) throw new Error("Cruzamento indisponível");
console.log(payload.result.data.json);
```

O procedimento está implementado em `preview/previa-local-fluxos.mts`, função `identifyIphanDevelopments`. Nova execução atualiza a camada corrente; a disponibilidade e a contagem dependem da fonte oficial na data da consulta. O dado não é um inventário de empreendimentos ausentes da base do IPHAN.

Conferência visual realizada em Mapa & Análise → Resultados: camada disponível para Ver no mapa, Abrir no Estúdio e Baixar dados. Endereço local desta execução: `/projects/11?tab=map&painel=resultados&camada=46`.
