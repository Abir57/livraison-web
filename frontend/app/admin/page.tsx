"use client";

import { useEffect, useState } from "react";
import SectionTitle from "@/components/SectionTitle";
import { api } from "@/lib/api";

type ViewKey = "dashboard" | "services" | "requests" | "invoices" | "jobs" | "contacts" | "communications";

const tabs: { key: ViewKey; label: string }[] = [
  { key: "dashboard", label: "Tableau" },
  { key: "services", label: "Services" },
  { key: "requests", label: "Demandes" },
  { key: "invoices", label: "Factures" },
  { key: "jobs", label: "Candidatures" },
  { key: "contacts", label: "Contacts" },
];

function formatDate(value?: string) {
  if (!value) return "-";
  try {
    return new Date(value).toLocaleString("fr-FR");
  } catch {
    return value;
  }
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<ViewKey>("dashboard");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: 0,
    duration_days: 1,
    icon: "package",
    active: true,
  });

  async function load() {
    setLoading(true);
    try {
      const overview = await api.adminOverview();
      setData(overview);
    } catch (err: any) {
      setStatus(err.message || "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [refreshKey]);

  const stats = data?.stats || {};
  const services = data?.services || [];
  const requests = data?.requests || [];
  const invoices = data?.invoices || [];
  const jobs = data?.jobs || [];
  const contacts = data?.contacts || [];
  const communications = data?.communications || [];

  function refresh() {
    setRefreshKey((v) => v + 1);
  }

  async function createService(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Création du service...");
    try {
      await api.adminCreateService(serviceForm);
      setServiceForm({ name: "", description: "", price: 0, duration_days: 1, icon: "package", active: true });
      setStatus("Service créé.");
      refresh();
    } catch (err: any) {
      setStatus(err.message || "Erreur");
    }
  }

  async function changeRequestStatus(id: number, statusValue: string) {
    await api.adminUpdateRequest(id, { status: statusValue });
    refresh();
  }

  async function changeInvoiceStatus(id: number, statusValue: string) {
    await api.adminUpdateInvoice(id, { status: statusValue });
    refresh();
  }

  async function changeJobStatus(id: number, statusValue: string) {
    await api.adminUpdateJob(id, { status: statusValue });
    refresh();
  }

  async function changeContactStatus(id: number, statusValue: string) {
    await api.adminUpdateContact(id, { status: statusValue });
    refresh();
  }

  async function cancelCommunication(id: number) {
    await api.adminCancelCommunication(id);
    refresh();
  }

  return (
    <div className="space-y-10">
      <SectionTitle
        eyebrow="Admin"
        title="Espace d'administration"
        description="Gérer les services, demandes, factures, candidatures, contacts et communications depuis un seul endroit."
      />

      <div className="flex flex-wrap gap-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-2xl px-4 py-2 text-sm transition ${
              activeTab === tab.key ? "bg-orange-500 text-black" : "border border-white/10 bg-white/5 text-white/80"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {status ? <p className="text-white/70">{status}</p> : null}

      {loading ? (
        <p className="text-white/60">Chargement...</p>
      ) : (
        <>
          {activeTab === "dashboard" ? (
            <div className="grid gap-5 md:grid-cols-3 xl:grid-cols-6">
              {[
                ["Services", stats.services],
                ["Demandes", stats.requests],
                ["Factures", stats.invoices],
                ["Candidatures", stats.jobs],
                ["Contacts", stats.contacts],
                ["Communications", stats.communications],
              ].map(([label, value]) => (
                <div key={String(label)} className="soft-card rounded-[28px] p-5">
                  <div className="text-sm text-white/55">{String(label)}</div>
                  <div className="mt-2 text-3xl font-semibold text-orange-400">{String(value ?? 0)}</div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "services" ? (
            <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
              <form onSubmit={createService} className="soft-card rounded-[30px] p-6">
                <h3 className="text-2xl font-semibold">Créer un service</h3>
                <div className="mt-6 grid gap-4">
                  <input className="input" placeholder="Nom" value={serviceForm.name} onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })} />
                  <textarea className="input min-h-32" placeholder="Description" value={serviceForm.description} onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })} />
                  <input className="input" type="number" placeholder="Prix" value={serviceForm.price} onChange={(e) => setServiceForm({ ...serviceForm, price: Number(e.target.value) })} />
                  <input className="input" type="number" placeholder="Durée en jours" value={serviceForm.duration_days} onChange={(e) => setServiceForm({ ...serviceForm, duration_days: Number(e.target.value) })} />
                  <input className="input" placeholder="Icône" value={serviceForm.icon} onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })} />
                  <button className="rounded-2xl bg-orange-500 px-6 py-4 font-medium text-black">Ajouter</button>
                </div>
              </form>

              <div className="space-y-4">
                {services.map((service: any) => (
                  <div key={service.id} className="soft-card rounded-[28px] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-semibold">{service.name}</div>
                        <div className="text-sm text-white/60">{service.description}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-orange-400">{service.price} DT</div>
                        <div className="text-xs text-white/55">#{service.id}</div>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={async () => { await api.adminUpdateService(service.id, { active: !service.active }); refresh(); }}
                        className="rounded-2xl border border-white/10 px-4 py-2 text-sm"
                      >
                        {service.active ? "Désactiver" : "Activer"}
                      </button>
                      <button
                        onClick={async () => { await api.adminDeleteService(service.id); refresh(); }}
                        className="rounded-2xl border border-red-500/30 px-4 py-2 text-sm text-red-200"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {activeTab === "requests" ? (
            <div className="space-y-4">
              {requests.map((request: any) => (
                <div key={request.id} className="soft-card rounded-[28px] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold">{request.full_name}</div>
                      <div className="text-sm text-white/60">{request.email} · {request.phone}</div>
                      <div className="text-sm text-white/55">Service #{request.service_id} · {request.city || "-"} · {formatDate(request.created_at)}</div>
                      <div className="mt-2 text-sm text-white/70">{request.details || "Aucun détail"}</div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-orange-400">{request.status}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["pending", "approved", "cancelled", "done"].map((s) => (
                      <button key={s} onClick={() => changeRequestStatus(request.id, s)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm">
                        {s}
                      </button>
                    ))}
                    <button
                      onClick={async () => { await api.adminDeleteRequest(request.id); refresh(); }}
                      className="rounded-2xl border border-red-500/30 px-4 py-2 text-sm text-red-200"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "invoices" ? (
            <div className="space-y-4">
              {invoices.map((invoice: any) => (
                <div key={invoice.id} className="soft-card rounded-[28px] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold">{invoice.invoice_number}</div>
                      <div className="text-sm text-white/60">{invoice.customer_name} · {invoice.customer_email}</div>
                      <div className="text-sm text-white/55">Montant: {invoice.amount} DT · Échéance: {invoice.due_date || "-"}</div>
                      <div className="mt-2 text-sm text-white/70">{invoice.notes || "Aucune note"}</div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-orange-400">{invoice.status}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["issued", "pending", "paid", "cancelled"].map((s) => (
                      <button key={s} onClick={() => changeInvoiceStatus(invoice.id, s)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "jobs" ? (
            <div className="space-y-4">
              {jobs.map((job: any) => (
                <div key={job.id} className="soft-card rounded-[28px] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold">{job.full_name}</div>
                      <div className="text-sm text-white/60">{job.position} · {job.email} · {job.phone}</div>
                      <div className="text-sm text-white/55">{formatDate(job.created_at)}</div>
                      <div className="mt-2 text-sm text-white/70">{job.motivation_letter_text || "Pas de lettre texte"}</div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-orange-400">{job.status}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["received", "reviewing", "accepted", "rejected"].map((s) => (
                      <button key={s} onClick={() => changeJobStatus(job.id, s)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm">
                        {s}
                      </button>
                    ))}
                    <button
                      onClick={async () => { await api.adminDeleteJob(job.id); refresh(); }}
                      className="rounded-2xl border border-red-500/30 px-4 py-2 text-sm text-red-200"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "contacts" ? (
            <div className="space-y-4">
              {contacts.map((contact: any) => (
                <div key={contact.id} className="soft-card rounded-[28px] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold">{contact.name}</div>
                      <div className="text-sm text-white/60">{contact.email} · {contact.subject}</div>
                      <div className="text-sm text-white/55">{formatDate(contact.created_at)}</div>
                      <div className="mt-2 text-sm text-white/70">{contact.message}</div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-orange-400">{contact.status}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["new", "read", "archived"].map((s) => (
                      <button key={s} onClick={() => changeContactStatus(contact.id, s)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm">
                        {s}
                      </button>
                    ))}
                    <button
                      onClick={async () => { await api.adminDeleteContact(contact.id); refresh(); }}
                      className="rounded-2xl border border-red-500/30 px-4 py-2 text-sm text-red-200"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          {activeTab === "communications" ? (
            <div className="space-y-4">
              {communications.map((communication: any) => (
                <div key={communication.id} className="soft-card rounded-[28px] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-lg font-semibold">{communication.sender_name}</div>
                      <div className="text-sm text-white/60">{communication.sender_role} · {formatDate(communication.created_at)}</div>
                      <div className="mt-2 text-sm text-white/70">{communication.message}</div>
                    </div>
                    <div className="text-right">
                      <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-orange-400">{communication.status}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => cancelCommunication(communication.id)} className="rounded-2xl border border-white/10 px-4 py-2 text-sm">
                      Annuler communication
                    </button>
                    <button
                      onClick={async () => { await api.adminDeleteCommunication(communication.id); refresh(); }}
                      className="rounded-2xl border border-red-500/30 px-4 py-2 text-sm text-red-200"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
