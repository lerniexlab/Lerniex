import { spawn } from "node:child_process";
import { extname } from "node:path";

const action = process.argv[2];
const pnpmPath = process.env.npm_execpath;

if (!["setup", "dev", "check"].includes(action)) {
  console.error("Usage: pnpm setup | pnpm dev | pnpm check");
  process.exitCode = 1;
} else if (!pnpmPath) {
  console.error("Run this script through pnpm so the configured package manager is used.");
  process.exitCode = 1;
} else {
  const pnpmCommand =
    extname(pnpmPath).toLowerCase() === ".exe"
      ? { command: pnpmPath, prefixArgs: [] }
      : { command: process.execPath, prefixArgs: [pnpmPath] };

  const pnpm = (...args) => runCommand(pnpmCommand.command, [...pnpmCommand.prefixArgs, ...args]);
  const steps = {
    setup: [
      ["Installing workspace dependencies", () => pnpm("install", "--frozen-lockfile")],
      [
        "Starting local infrastructure",
        () =>
          runCommand("docker", [
            "compose",
            "-f",
            "services/api/docker-compose.yml",
            "up",
            "-d",
            "--wait",
          ]),
      ],
      ["Preparing sandbox images", () => pnpm("--filter", "@lerniex/sandbox", "pull-images")],
      ["Building workspace packages", () => pnpm("run", "build")],
    ],
    dev: [
      [
        "Starting local infrastructure",
        () =>
          runCommand("docker", [
            "compose",
            "-f",
            "services/api/docker-compose.yml",
            "up",
            "-d",
            "--wait",
          ]),
      ],
      ["Starting development services", () => pnpm("exec", "turbo", "run", "dev")],
    ],
    check: [
      ["Linting workspace files", () => pnpm("exec", "biome", "lint", ".")],
      ["Type-checking workspace packages", () => pnpm("exec", "turbo", "run", "typecheck")],
      ["Running workspace tests", () => pnpm("exec", "turbo", "run", "test")],
    ],
  }[action];

  try {
    for (const [label, run] of steps) {
      console.log(`\n[${action}] ${label}...`);
      await run();
      console.log(`[${action}] ${label} complete.`);
    }
    console.log(`\n[${action}] All steps completed successfully.`);
  } catch (error) {
    console.error(`\n[${action}] ${error.message}`);
    process.exitCode = 1;
  }
}

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(command, args, { stdio: "inherit" });
    } catch (error) {
      reject(new Error(`Could not start "${command}": ${error.message}`));
      return;
    }

    child.once("error", (error) => {
      reject(new Error(`Could not start "${command}": ${error.message}`));
    });
    child.once("close", (code, signal) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `"${command}" failed with ${signal ? `signal ${signal}` : `exit code ${code ?? "unknown"}`}.`,
          ),
        );
      }
    });
  });
}
