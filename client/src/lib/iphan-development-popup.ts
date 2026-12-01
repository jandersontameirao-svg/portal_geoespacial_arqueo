const escape = (value: unknown) => String(value ?? "Não informado pela fonte")
  .replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);

/** Codex: display published attributes safely; never infer licensing status. */
export function iphanDevelopmentPopup(properties: Record<string, unknown> | null | undefined): string | null {
  if (!properties || (properties.fonte !== "DBGEO:Empreendimentos" && properties.id_iphan == null)) return null;
  const fields = [
    ["Nome", properties.projeto], ["Processo IPHAN", properties.processo],
    ["Tipo", properties.tipo ?? properties.tipo_text], ["Ano", properties.ano],
    ["Unidade IPHAN", properties.unidade], ["Identificador", properties.id_iphan],
  ];
  return '<section aria-label="Ficha do empreendimento IPHAN" style="min-width:220px;max-width:360px">' +
    '<strong>Empreendimento · IPHAN</strong><dl>' + fields.map(([label, value]) =>
      `<dt style="font-weight:600;margin-top:6px">${label}</dt><dd style="margin:0;overflow-wrap:anywhere">${escape(value === "" ? null : value)}</dd>`).join("") +
    '</dl><small>Fonte: IPHAN · DBGEO:Empreendimentos. O cadastro não comprova a situação atual do licenciamento.</small></section>';
}
