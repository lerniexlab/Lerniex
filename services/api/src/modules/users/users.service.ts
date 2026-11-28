import type { users } from "../../../drizzle/schema";
import { ApiError } from "../../utils/api-error";
import { usersRepository } from "./users.repository";

const formatPublicUser = (user: typeof users.$inferSelect) => ({
  id: user.userId,
  username: user.username,
  displayName: user.displayName,
  avatarUrl: user.avatarUrl,
  role: user.role,
  status: user.status,
});

export const usersService = {
  async get(id: string) {
    const user = await usersRepository.findById(id);
    if (!user) {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }
    return { ...formatPublicUser(user), email: user.email };
  },

  async public(id: string) {
    const user = await usersRepository.findById(id);
    if (!user || user.status === "deleted") {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }
    return formatPublicUser(user);
  },

  async update(
    id: string,
    input: { displayName?: string; username?: string; avatarUrl?: string | null },
  ) {
    if (input.username) {
      const conflict = await usersRepository.findByUsername(input.username);
      if (conflict && conflict.id !== id) {
        throw ApiError.conflict("This username is already taken. Please choose another.");
      }
    }

    const user = await usersRepository.updateUser(id, input);
    if (!user) {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }
    return formatPublicUser(user);
  },

  async remove(id: string) {
    return usersRepository.softDeleteUser(id);
  },

  async list(search?: string) {
    const rows = await usersRepository.listUsers(search);
    return rows.map(formatPublicUser);
  },

  async setStatus(id: string, status: (typeof users.$inferSelect)["status"]) {
    const user = await usersRepository.updateUserStatus(id, status);
    if (!user) {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }
    return formatPublicUser(user);
  },

  async roles(id: string) {
    const user = await this.get(id);
    return { userId: id, roles: [user.role] };
  },

  async setRole(id: string, assigned: Array<"student" | "teacher" | "admin">) {
    if (!assigned.length) {
      throw ApiError.badRequest("At least one role must be provided");
    }
    const [primaryRole] = assigned;
    if (!primaryRole) {
      throw ApiError.badRequest("Primary role is missing");
    }
    const user = await usersRepository.updateUserRole(
      id,
      primaryRole as "student" | "teacher" | "admin",
    );
    if (!user) {
      throw new ApiError({ statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" });
    }
    return { userId: id, roles: [user.role] };
  },
};
