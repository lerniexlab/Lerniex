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

  async getSubmissions() {
    return adminRepository.listSubmissions();
  },

  async getAuditLogs() {
    return adminRepository.listAuditLogs();
  },
};
