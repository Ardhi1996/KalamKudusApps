import { Elysia } from "elysia";
import { healthRoutes } from "./routes/health";
import { refUserRoutes } from "./routes/ref-user-route";

/**
 * Creates and configures the ElysiaJS application instance.
 */
export function createApp() {
  return new Elysia()
    .onError(({ code, error, set }) => {
      if (code === "NOT_FOUND") {
        set.status = 404;
        return { error: "NOT_FOUND", message: "Route not found" };
      }

      if (code === "VALIDATION") {
        set.status = 400;
        return { error: "VALIDATION_ERROR", message: error.message };
      }

      set.status = 500;
      return {
        error: "INTERNAL_SERVER_ERROR",
        message: error instanceof Error ? error.message : "Unexpected server error",
      };
    })
    .get("/", () => ({
      name: "KalamKudusApps API",
      status: "running",
    }))
    .use(healthRoutes)
    .use(refUserRoutes);
}
