import { z } from "zod";
import { isStrongAdminPassword } from "@/lib/auth/password-policy";

export const adminLoginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(200),
});

export const strongAdminPasswordSchema = z
  .string()
  .min(12)
  .max(200)
  .refine(isStrongAdminPassword, {
    message: "Use at least 12 characters with upper, lower, and a number.",
  });
