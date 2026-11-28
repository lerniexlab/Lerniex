import { type LoginResponse, loginResponseSchema } from "@lerniex/contracts";
import Ajv, { type JSONSchemaType, type ValidateFunction } from "ajv";
import addFormats from "ajv-formats";

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const loginResponseValidator: ValidateFunction<LoginResponse> = ajv.compile(
  loginResponseSchema as JSONSchemaType<LoginResponse>,
);

export function validateLoginResponse(value: unknown): LoginResponse {
  if (loginResponseValidator(value)) {
    return value;
  }

  throw new Error(`Invalid login response: ${ajv.errorsText(loginResponseValidator.errors)}`);
}
