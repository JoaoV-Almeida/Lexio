from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Tenant Schemas
class TenantBase(BaseModel):
    name: str
    domain: Optional[str] = None

class TenantCreate(TenantBase):
    pass

class TenantResponse(TenantBase):
    id: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    role: str = "associate"

class UserCreate(UserBase):
    password: str
    tenant_id: str

class UserResponse(UserBase):
    id: str
    tenant_id: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Authentication Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    tenant_id: Optional[str] = None


# Matter Schemas
class MatterBase(BaseModel):
    title: str
    description: Optional[str] = None

class MatterCreate(MatterBase):
    pass

class MatterResponse(MatterBase):
    id: str
    tenant_id: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# Vault Schemas
class VaultBase(BaseModel):
    name: str
    description: Optional[str] = None

class VaultCreate(VaultBase):
    matter_id: str

class VaultResponse(VaultBase):
    id: str
    matter_id: str
    created_at: datetime

    class Config:
        from_attributes = True


# Document Schemas
class DocumentResponse(BaseModel):
    id: str
    vault_id: str
    title: str
    file_type: str
    file_path: str
    status: str
    created_at: datetime
    metadata_json: Dict[str, Any]

    class Config:
        from_attributes = True


# Clause Schemas
class ClauseBase(BaseModel):
    clause_type: str
    original_text: str
    risk_level: str
    is_compliant: bool
    deviation_explanation: Optional[str] = None
    mitigation_suggestion: Optional[str] = None

class ClauseResponse(ClauseBase):
    id: str
    document_id: str
    reviewed_at: datetime

    class Config:
        from_attributes = True


# Playbook Schemas
class PlaybookBase(BaseModel):
    name: str
    description: Optional[str] = None
    rules: List[Dict[str, Any]] = []

class PlaybookCreate(PlaybookBase):
    pass

class PlaybookResponse(PlaybookBase):
    id: str
    tenant_id: str
    created_at: datetime

    class Config:
        from_attributes = True


# Audit Log Schemas
class AuditLogResponse(BaseModel):
    id: str
    tenant_id: str
    user_id: Optional[str] = None
    action: str
    description: Optional[str] = None
    ip_address: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True


# Chat Schemas
class CitationSchema(BaseModel):
    document_id: str
    document_title: str
    chunk_index: int
    content: str
    score: float

class MessageCreate(BaseModel):
    content: str

class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    citations: List[CitationSchema] = []
    created_at: datetime

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: str
    user_id: str
    matter_id: str
    title: str
    created_at: datetime

    class Config:
        from_attributes = True
