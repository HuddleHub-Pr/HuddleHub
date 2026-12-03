import { env } from "@/config/env";

export function isClient(): boolean {
  return typeof window !== "undefined";
}

export function resolveBaseURL(baseURL?: string): string {
  return baseURL ?? env.apiUrl;
}

export function getBrowserCookie(name: string): string | undefined {
  if (!isClient()) return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}
