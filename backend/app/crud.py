from datetime import datetime, timedelta
from pathlib import Path
import uuid

from sqlalchemy import desc
from sqlalchemy.orm import Session

from app import models, schemas
from app.core.config import settings


def seed_services(db: Session):
    if db.query(models.Service).count() == 0:
        defaults = [
            models.Service(
                name="Déménagement",
                description="Service complet de déménagement pour maisons, appartements et bureaux.",
                price=180,
                duration_days=1,
                icon="truck",
            ),
            models.Service(
                name="Livraison",
                description="Livraison rapide et sécurisée de colis, meubles et équipements.",
                price=60,
                duration_days=1,
                icon="package",
            ),
            models.Service(
                name="Montage et installation",
                description="Montage des meubles et installation sur site.",
                price=90,
                duration_days=1,
                icon="tools",
            ),
            models.Service(
                name="Autre service nécessaire",
                description="Service personnalisé selon votre besoin spécifique.",
                price=120,
                duration_days=2,
                icon="sparkles",
            ),
        ]
        db.add_all(defaults)
        db.commit()


def list_services(db: Session):
    return db.query(models.Service).order_by(models.Service.id.asc()).all()


def create_service(db: Session, data: schemas.ServiceCreate):
    service = models.Service(**data.model_dump())
    db.add(service)
    db.commit()
    db.refresh(service)
    return service


def update_service(db: Session, service_id: int, data: schemas.ServiceUpdate):
    service = db.query(models.Service).filter(models.Service.id == service_id).first()
    if not service:
        return None

    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(service, key, value)

    db.commit()
    db.refresh(service)
    return service


def delete_service(db: Session, service_id: int):
    service = db.query(models.Service).filter(models.Service.id == service_id).first()
    if not service:
        return False
    db.delete(service)
    db.commit()
    return True


def generate_invoice_number(db: Session):
    prefix = datetime.utcnow().strftime("INV-%Y%m")
    last = (
        db.query(models.Invoice)
        .filter(models.Invoice.invoice_number.like(f"{prefix}%"))
        .order_by(desc(models.Invoice.id))
        .first()
    )
    if not last:
        seq = 1
    else:
        try:
            seq = int(last.invoice_number.split("-")[-1]) + 1
        except Exception:
            seq = last.id + 1
    return f"{prefix}-{seq:04d}"


def next_month_iso():
    today = datetime.utcnow().date()
    year = today.year + (1 if today.month == 12 else 0)
    month = 1 if today.month == 12 else today.month + 1
    return f"{year:04d}-{month:02d}-01"


def create_service_request(db: Session, data: schemas.ServiceRequestCreate):
    service = db.query(models.Service).filter(models.Service.id == data.service_id).first()
    if not service:
        raise ValueError("Service introuvable")

    request = models.ServiceRequest(**data.model_dump(), status="pending")
    db.add(request)
    db.flush()

    invoice_number = generate_invoice_number(db)
    due_date = next_month_iso() if data.is_vip else (datetime.utcnow() + timedelta(days=7)).date().isoformat()
    status = "pending" if data.is_vip else "issued"
    billing_cycle = "monthly" if data.is_vip else "one-time"
    notes = "Client VIP: facture mensuelle automatique." if data.is_vip else f"Facture générée automatiquement pour {service.name}."

    invoice = models.Invoice(
        invoice_number=invoice_number,
        service_request_id=request.id,
        customer_name=data.full_name,
        customer_email=data.email,
        amount=service.price,
        billing_cycle=billing_cycle,
        status=status,
        due_date=due_date,
        notes=notes,
    )
    db.add(invoice)
    db.commit()
    db.refresh(request)
    db.refresh(invoice)
    return request, invoice


def list_requests(db: Session):
    return db.query(models.ServiceRequest).order_by(models.ServiceRequest.id.desc()).all()


def update_request_status(db: Session, request_id: int, status: str):
    request = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == request_id).first()
    if not request:
        return None
    request.status = status
    db.commit()
    db.refresh(request)
    return request


def delete_request(db: Session, request_id: int):
    request = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == request_id).first()
    if not request:
        return False
    db.delete(request)
    db.commit()
    return True


