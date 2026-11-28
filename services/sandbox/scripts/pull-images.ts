import { CodeExecutor } from "../src/services/CodeExecutor";

console.log("[Sandbox] Starting parallel Docker image pull...");

CodeExecutor.pullImages()
  .then(() => {
    console.log("[Sandbox] Pre-pull complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[Sandbox] Failed to pull images:", err);
    process.exit(1);
  });
