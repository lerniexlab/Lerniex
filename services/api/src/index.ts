import { app } from "./app";
import { env } from "./config/env";

async function start() {
  await app.listen({ host: env.HOST, port: env.PORT });
}

start().catch((error: unknown) => {
  app.log.error(error);
  process.exit(1);
});
