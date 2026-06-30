import { z } from "zod";

const envSchema = z.object({
  VITE_API_URL: z.url().default("http://localhost:4000")
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  throw new Error("Invalid frontend environment configuration");
}

export const env = parsedEnv.data;
