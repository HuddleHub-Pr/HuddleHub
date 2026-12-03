export const APP_ROUTES = {
  HOME: "/",
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
  },
} as const;

export const API_URL = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    REFRESH_ACCESS_TOKEN: "/auth/refresh-token",
  },
} as const;

export const NEXT_API_URL = {
  AUTH: {
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    REFRESH_ACCESS_TOKEN: "/api/auth/refresh",
  },
} as const;
