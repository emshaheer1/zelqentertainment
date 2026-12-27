import { z } from "zod";
import { isStrongAdminPassword } from "@/lib/auth/password-policy";

export const adminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(200),
});

export const adminMfaCodeSchema = z.object({
  code: z.string().trim().min(6).max(20),
});

export const strongAdminPasswordSchema = z
  .string()
  .min(12)
  .max(200)
  .refine(isStrongAdminPassword, {
    message: "Use at least 12 characters with upper, lower, and a number.",
  });

export const adminRecoverSchema = z.object({
  email: z.email(),
  backupCode: z.string().trim().min(8).max(20),
  password: strongAdminPasswordSchema,
});
