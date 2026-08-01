"""Lead and CRM schemas"""

from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field
from app.models.lead import LeadStatus, LeadSource, LeadPriority, NoteType


class LeadCreate(BaseModel):
    """Lead creation schema"""
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    phone: str = Field(..., max_length=20)
    company: Optional[str] = Field(None, max_length=255)
    source: LeadSource = LeadSource.WEBSITE
    priority: LeadPriority = LeadPriority.MEDIUM
    interest: Optional[str] = None
    budget: Optional[str] = Field(None, max_length=100)
    timeline: Optional[str] = Field(None, max_length=100)
    tags: Optional[List[str]] = None


class LeadUpdate(BaseModel):
    """Lead update schema"""
    status: Optional[LeadStatus] = None
    priority: Optional[LeadPriority] = None
    assigned_to: Optional[UUID] = None
    interest: Optional[str] = None
    budget: Optional[str] = None
    next_follow_up: Optional[datetime] = None
    tags: Optional[List[str]] = None


class LeadNoteCreate(BaseModel):
    """Lead note creation schema"""
    note: str = Field(..., min_length=1)
    note_type: NoteType = NoteType.NOTE


class LeadNoteResponse(BaseModel):
    """Lead note response"""
    id: UUID
    note: str
    note_type: NoteType
    created_at: datetime

    model_config = {"from_attributes": True}


class LeadResponse(BaseModel):
    """Lead response"""
    id: UUID
    first_name: str
    last_name: str
    full_name: str
    email: str
    phone: str
    company: Optional[str]
    status: LeadStatus
    source: LeadSource
    priority: LeadPriority
    interest: Optional[str]
    budget: Optional[str]
    timeline: Optional[str]
    tags: Optional[List[str]]
    next_follow_up: Optional[datetime]
    contacted_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class LeadDetailResponse(LeadResponse):
    """Detailed lead response"""
    notes: List[LeadNoteResponse] = []

    model_config = {"from_attributes": True}
