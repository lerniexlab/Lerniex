import {
  updateUserSchema,
  userParamsSchema,
  userRolesSchema,
  userStatusSchema,
  usersQuerySchema,
} from "@lerniex/schemas";
import type { UpdateUserInput, UserRolesInput, UserStatusInput, UsersQueryInput } from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { usersController } from "./users.controller";

export async function usersRoutes(fastify: FastifyInstance) {
  fastify.get("/me", { preHandler: fastify.authenticate() }, usersController.getMe);

  fastify.patch<{ Body: UpdateUserInput }>(
    "/me",
    { preHandler: fastify.authenticate(), schema: { body: updateUserSchema } },
    usersController.updateMe,
  );

  fastify.delete("/me", { preHandler: fastify.authenticate() }, usersController.deleteMe);

  fastify.get<{ Params: { userId: string } }>(
    "/:userId",
    { schema: { params: userParamsSchema } },
    usersController.getUser,
  );

  fastify.get<{ Querystring: UsersQueryInput }>(
    "/",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { querystring: usersQuerySchema },
    },
    usersController.listUsers,
  );

  fastify.patch<{ Params: { userId: string }; Body: UserStatusInput }>(
    "/:userId/status",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: userParamsSchema, body: userStatusSchema },
    },
    usersController.setUserStatus,
  );

  fastify.get<{ Params: { userId: string } }>(
    "/:userId/roles",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: userParamsSchema },
    },
    usersController.getUserRoles,
  );

  fastify.put<{ Params: { userId: string }; Body: UserRolesInput }>(
    "/:userId/roles",
    {
      preHandler: fastify.authenticate({ roles: "admin" }),
      schema: { params: userParamsSchema, body: userRolesSchema },
    },
    usersController.setUserRoles,
  );
}
