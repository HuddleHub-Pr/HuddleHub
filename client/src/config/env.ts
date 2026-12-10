import { z } from "zod";

const clientEnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url("NEXT_PUBLIC_API_URL must be a valid URL"),
  NEXT_PUBLIC_SOCKET_URL: z
    .string()
    .url("NEXT_PUBLIC_SOCKET_URL must be a valid URL"),
  NEXT_PUBLIC_TURN_URL: z.string().optional(),
  NEXT_PUBLIC_TURN_USERNAME: z.string().optional(),
  NEXT_PUBLIC_TURN_CREDENTIAL: z.string().optional(),
});

const parsed = clientEnvSchema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SOCKET_URL: process.env.NEXT_PUBLIC_SOCKET_URL,
  NEXT_PUBLIC_TURN_URL: process.env.NEXT_PUBLIC_TURN_URL,
  NEXT_PUBLIC_TURN_USERNAME: process.env.NEXT_PUBLIC_TURN_USERNAME,
  NEXT_PUBLIC_TURN_CREDENTIAL: process.env.NEXT_PUBLIC_TURN_CREDENTIAL,
});

if (!parsed.success) {
  throw new Error(
    `[Client Env] Invalid environment variables:\n${JSON.stringify(parsed.error.flatten().fieldErrors, null, 2)}`,
  );
}

export const env = {
  apiUrl: parsed.data.NEXT_PUBLIC_API_URL,
  socketUrl: parsed.data.NEXT_PUBLIC_SOCKET_URL,
  turnUrl: parsed.data.NEXT_PUBLIC_TURN_URL,
  turnUsername: parsed.data.NEXT_PUBLIC_TURN_USERNAME,
  turnCredential: parsed.data.NEXT_PUBLIC_TURN_CREDENTIAL,
} as const;
