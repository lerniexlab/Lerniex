import { createServer } from "node:http";
import { env } from "./env";
import { handleHttpRequest } from "./src/server/http";
import { initializeWebSocket } from "./src/server/websocket";
import { CodeExecutor } from "./src/services/CodeExecutor";

const server = createServer(handleHttpRequest);
initializeWebSocket(server);

// Pull images on startup in the background
CodeExecutor.pullImages()
  .then(() => {
    console.log("Docker images ensured.");
  })
  .catch((err) => {
    console.error("Failed to ensure docker images:", err);
  });

server.listen(env.SANDBOX_PORT, () => {
  console.log(`SANDBOX Server Is listening on ${env.SANDBOX_PORT}`);
});
