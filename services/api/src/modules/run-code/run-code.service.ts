import nodeModule from "node:module";
import vm from "node:vm";
import { ApiError } from "../../utils/api-error";

type StripTsFn = (code: string, options?: { mode?: "strip" | "transform" }) => string;

export const runCodeService = {
  async execute(language: string, code: string) {
    if (language !== "javascript" && language !== "typescript") {
      throw new ApiError({
        statusCode: 400,
        code: "UNSUPPORTED_LANGUAGE",
        message: `Language "${language}" is not supported. Supported languages: javascript, typescript`,
      });
    }

    if (!code || !code.trim()) {
      throw new ApiError({
        statusCode: 400,
        code: "EMPTY_CODE",
        message: "Code cannot be empty",
      });
    }

    let runnableCode = code;
    if (language === "typescript") {
      try {
        const stripFn = (nodeModule as unknown as { stripTypeScriptTypes?: StripTsFn })
          .stripTypeScriptTypes;
        runnableCode = stripFn
          ? stripFn(code, { mode: "strip" })
          : code
              .replace(/export\s+/g, "")
              .replace(/:\s*(string|number|boolean|unknown|any|void|never)(\[\])?/g, "");
      } catch (err) {
        throw new ApiError({
          statusCode: 400,
          code: "EXECUTION_ERROR",
          message: (err as Error).message,
        });
      }
    }

    let stdout = "";
    const sandbox = {
      console: {
        log: (...args: unknown[]) => {
          stdout += `${args.map(String).join(" ")}\n`;
        },
        error: (...args: unknown[]) => {
          stdout += `${args.map(String).join(" ")}\n`;
        },
        warn: (...args: unknown[]) => {
          stdout += `${args.map(String).join(" ")}\n`;
        },
      },
    };

    const context = vm.createContext(sandbox);

    try {
      const script = new vm.Script(`(function(){ ${runnableCode} })()`);
      const result = script.runInContext(context, { timeout: 2000 });
      return { stdout: stdout.trim(), result };
    } catch (err) {
      throw new ApiError({
        statusCode: 400,
        code: "EXECUTION_ERROR",
        message: (err as Error).message,
      });
    }
  },
};
