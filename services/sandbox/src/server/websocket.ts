import type { Server } from "node:http";
import { type WebSocket, WebSocketServer } from "ws";
import { CodeExecutor } from "../services/CodeExecutor";

export const initializeWebSocket = (server: Server) => {
  const wss = new WebSocketServer({ server });

  wss.on("connection", (ws: WebSocket) => {
    ws.on("message", async (message: Buffer) => {
      try {
        const payload = JSON.parse(message.toString());

        // Handle custom JSON format
        let data = payload;
        if (payload.event === "runcode") {
          data = payload.data || payload;
        }

        const { api_key, compiler, code, input } = data;

        if (!api_key) {
          ws.send(JSON.stringify({ event: "error", data: "Missing API Key" }));
          return;
        }

        if (!compiler || !code) {
          ws.send(JSON.stringify({ event: "error", data: "Missing compiler or code" }));
          return;
        }

        const result = await CodeExecutor.execute(compiler, code, input);

        // Send back result
        ws.send(
          JSON.stringify({
            event: "codeoutput",
            data: result,
          }),
        );
      } catch (err: any) {
        console.error("WS error:", err);
        ws.send(JSON.stringify({ event: "error", data: err.message }));
      }
    });
  });
};
