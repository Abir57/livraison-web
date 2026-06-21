from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.core.config import settings
from app.database import Base, engine, SessionLocal
from app import schemas, crud

Base.metadata.create_all(bind=engine)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.on_event("startup")
def startup_seed():
    db = SessionLocal()
    try:
        crud.seed_services(db)
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/stats")
def stats(db: Session = Depends(get_db)):
    return crud.dashboard_stats(db)


@app.get("/api/services", response_model=list[schemas.ServiceRead])
def get_services(db: Session = Depends(get_db)):
    return crud.list_services(db)


@app.post("/api/services", response_model=schemas.ServiceRead)
def post_service(payload: schemas.ServiceCreate, db: Session = Depends(get_db)):
    return crud.create_service(db, payload)


@app.get("/api/service-requests", response_model=list[schemas.ServiceRequestRead])
def get_requests(db: Session = Depends(get_db)):
    return crud.list_requests(db)


@app.post("/api/service-requests", response_model=schemas.ServiceRequestWithInvoice)
def post_request(payload: schemas.ServiceRequestCreate, db: Session = Depends(get_db)):
    try:
        request, invoice = crud.create_service_request(db, payload)
        return {"request": request, "invoice": invoice}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@app.get("/api/invoices", response_model=list[schemas.InvoiceRead])
def get_invoices(db: Session = Depends(get_db)):
    return crud.list_invoices(db)


@app.get("/api/jobs", response_model=list[schemas.JobApplicationRead])
def get_jobs(db: Session = Depends(get_db)):
    return crud.list_job_applications(db)


