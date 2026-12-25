import { CodeExecutor } from "../src/services/CodeExecutor";

console.log("[Sandbox] Starting parallel Docker image pull...");

CodeExecutor.pullImages()
  .then(() => console.log("[Sandbox] Pre-pull complete."))
  .catch((error: unknown) => {
    console.error("[Sandbox] Failed to prepare images:", error);
    process.exitCode = 1;
  });
