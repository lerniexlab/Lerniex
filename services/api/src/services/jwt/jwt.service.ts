import { decodeJwt, decodeProtectedHeader, jwtVerify, SignJWT } from "jose";
import { env } from "../../config/env";
import type { DecodedJwt, JwtPayload, ROLE } from "../../types/jwt.type";

export interface JwtService {
  sign(payload: JwtSignPayload): Promise<string>;
  verify(token: string, secret: string): Promise<JwtPayload>;
  decode(token: string): DecodedJwt | null;
}

interface JwtSignPayload extends Record<string, unknown> {
  sub: string;
  role: ROLE;
}

class JwtServiceImpl implements JwtService {
  async sign(payload: JwtSignPayload): Promise<string> {
    const secret = new TextEncoder().encode(env.JWT_ACCESS_TOKEN);
    const expiresAt = Math.floor((Date.now() + env.JWT_ACCESS_TOKEN_EXPIRES_IN) / 1000);

    return new SignJWT(payload)
      .setProtectedHeader({
        alg: "HS256",
        kid: env.JWT_ACCESS_TOEKN_KID,
      })
      .setIssuedAt()
      .setExpirationTime(expiresAt)
      .setIssuer("lerniex-api")
      .setAudience("lerniex-web")
      .setSubject(payload.sub)
      .sign(secret);
  }

  async verify(token: string, secret: string): Promise<JwtPayload> {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
      issuer: "lerniex-api",
      audience: "lerniex-web",
    });

    if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
      throw new Error("Invalid JWT payload");
    }

    return { ...payload, sub: payload.sub, role: payload.role as ROLE };
  }

  decode(token: string): DecodedJwt | null {
    try {
      return {
        header: decodeProtectedHeader(token),
        payload: decodeJwt(token) as JwtPayload,
      };
    } catch {
      return null;
    }
  }
}
export const jwtService: JwtService = new JwtServiceImpl();