@app.post("/api/jobs", response_model=schemas.JobApplicationRead)
async def apply_job(
    full_name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    position: str = Form(...),
    motivation_letter_text: str | None = Form(None),
    cv_file: UploadFile | None = File(None),
    letter_file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    return crud.create_job_application(
        db=db,
        full_name=full_name,
        email=email,
        phone=phone,
        position=position,
        motivation_letter_text=motivation_letter_text,
        cv_file=cv_file,
        letter_file=letter_file,
    )


@app.get("/api/contact", response_model=list[schemas.ContactRead])
def get_contacts(db: Session = Depends(get_db)):
    return crud.list_contacts(db)


@app.post("/api/contact", response_model=schemas.ContactRead)
def post_contact(payload: schemas.ContactCreate, db: Session = Depends(get_db)):
    return crud.create_contact(db, payload)


@app.get("/api/communications", response_model=list[schemas.CommunicationRead])
def get_communications(db: Session = Depends(get_db)):
    return crud.list_communications(db)


@app.post("/api/communications", response_model=schemas.CommunicationRead)
def post_communication(payload: schemas.CommunicationCreate, db: Session = Depends(get_db)):
    return crud.create_communication(db, payload)


@app.get("/api/dashboard")
def dashboard(db: Session = Depends(get_db)):
    return crud.dashboard_stats(db)


@app.get("/api/admin/overview")
def admin_overview(db: Session = Depends(get_db)):
    stats = crud.dashboard_stats(db)
    return {
        "stats": stats,
        "services": crud.list_services(db),
        "requests": crud.list_requests(db),
        "invoices": crud.list_invoices(db),
        "jobs": crud.list_job_applications(db),
        "contacts": crud.list_contacts(db),
        "communications": crud.list_communications(db),
    }


@app.get("/api/admin/services", response_model=list[schemas.ServiceRead])
def admin_services(db: Session = Depends(get_db)):
    return crud.list_services(db)


@app.post("/api/admin/services", response_model=schemas.ServiceRead)
def admin_create_service(payload: schemas.ServiceCreate, db: Session = Depends(get_db)):
    return crud.create_service(db, payload)


@app.patch("/api/admin/services/{service_id}", response_model=schemas.ServiceRead)
def admin_update_service(service_id: int, payload: schemas.ServiceUpdate, db: Session = Depends(get_db)):
    service = crud.update_service(db, service_id, payload)
    if not service:
        raise HTTPException(status_code=404, detail="Service introuvable")
    return service


@app.delete("/api/admin/services/{service_id}")
def admin_delete_service(service_id: int, db: Session = Depends(get_db)):
    if not crud.delete_service(db, service_id):
        raise HTTPException(status_code=404, detail="Service introuvable")
    return {"ok": True}


@app.get("/api/admin/service-requests", response_model=list[schemas.ServiceRequestRead])
def admin_requests(db: Session = Depends(get_db)):
    return crud.list_requests(db)


@app.patch("/api/admin/service-requests/{request_id}", response_model=schemas.ServiceRequestRead)
def admin_update_request(request_id: int, payload: schemas.ServiceRequestUpdate, db: Session = Depends(get_db)):
    if not payload.status:
        raise HTTPException(status_code=400, detail="status requis")
    request = crud.update_request_status(db, request_id, payload.status)
    if not request:
        raise HTTPException(status_code=404, detail="Demande introuvable")
    return request


@app.delete("/api/admin/service-requests/{request_id}")
def admin_delete_request(request_id: int, db: Session = Depends(get_db)):
    if not crud.delete_request(db, request_id):
        raise HTTPException(status_code=404, detail="Demande introuvable")
    return {"ok": True}


@app.get("/api/admin/invoices", response_model=list[schemas.InvoiceRead])
def admin_invoices(db: Session = Depends(get_db)):
    return crud.list_invoices(db)


@app.patch("/api/admin/invoices/{invoice_id}", response_model=schemas.InvoiceRead)
def admin_update_invoice(invoice_id: int, payload: schemas.InvoiceUpdate, db: Session = Depends(get_db)):
    invoice = crud.update_invoice(db, invoice_id, payload)
    if not invoice:
        raise HTTPException(status_code=404, detail="Facture introuvable")
    return invoice


@app.get("/api/admin/jobs", response_model=list[schemas.JobApplicationRead])
def admin_jobs(db: Session = Depends(get_db)):
    return crud.list_job_applications(db)


@app.patch("/api/admin/jobs/{application_id}", response_model=schemas.JobApplicationRead)
def admin_update_job(application_id: int, payload: schemas.JobApplicationUpdate, db: Session = Depends(get_db)):
    app_obj = crud.update_job_application(db, application_id, payload)
    if not app_obj:
        raise HTTPException(status_code=404, detail="Candidature introuvable")
    return app_obj


@app.delete("/api/admin/jobs/{application_id}")
def admin_delete_job(application_id: int, db: Session = Depends(get_db)):
    if not crud.delete_job_application(db, application_id):
        raise HTTPException(status_code=404, detail="Candidature introuvable")
    return {"ok": True}


@app.get("/api/admin/contacts", response_model=list[schemas.ContactRead])
def admin_contacts(db: Session = Depends(get_db)):
    return crud.list_contacts(db)


@app.patch("/api/admin/contacts/{contact_id}", response_model=schemas.ContactRead)
def admin_update_contact(contact_id: int, payload: schemas.ContactUpdate, db: Session = Depends(get_db)):
    contact = crud.update_contact(db, contact_id, payload)
    if not contact:
        raise HTTPException(status_code=404, detail="Contact introuvable")
    return contact


@app.delete("/api/admin/contacts/{contact_id}")
def admin_delete_contact(contact_id: int, db: Session = Depends(get_db)):
    if not crud.delete_contact(db, contact_id):
        raise HTTPException(status_code=404, detail="Contact introuvable")
    return {"ok": True}


@app.get("/api/admin/communications", response_model=list[schemas.CommunicationRead])
def admin_communications(db: Session = Depends(get_db)):
    return crud.list_communications(db)


@app.patch("/api/admin/communications/{communication_id}", response_model=schemas.CommunicationRead)
def admin_update_communication(communication_id: int, payload: schemas.CommunicationUpdate, db: Session = Depends(get_db)):
    communication = crud.update_communication(db, communication_id, payload)
    if not communication:
        raise HTTPException(status_code=404, detail="Communication introuvable")
    return communication


@app.post("/api/admin/communications/{communication_id}/cancel", response_model=schemas.CommunicationRead)
def admin_cancel_communication(communication_id: int, db: Session = Depends(get_db)):
    communication = crud.cancel_communication(db, communication_id)
    if not communication:
        raise HTTPException(status_code=404, detail="Communication introuvable")
    return communication


@app.delete("/api/admin/communications/{communication_id}")
def admin_delete_communication(communication_id: int, db: Session = Depends(get_db)):
    if not crud.delete_communication(db, communication_id):
        raise HTTPException(status_code=404, detail="Communication introuvable")
    return {"ok": True}
