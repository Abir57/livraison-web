from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, Float, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False, unique=True)
    description = Column(Text, nullable=False)
    price = Column(Float, nullable=False, default=0)
    duration_days = Column(Integer, nullable=False, default=1)
    icon = Column(String(50), nullable=False, default="package")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    requests = relationship("ServiceRequest", back_populates="service", cascade="all, delete-orphan")


class ServiceRequest(Base):
    __tablename__ = "service_requests"

    id = Column(Integer, primary_key=True, index=True)
    service_id = Column(Integer, ForeignKey("services.id"), nullable=False)
    full_name = Column(String(160), nullable=False)
    email = Column(String(160), nullable=False)
    phone = Column(String(40), nullable=False)
    address = Column(String(255), nullable=True)
    city = Column(String(120), nullable=True)
    details = Column(Text, nullable=True)
    preferred_date = Column(String(40), nullable=True)
    is_vip = Column(Boolean, default=False)
    status = Column(String(20), nullable=False, default="pending")  # pending | approved | cancelled | done
    created_at = Column(DateTime, server_default=func.now())

    service = relationship("Service", back_populates="requests")
    invoice = relationship("Invoice", back_populates="request", uselist=False, cascade="all, delete-orphan")


class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(40), unique=True, nullable=False, index=True)
    service_request_id = Column(Integer, ForeignKey("service_requests.id"), nullable=False)
    customer_name = Column(String(160), nullable=False)
    customer_email = Column(String(160), nullable=False)
    amount = Column(Float, nullable=False)
    billing_cycle = Column(String(20), nullable=False, default="one-time")  # one-time | monthly
    status = Column(String(20), nullable=False, default="issued")  # issued | pending | paid | cancelled
    due_date = Column(String(40), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

    request = relationship("ServiceRequest", back_populates="invoice")


class JobApplication(Base):
    __tablename__ = "job_applications"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(160), nullable=False)
    email = Column(String(160), nullable=False)
    phone = Column(String(40), nullable=False)
    position = Column(String(120), nullable=False)
    motivation_letter_text = Column(Text, nullable=True)
    cv_path = Column(String(255), nullable=True)
    letter_path = Column(String(255), nullable=True)
    status = Column(String(20), nullable=False, default="received")
    created_at = Column(DateTime, server_default=func.now())


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False)
    email = Column(String(160), nullable=False)
    subject = Column(String(160), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="new")
    created_at = Column(DateTime, server_default=func.now())


class CommunicationMessage(Base):
    __tablename__ = "communication_messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_name = Column(String(160), nullable=False)
    sender_role = Column(String(60), nullable=False, default="client")
    message = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="active")  # active | cancelled
    created_at = Column(DateTime, server_default=func.now())
