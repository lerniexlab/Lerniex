import type { UpdateUserInput, UserRolesInput, UserStatusInput } from "@lerniex/schemas";
import type { FastifyReply, FastifyRequest } from "fastify";
import { usersService } from "./users.service";

export const usersController = {
  async getMe(request: FastifyRequest, reply: FastifyReply) {
    const data = await usersService.get(request.user.sub);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Profile retrieved successfully",
      data,
    });
  },

  async updateMe(
    request: FastifyRequest<{ Body: UpdateUserInput }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.update(request.user.sub, request.body);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Profile updated successfully",
      data,
    });
  },

  async deleteMe(request: FastifyRequest, reply: FastifyReply) {
    await usersService.remove(request.user.sub);
    return reply.code(204).send();
  },

  async getUser(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.public(request.params.userId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "User retrieved successfully",
      data,
    });
  },

  async listUsers(
    request: FastifyRequest<{ Querystring: { search?: string } }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.list(request.query.search);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Users retrieved successfully",
      data,
    });
  },

  async setUserStatus(
    request: FastifyRequest<{ Params: { userId: string }; Body: UserStatusInput }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.setStatus(request.params.userId, request.body.status);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "User status updated successfully",
      data,
    });
  },

  async getUserRoles(
    request: FastifyRequest<{ Params: { userId: string } }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.roles(request.params.userId);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "User roles retrieved successfully",
      data,
    });
  },

  async setUserRoles(
    request: FastifyRequest<{ Params: { userId: string }; Body: UserRolesInput }>,
    reply: FastifyReply,
  ) {
    const data = await usersService.setRole(request.params.userId, request.body.roles);
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "User roles updated successfully",
      data,
    });
  },
};
