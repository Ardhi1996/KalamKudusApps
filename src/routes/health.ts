import { Elysia } from "elysia";
import { checkDatabaseConnection } from "../db";

/**
 * Health check routes for verifying API and MySQL availability.
 */
export const healthRoutes = new Elysia({ prefix: "/health" }).get(
  "/",
  async ({ set }) => {
    try {
      await checkDatabaseConnection();
      return {
        status: "ok",
        database: "connected",
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      set.status = 503;
      return {
        status: "error",
        database: "disconnected",
        message: error instanceof Error ? error.message : "Database connection failed",
        timestamp: new Date().toISOString(),
      };
    }
  },
);
