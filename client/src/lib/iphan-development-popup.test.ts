import { expect, it } from "vitest";
import { iphanDevelopmentPopup } from "./iphan-development-popup";

it("shows official fields and escapes source content", () => {
  const html = iphanDevelopmentPopup({fonte:"DBGEO:Empreendimentos",projeto:'LT <script>',processo:"01400.123",id_iphan:5,ano:2025,tipo:"Linha",unidade:"CE"})!;
  for (const text of ["LT &lt;script&gt;", "01400.123", "2025", "Linha", "CE", "Identificador"]) expect(html).toContain(text);
  expect(html).not.toContain("<script>");
});
it("distinguishes missing attributes and unrelated layers", () => {
  expect(iphanDevelopmentPopup({id_iphan:0})).toContain("Não informado pela fonte");
  expect(iphanDevelopmentPopup({name:"Município"})).toBeNull();
  expect(iphanDevelopmentPopup(null)).toBeNull();
});
