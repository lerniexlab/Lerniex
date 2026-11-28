import type { IncomingMessage, ServerResponse } from "node:http";
import { CodeExecutor } from "../services/CodeExecutor";

export const handleHttpRequest = async (req: IncomingMessage, res: ServerResponse) => {
  const header = req.headers;

  if (req.method === "GET" && req.url === "/api/compilers/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify([
        { id: "gcc-15", name: "C (GCC 15)" },
        { id: "g++-15", name: "C++ (G++ 15)" },
        { id: "openjdk-25", name: "Java (OpenJDK 25)" },
        { id: "python-3.14", name: "Python 3.14" },
        { id: "typescript-deno", name: "TypeScript (Deno)" },
        { id: "node-20", name: "JavaScript (Node 20)" },
      ]),
    );
    return;
  }

  if (!header.authorization) {
    res.statusCode = 401;
    res.end(JSON.stringify({ error: "Unauthorized request" }));
    return;
  }

  if (
    req.method === "POST" &&
    (req.url === "/api/run-code/" || req.url === "/api/run-code-sync/")
  ) {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", async () => {
      try {
        const data = JSON.parse(body);
        const { compiler, code, input, extra_params } = data;

        if (!compiler || !code) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: "Missing compiler or code" }));
          return;
        }

        // Sync execution
        const result = await CodeExecutor.execute(compiler, code, input);
        if (extra_params) {
          result.extra_params = extra_params;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (error: unknown) {
        res.statusCode = 500;
        res.end(JSON.stringify(error));
      }
    });
    return;
  }

  res.statusCode = 404;
  res.end("Not Found");
};
