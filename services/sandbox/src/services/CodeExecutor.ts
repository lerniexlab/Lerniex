import tar from "tar-stream";
import type { Container } from "../managers/Container";
import { dockerManager } from "../managers/Docker";

export interface CodeExecutionResult {
  output: string;
  error: string;
  status: "success" | "error";
  exit_code: number;
  signal: number | null;
  time: string;
  total: string;
  memory: string;
  extra_params?: Record<string, unknown>;
}

export interface CompilerConfig {
  image: string;
  filename: string;
  runCmd: string;
}

const compilers: Record<string, CompilerConfig> = {
  "gcc-15": {
    image: "gcc:16.2.0-trixie",
    filename: "main.c",
    runCmd: "gcc main.c -o main && ./main",
  },
  "g++-15": {
    image: "gcc:16.2.0-trixie",
    filename: "main.cpp",
    runCmd: "g++ main.cpp -o main && ./main",
  },
  "openjdk-25": {
    image: "eclipse-temurin:21-jdk",
    filename: "Main.java",
    runCmd: "javac Main.java && java Main",
  },
  "python-3.14": {
    image: "python:3.12.14-slim-trixie",
    filename: "main.py",
    runCmd: "python main.py",
  },
  "typescript-deno": {
    image: "node:24.13.0-trixie-slim",
    filename: "main.ts",
    runCmd: "node --experimental-strip-types main.ts",
  },
  "node-20": {
    image: "node:24.13.0-trixie-slim",
    filename: "main.js",
    runCmd: "node main.js",
  },
};

export class CodeExecutor {
  static async pullImages() {
    const results = await Promise.all(
      Object.values(compilers).map(async (config) => {
        try {
          console.log(`[Sandbox] Ensuring image ${config.image} is pulled...`);
          await dockerManager.pullImage(config.image);
          console.log(`[Sandbox] Successfully pulled ${config.image}`);
          return null;
        } catch (e) {
          console.error(`[Sandbox] Failed to pull ${config.image}:`, e);
          return config.image;
        }
      }),
    );

    const failedImages = results.filter((image): image is string => image !== null);
    if (failedImages.length > 0) {
      throw new Error(
        `Failed to pull ${failedImages.length} Docker image(s): ${failedImages.join(", ")}`,
      );
    }
    console.log("[Sandbox] All execution environments are ready.");
  }

  static async execute(compiler: string, code: string, input = ""): Promise<CodeExecutionResult> {
    const config = compilers[compiler];
    if (!config) {
      throw new Error("Unsupported compiler");
    }

    const startTotal = process.hrtime();
    let container: Container | null = null;

    try {
      const runCmd = `${input ? `${config.runCmd} < input.txt` : config.runCmd}`;
      const createContainerParams = {
        Cmd: ["/bin/sh", "-c", runCmd],
        Tty: false,
        AttachStdout: true,
        AttachStderr: true,
        HostConfig: {
          Memory: 256 * 1024 * 1024, // 256MB
          NetworkMode: "none",
        },
        WorkingDir: "/tmp",
      };

      try {
        container = await dockerManager.createContainer(config.image, createContainerParams);
      } catch (e: unknown) {
        const err = e as { statusCode?: number };
        if (err.statusCode === 404) {
          console.log(`Image ${config.image} not found. Pulling it now...`);
          await dockerManager.pullImage(config.image);
          container = await dockerManager.createContainer(config.image, createContainerParams);
        } else {
          throw err;
        }
      }

      // Write code and input to the container
      const pack = tar.pack();
      pack.entry({ name: config.filename }, code);
      if (input) {
        pack.entry({ name: "input.txt" }, input);
      }
      pack.finalize();

      // Dockerode putArchive directly onto the container object
      await new Promise<void>((resolve, reject) => {
        (container as any).container.putArchive(pack, { path: "/tmp" }, (err: any) => {
          if (err) reject(err);
          else resolve();
        });
      });

      const startExec = process.hrtime();
      await container.start();

      let timeoutOccurred = false;
      const timeout = setTimeout(async () => {
        timeoutOccurred = true;
        if (container) await container.stop(0); // Force kill
      }, 30000); // 30s limit

      const waitResult = await container.wait();
      clearTimeout(timeout);

      const execTime = process.hrtime(startExec);
      const totalTime = process.hrtime(startTotal);

      const logs = await container.getLogs();

      let exitCode = waitResult.StatusCode;
      let signal = null;
      let status: "success" | "error" = exitCode === 0 ? "success" : "error";
      let error = logs.stderr;

      if (timeoutOccurred) {
        exitCode = 124;
        status = "error";
        error = "Execution timed out (30s limit).";
      } else if (exitCode > 128) {
        signal = exitCode - 128;
      }

      // Try to get max memory usage if possible (dummy value for now)
      const memoryKbytes = "8192";

      return {
        output: logs.stdout,
        error: error,
        status: status,
        exit_code: exitCode,
        signal: signal,
        time: (execTime[0] + execTime[1] / 1e9).toFixed(4),
        total: (totalTime[0] + totalTime[1] / 1e9).toFixed(4),
        memory: memoryKbytes,
      };
    } finally {
      if (container) {
        await container.remove().catch(() => {});
      }
    }
  }
}
