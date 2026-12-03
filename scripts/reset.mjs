import http from "node:http";
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const hostDir = path.join(root, "host-app");
const serverFile = path.join(hostDir, "server.js");
const resetUrl = "http://localhost:8000/?reset=1";

function isServerRunning() {
  return new Promise((resolve) => {
    const request = http.get("http://localhost:8000/api/health", (response) => {
      response.resume();
      resolve(response.statusCode === 200);
    });

    request.on("error", () => resolve(false));
    request.setTimeout(800, () => {
      request.destroy();
      resolve(false);
    });
  });
}

if (!(await isServerRunning())) {
  const server = spawn(process.execPath, [serverFile], {
    cwd: hostDir,
    detached: true,
    stdio: "ignore"
  });
  server.unref();
  await new Promise((resolve) => setTimeout(resolve, 600));
}

spawn("open", [resetUrl], { stdio: "ignore" }).on("error", () => {
  console.log(`Откройте вручную: ${resetUrl}`);
});

console.log("Страница сброса открыта:", resetUrl);
