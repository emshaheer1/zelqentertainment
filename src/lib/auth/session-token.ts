import { createHmac, timingSafeEqual } from "node:crypto";

function getSessionSecret() {
  const value = process.env.SESSION_SECRET;
  if (!value) {
    throw new Error("SESSION_SECRET is not configured");
  }
  return value;
}

export type SessionPayload = {
  sid: string;
  userId: string;
  email: string;
  exp: number;
};

export type MfaPayload = {
  userId: string;
  email: string;
  purpose: "enroll" | "verify";
  exp: number;
};

function sign(value: string) {
  return createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

export function encodeSigned(payload: object) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decodeSigned<T>(token: string | undefined) {
  if (!token || !token.includes(".")) {
    return null;
  }
  const separator = token.lastIndexOf(".");
  const body = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = sign(body);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function readSessionToken(token: string | undefined) {
  const payload = decodeSigned<SessionPayload>(token);
  if (!payload?.sid || !payload.userId || payload.exp < Date.now()) {
    return null;
  }
  return payload;
}

export function readMfaToken(token: string | undefined) {
  const payload = decodeSigned<MfaPayload>(token);
  if (!payload?.userId || !payload.email || payload.exp < Date.now()) {
    return null;
  }
  if (payload.purpose !== "enroll" && payload.purpose !== "verify") {
    return null;
  }
  return payload;
}

export function createMfaToken(
  userId: string,
  email: string,
  purpose: "enroll" | "verify",
) {
  return encodeSigned({
    userId,
    email,
    purpose,
    exp: Date.now() + 1000 * 60 * 10,
  });
}

export function splitSessionId(sid: string) {
  const separator = sid.indexOf(".");
  if (separator <= 0 || separator === sid.length - 1) {
    return null;
  }
  return {
    id: sid.slice(0, separator),
    tokenId: sid.slice(separator + 1),
  };
}
