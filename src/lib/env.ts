import "server-only";
import { assertValidServerEnv } from "@/lib/env-validate";

function required(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

export function assertServerEnv() {
  assertValidServerEnv(process.env);
}

export function getDatabaseUrl() {
  return required("DATABASE_URL");
}

export function getSessionSecret() {
  return required("SESSION_SECRET");
}
