import { ApiError } from "../../utils/api-error";
import { adminRepository } from "./admin.repository";

export const adminService = {
  async getDashboardStats() {
    return adminRepository.getDashboardCounts();
  },

  async getUsers() {
    return adminRepository.listUsers();
  },

  async getCourses() {
    return adminRepository.listCourses();
  },

  async setCourseStatus(
    adminId: string,
    courseId: string,
    status: "published" | "draft" | "archived",
  ) {
    const updated = await adminRepository.setCourseStatus(adminId, courseId, status);
    if (!updated) {
      throw new ApiError({
        statusCode: 404,
        code: "COURSE_NOT_FOUND",
        message: "Course not found",
      });
    }
    return updated;
  },

  async getSubmissions() {
    return adminRepository.listSubmissions();
  },

  async getAuditLogs() {
    return adminRepository.listAuditLogs();
  },
};
