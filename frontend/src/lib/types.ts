export interface Token {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name: string;
  role: string;
  tenant_id: string;
  is_active: boolean;
  created_at: string;
}

export interface DecodedToken {
  sub: string;
  role: string;
  tenant_id: string;
  exp: number;
}

export interface MatterResponse {
  id: string;
  title: string;
  description: string | null;
  tenant_id: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface VaultResponse {
  id: string;
  name: string;
  description: string | null;
  matter_id: string;
  created_at: string;
}

export interface DocumentResponse {
  id: string;
  vault_id: string;
  title: string;
  file_type: string;
  file_path: string;
  status: string;
  created_at: string;
  metadata_json: Record<string, any>;
}

export interface CitationSchema {
  document_id: string;
  document_title: string;
  chunk_index: number;
  content: string;
  score: number;
}

export interface MessageResponse {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  citations: CitationSchema[];
  created_at: string;
}

export interface ConversationResponse {
  id: string;
  user_id: string;
  matter_id: string;
  title: string;
  created_at: string;
}

export interface ClauseResponse {
  id: string;
  document_id: string;
  clause_type: string;
  original_text: string;
  risk_level: "low" | "medium" | "high" | "critical";
  is_compliant: boolean;
  deviation_explanation: string | null;
  mitigation_suggestion: string | null;
  reviewed_at: string;
}

export interface PlaybookResponse {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  rules: Record<string, any>[];
  created_at: string;
}

export interface AuditLogResponse {
  id: string;
  tenant_id: string;
  user_id: string | null;
  action: string;
  description: string | null;
  ip_address: string | null;
  timestamp: string;
}

export interface ApiError {
  detail: string;
  status: number;
}
