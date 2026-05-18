export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const ROUTES = {
  HOME:      "/",
  LOGIN:     "/login",
  REGISTER:  "/register",
  DASHBOARD: "/dashboard",
  KNOWLEDGE: "/knowledge",
  LIBRARY:   "/library",
  HISTORY:   "/history",
  SETTINGS:  "/settings",
  MATERIAS:  "/materias",
  MATTER_CHAT:      (id: string) => `/materias/${id}/chat`,
  MATTER_CLAUSULAS: (id: string) => `/materias/${id}/clausulas`,
  MATTER_AGENTES:   (id: string) => `/materias/${id}/agentes`,
  MATTER_VAULTS:    (id: string) => `/materias/${id}/vaults`,
} as const;

export const TOKEN_KEY = "lexio_access_token";
