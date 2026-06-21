from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr


class ServiceBase(BaseModel):
    name: str
    description: str
    price: float = 0
    duration_days: int = 1
    icon: str = "package"
    active: bool = True


class ServiceCreate(ServiceBase):
    pass


class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    duration_days: Optional[int] = None
    icon: Optional[str] = None
    active: Optional[bool] = None


class ServiceRead(ServiceBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ServiceRequestCreate(BaseModel):
    service_id: int
    full_name: str
    email: EmailStr
    phone: str
    address: Optional[str] = None
    city: Optional[str] = None
    details: Optional[str] = None
    preferred_date: Optional[str] = None
    is_vip: bool = False


class ServiceRequestUpdate(BaseModel):
    status: Optional[str] = None


class InvoiceUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


class InvoiceRead(BaseModel):
    id: int
    invoice_number: str
    customer_name: str
    customer_email: str
    amount: float
    billing_cycle: str
    status: str
    due_date: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ServiceRequestRead(BaseModel):
    id: int
    service_id: int
    full_name: str
    email: str
    phone: str
    address: Optional[str] = None
    city: Optional[str] = None
    details: Optional[str] = None
    preferred_date: Optional[str] = None
    is_vip: bool
    status: str
    created_at: datetime
    invoice: Optional[InvoiceRead] = None

    class Config:
        from_attributes = True


class ServiceRequestWithInvoice(BaseModel):
    request: ServiceRequestRead
    invoice: InvoiceRead


class JobApplicationUpdate(BaseModel):
    status: Optional[str] = None


class JobApplicationRead(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    position: str
    motivation_letter_text: Optional[str] = None
    cv_path: Optional[str] = None
    letter_path: Optional[str] = None
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str


class ContactUpdate(BaseModel):
    status: Optional[str] = None


class ContactRead(ContactCreate):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class CommunicationCreate(BaseModel):
    sender_name: str
    sender_role: str = "client"
    message: str


class CommunicationUpdate(BaseModel):
    status: Optional[str] = None
    message: Optional[str] = None


class CommunicationRead(CommunicationCreate):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
