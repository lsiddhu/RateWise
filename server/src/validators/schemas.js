import { z } from "zod";

export const passwordRule = z
  .string()
  .min(8)
  .max(16)
  .regex(/[A-Z]/, "Password needs an uppercase letter")
  .regex(/[^A-Za-z0-9]/, "Password needs a special character");

export const nameRule = z.string().min(20).max(60);
export const emailRule = z.string().email();
