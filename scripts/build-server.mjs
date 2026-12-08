// C72 — build do servidor com os mesmos defines de build-info do cliente,
// para que /api/version reporte o SHA realmente embutido no processo.
// Substitui o esbuild inline antes usado no script "build".
import { build } from "esbuild";
import { gitDefine } from "./git-info.mjs";

await build({
  entryPoints: ["server/_core/index.ts"],
  platform: "node",
  packages: "external",
  bundle: true,
  format: "esm",
  outdir: "dist",
  define: gitDefine(),
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
