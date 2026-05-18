import { API_BASE_URL } from "./constants";
import { getToken, removeToken } from "./auth";
import type {
  Token,
  UserResponse,
  MatterResponse,
  VaultResponse,
  DocumentResponse,
  ConversationResponse,
  MessageResponse,
  ClauseResponse,
  PlaybookResponse,
  ApiError,
} from "./types";

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });
    } catch (networkError) {
      throw {
        detail: "Nao foi possivel conectar ao servidor. Verifique se o backend esta rodando em " + this.baseUrl,
        status: 0,
      } as ApiError;
    }

    if (response.status === 401) {
      // Auth endpoints returning 401 means wrong credentials, not an expired session
      if (!endpoint.startsWith("/auth/")) {
        removeToken();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        throw { detail: "Sessao expirada. Faca login novamente.", status: 401 } as ApiError;
      }
      const error = await response.json().catch(() => ({ detail: "Credenciais invalidas" }));
      throw { detail: error.detail || "Credenciais invalidas", status: 401 } as ApiError;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "Erro desconhecido" }));
      throw { detail: error.detail || `Erro ${response.status}`, status: response.status } as ApiError;
    }

    return response.json();
  }

  auth = {
    login: (email: string, password: string): Promise<Token> =>
      this.request<Token>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),

    register: (
      email: string,
      password: string,
      full_name: string,
      tenant_name: string
    ): Promise<UserResponse> =>
      this.request<UserResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
          full_name,
          tenant_id: tenant_name,
          role: "admin",
        }),
      }),
  };

  matters = {
    list: (): Promise<MatterResponse[]> =>
      this.request<MatterResponse[]>("/matters"),

    create: (title: string, description?: string): Promise<MatterResponse> =>
      this.request<MatterResponse>("/matters", {
        method: "POST",
        body: JSON.stringify({ title, description }),
      }),
  };

  vaults = {
    listByMatter: (matterId: string): Promise<VaultResponse[]> =>
      this.request<VaultResponse[]>(`/matters/${matterId}/vaults`),

    create: (
      name: string,
      matter_id: string,
      description?: string
    ): Promise<VaultResponse> =>
      this.request<VaultResponse>("/vaults", {
        method: "POST",
        body: JSON.stringify({ name, matter_id, description }),
      }),
  };

  documents = {
    listByVault: (vaultId: string): Promise<DocumentResponse[]> =>
      this.request<DocumentResponse[]>(`/vaults/${vaultId}/documents`),

    upload: (vaultId: string, file: File): Promise<DocumentResponse> => {
      const formData = new FormData();
      formData.append("vault_id", vaultId);
      formData.append("file", file);
      return this.request<DocumentResponse>("/documents/upload", {
        method: "POST",
        body: formData,
      });
    },
  };

  conversations = {
    listByMatter: (matterId: string): Promise<ConversationResponse[]> =>
      this.request<ConversationResponse[]>(
        `/matters/${matterId}/conversations`
      ),

    create: (
      matterId: string,
      title: string
    ): Promise<ConversationResponse> =>
      this.request<ConversationResponse>(
        `/chat/conversations?matter_id=${encodeURIComponent(matterId)}&title=${encodeURIComponent(title)}`,
        { method: "POST" }
      ),
  };

  messages = {
    listByConversation: (conversationId: string): Promise<MessageResponse[]> =>
      this.request<MessageResponse[]>(
        `/chat/conversations/${conversationId}/messages`
      ),

    send: (
      conversationId: string,
      content: string
    ): Promise<MessageResponse> =>
      this.request<MessageResponse>(
        `/chat/conversations/${conversationId}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ content }),
        }
      ),
  };

  clauses = {
    listByDocument: (documentId: string): Promise<ClauseResponse[]> =>
      this.request<ClauseResponse[]>(`/documents/${documentId}/clauses`),

    update: (
      clauseId: string,
      data: Partial<ClauseResponse>
    ): Promise<ClauseResponse> =>
      this.request<ClauseResponse>(`/clauses/${clauseId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  };

  ollama = {
    status: () => this.request<any>("/ollama/status"),
    start:  () => this.request<any>("/ollama/start", { method: "POST" }),
    getConfig: () => this.request<any>("/ollama/config"),
    updateConfig: (body: Record<string, any>) =>
      this.request<any>("/ollama/config", {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    deleteModel: (modelId: string) =>
      this.request<any>(`/ollama/models/${encodeURIComponent(modelId)}`, { method: "DELETE" }),
  };

  playbooks = {
    list: (): Promise<PlaybookResponse[]> =>
      this.request<PlaybookResponse[]>("/playbooks"),

    create: (data: {
      name: string;
      description?: string;
      rules: Record<string, any>[];
    }): Promise<PlaybookResponse> =>
      this.request<PlaybookResponse>("/playbooks", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  };
}

export const api = new ApiClient(API_BASE_URL);
