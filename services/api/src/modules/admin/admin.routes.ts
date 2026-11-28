import type { FastifyInstance } from "fastify";
import { adminController } from "./admin.controller";

export async function adminRoutes(app: FastifyInstance) {
  app.get("/dashboard", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.dashboard);
  app.get("/users", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminUsers);
  app.get("/courses", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminCourses);
  app.get("/submissions", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminSubmissions);
  app.get("/audit-logs", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminAuditLogs);
}
