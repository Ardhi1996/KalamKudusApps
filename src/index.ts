import { createApp } from "./app";
import { env } from "./config/env";

const app = createApp().listen(env.port);

console.log(
  `Server running at http://${app.server?.hostname ?? "localhost"}:${app.server?.port ?? env.port} (${env.nodeEnv})`,
);
