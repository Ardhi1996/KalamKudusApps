import { Elysia, t } from "elysia";
import { loginUser, registerUser, getCurrentLogin } from "../services/ref-user-service";

/**
 * Reference user routes for user registration and management.
 */
export const refUserRoutes = new Elysia({ prefix: "/api/RefUser" })
  .post(
    "/UserRegistration",
    async ({ body, set }) => {
      const result = await registerUser(body);

      if (!result.success) {
        set.status = result.code === "EMAIL_EXISTS" ? 409 : 400;
        return { errorMsg: result.errorMsg };
      }

      set.status = 200;
      return { data: "OK" };
    },
    {
      body: t.Object({
        username: t.String({ minLength: 1, maxLength: 50 }),
        email: t.String({ format: "email", maxLength: 200 }),
        password: t.String({ minLength: 1 }),
      }),
    },
  )
  .post(
    "/Login",
    async ({ body, set }) => {
      const result = await loginUser(body);

      if (!result.success) {
        set.status = result.code === "VALIDATION_ERROR" ? 400 : 401;
        return { error: result.errorMsg };
      }

      set.status = 200;
      return { data: result.token };
    },
    {
      body: t.Object({
        username: t.Optional(t.String({ maxLength: 50 })),
        email: t.Optional(t.String({ maxLength: 200 })),
        password: t.String({ minLength: 1 }),
      }),
    },
  )
  .get("/CurrentLogin", async ({ headers, set }) => {
    const authHeader = headers["authorization"] ?? "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

    const result = await getCurrentLogin(token);

    if (!result.success) {
      set.status = 401;
      return { error: "Unauthorized" };
    }

    set.status = 200;
    return { data: result.data };
  });
