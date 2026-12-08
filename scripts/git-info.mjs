// C72 — metadados confiáveis do build (SHA do git, branch e data), lidos no
// momento do build e injetados no bundle do cliente (vite) e do servidor
// (esbuild). Assim o SHA servido pode ser confrontado com o processo em
// execução. Sem git disponível, cai para variáveis de ambiente ou "desconhecido".
import { execSync } from "node:child_process";

function run(cmd) {
  try {
    return execSync(cmd, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

export function gitInfo() {
  const sha = process.env.BUILD_SHA || run("git rev-parse --short HEAD") || "desconhecido";
  const branch = process.env.BUILD_BRANCH || run("git rev-parse --abbrev-ref HEAD") || "desconhecido";
  const time = process.env.BUILD_TIME || new Date().toISOString();
  return { sha, branch, time };
}

/** Defines para vite/esbuild: substituem os identificadores por literais JSON. */
export function gitDefine() {
  const { sha, branch, time } = gitInfo();
  return {
    __BUILD_SHA__: JSON.stringify(sha),
    __BUILD_BRANCH__: JSON.stringify(branch),
    __BUILD_TIME__: JSON.stringify(time),
  };
}
