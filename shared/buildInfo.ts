// C72 — identidade do build servido. Os literais abaixo são substituídos no
// build (vite para o cliente, esbuild para o servidor). Em desenvolvimento,
// sem substituição, caem para "desconhecido".
declare const __BUILD_SHA__: string;
declare const __BUILD_BRANCH__: string;
declare const __BUILD_TIME__: string;

export type BuildInfo = { sha: string; branch: string; time: string };

export const buildInfo: BuildInfo = {
  sha: typeof __BUILD_SHA__ !== "undefined" ? __BUILD_SHA__ : "desconhecido",
  branch: typeof __BUILD_BRANCH__ !== "undefined" ? __BUILD_BRANCH__ : "desconhecido",
  time: typeof __BUILD_TIME__ !== "undefined" ? __BUILD_TIME__ : "desconhecido",
};