def list_invoices(db: Session):
    return db.query(models.Invoice).order_by(models.Invoice.id.desc()).all()


def update_invoice(db: Session, invoice_id: int, data: schemas.InvoiceUpdate):
    invoice = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
    if not invoice:
        return None
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(invoice, key, value)
    db.commit()
    db.refresh(invoice)
    return invoice


def list_job_applications(db: Session):
    return db.query(models.JobApplication).order_by(models.JobApplication.id.desc()).all()


def update_job_application(db: Session, application_id: int, data: schemas.JobApplicationUpdate):
    app = db.query(models.JobApplication).filter(models.JobApplication.id == application_id).first()
    if not app:
        return None
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(app, key, value)
    db.commit()
    db.refresh(app)
    return app


def delete_job_application(db: Session, application_id: int):
    app = db.query(models.JobApplication).filter(models.JobApplication.id == application_id).first()
    if not app:
        return False
    db.delete(app)
    db.commit()
    return True


def create_job_application(
    db: Session,
    full_name: str,
    email: str,
    phone: str,
    position: str,
    motivation_letter_text: str | None,
    cv_file,
    letter_file,
):
    uploads = Path(settings.upload_dir)
    uploads.mkdir(parents=True, exist_ok=True)

    cv_path = None
    if cv_file is not None:
        cv_name = f"{uuid.uuid4().hex}_{cv_file.filename}"
        cv_path = str(uploads / cv_name)
        with open(cv_path, "wb") as buffer:
            buffer.write(cv_file.file.read())

    letter_path = None
    if letter_file is not None:
        letter_name = f"{uuid.uuid4().hex}_{letter_file.filename}"
        letter_path = str(uploads / letter_name)
        with open(letter_path, "wb") as buffer:
            buffer.write(letter_file.file.read())

    app = models.JobApplication(
        full_name=full_name,
        email=email,
        phone=phone,
        position=position,
        motivation_letter_text=motivation_letter_text,
        cv_path=cv_path,
        letter_path=letter_path,
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return app


def list_contacts(db: Session):
    return db.query(models.ContactMessage).order_by(models.ContactMessage.id.desc()).all()


def update_contact(db: Session, contact_id: int, data: schemas.ContactUpdate):
    contact = db.query(models.ContactMessage).filter(models.ContactMessage.id == contact_id).first()
    if not contact:
        return None
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(contact, key, value)
    db.commit()
    db.refresh(contact)
    return contact


def delete_contact(db: Session, contact_id: int):
    contact = db.query(models.ContactMessage).filter(models.ContactMessage.id == contact_id).first()
    if not contact:
        return False
    db.delete(contact)
    db.commit()
    return True


def create_contact(db: Session, data: schemas.ContactCreate):
    obj = models.ContactMessage(**data.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def list_communications(db: Session):
    return db.query(models.CommunicationMessage).order_by(models.CommunicationMessage.id.desc()).all()


def create_communication(db: Session, data: schemas.CommunicationCreate):
    obj = models.CommunicationMessage(**data.model_dump(), status="active")
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


def update_communication(db: Session, communication_id: int, data: schemas.CommunicationUpdate):
    obj = db.query(models.CommunicationMessage).filter(models.CommunicationMessage.id == communication_id).first()
    if not obj:
        return None
    payload = data.model_dump(exclude_unset=True)
    for key, value in payload.items():
        setattr(obj, key, value)
    db.commit()
    db.refresh(obj)
    return obj


def cancel_communication(db: Session, communication_id: int):
    return update_communication(db, communication_id, schemas.CommunicationUpdate(status="cancelled"))


def delete_communication(db: Session, communication_id: int):
    obj = db.query(models.CommunicationMessage).filter(models.CommunicationMessage.id == communication_id).first()
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True


def dashboard_stats(db: Session):
    return {
        "services": db.query(models.Service).count(),
        "requests": db.query(models.ServiceRequest).count(),
        "invoices": db.query(models.Invoice).count(),
        "jobs": db.query(models.JobApplication).count(),
        "contacts": db.query(models.ContactMessage).count(),
        "communications": db.query(models.CommunicationMessage).count(),
    }
