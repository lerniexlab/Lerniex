import type { CourseStatusInput } from "@lerniex/schemas";
import type { FastifyReply, FastifyRequest } from "fastify";
import { adminService } from "./admin.service";

export const adminController = {
  async dashboard(_request: FastifyRequest, reply: FastifyReply) {
    const data = await adminService.getDashboardStats();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data,
    });
  },

  async adminUsers(_request: FastifyRequest, reply: FastifyReply) {
    const data = await adminService.getUsers();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Users retrieved successfully",
      data,
    });
  },

  async adminCourses(_request: FastifyRequest, reply: FastifyReply) {
    const data = await adminService.getCourses();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Courses retrieved successfully",
      data,
    });
  },

  async setCourseStatus(
    request: FastifyRequest<{ Params: { courseId: string }; Body: CourseStatusInput }>,
    reply: FastifyReply,
  ) {
    const data = await adminService.setCourseStatus(
      request.user.sub,
      request.params.courseId,
      request.body.status,
    );
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Course status updated successfully",
      data,
    });
  },

  async adminSubmissions(_request: FastifyRequest, reply: FastifyReply) {
    const data = await adminService.getSubmissions();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Submissions retrieved successfully",
      data,
    });
  },

  async adminAuditLogs(_request: FastifyRequest, reply: FastifyReply) {
    const data = await adminService.getAuditLogs();
    return reply.respond({
      statusCode: 200,
      success: true,
      message: "Audit logs retrieved successfully",
      data,
    });
  },
};
