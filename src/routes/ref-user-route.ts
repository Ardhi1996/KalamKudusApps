import { Elysia, t } from "elysia";
import { registerUser } from "../services/ref-user-service";

/**
 * Reference user routes for user registration and management.
 */
export const refUserRoutes = new Elysia({ prefix: "/api/RefUser" }).post(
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
);
