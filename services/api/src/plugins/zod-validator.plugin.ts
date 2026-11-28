import type { FastifyInstance, FastifySchemaCompiler } from "fastify";
import fp from "fastify-plugin";
import type { ZodType } from "zod";

function isZodSchema(schema: unknown): schema is ZodType {
  return (
    typeof schema === "object" &&
    schema !== null &&
    "safeParse" in schema &&
    typeof schema.safeParse === "function"
  );
}

export function registerZodValidator(app: FastifyInstance): void {
  const validatorCompiler: FastifySchemaCompiler<ZodType> = ({ schema }) => {
    if (!isZodSchema(schema)) {
      return (data) => ({ value: data });
    }

    return (data) => {
      const result = schema.safeParse(data);

      if (!result.success) {
        return {
          error: result.error,
        };
      }

      return { value: result.data };
    };
  };

  app.setValidatorCompiler(validatorCompiler);
}

export const zodValidatorPlugin = fp(
  async (app) => {
    registerZodValidator(app);
  },
  { name: "zod-validator-plugin" },
);

export default zodValidatorPlugin;
