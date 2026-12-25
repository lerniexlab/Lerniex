import { courseParamsSchema, courseStatusSchema, type CourseStatusInput } from "@lerniex/schemas";
import type { FastifyInstance } from "fastify";
import { adminController } from "./admin.controller";

export async function adminRoutes(app: FastifyInstance) {
  app.get("/dashboard", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.dashboard);
  app.get("/users", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminUsers);
  app.get("/courses", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminCourses);
  app.patch<{ Params: { courseId: string }; Body: CourseStatusInput }>(
    "/courses/:courseId/status",
    {
      preHandler: app.authenticate({ roles: "admin" }),
      schema: { params: courseParamsSchema, body: courseStatusSchema },
    },
    adminController.setCourseStatus,
  );
  app.get("/submissions", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminSubmissions);
  app.get("/audit-logs", { preHandler: app.authenticate({ roles: "admin" }) }, adminController.adminAuditLogs);
}
