import { spawn } from "node:child_process";

const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function start(name, args) {
  const child = spawn(npmCmd, args, {
    stdio: "inherit",
    shell: false,
    env: process.env
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exitCode = code ?? 0;
  });

  return child;
}

const api = start("api", ["run", "dev:api"]);
const web = start("web", ["run", "dev:web"]);

process.on("SIGINT", () => {
  api.kill("SIGINT");
  web.kill("SIGINT");
});
