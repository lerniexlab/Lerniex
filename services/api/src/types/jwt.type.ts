import type { JWTPayload, JWSHeaderParameters } from "jose";
export type ROLE = "student" | "teacher" | "admin" | "super-admin";
export interface JwtPayload extends JWTPayload {
  sub: string;
  role: ROLE;
  v?: string;
  version?: string;
}

export interface DecodedJwt {
  header: JWSHeaderParameters;
  payload: JwtPayload;
}
