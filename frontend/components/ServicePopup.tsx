"use client";

import { useMemo, useState } from "react";
import { BadgeInfo, Download, X } from "lucide-react";
import { api } from "@/lib/api";

type Service = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  icon: string;
};

type ResultState =
  | null
  | {
      request: {
        id: number;
      };
      invoice: {
        id: number;
        invoice_number: string;
        customer_name: string;
        customer_email: string;
        amount: number;
        billing_cycle: string;
        status: string;
        due_date?: string | null;
        notes?: string | null;
      };
    }
  | {
      error: string;
    };

function currencyEUR(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export default function ServicePopup({
  service,
  onClose,
}: {
  service: Service;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResultState>(null);

  const formType = useMemo(() => {
    const name = service.name.toLowerCase();
    if (name.includes("déménagement")) return "moving";
    if (name.includes("livraison")) return "delivery";
    if (name.includes("montage")) return "assembly";
    return "other";
  }, [service.name]);

  const [form, setForm] = useState<Record<string, string | boolean>>({
    full_name: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    preferred_date: "",
    details: "",
    is_vip: false,

    pickup_address: "",
    delivery_address: "",
    floor: "",
    elevator: "non",
    item_type: "",

    package_type: "",
    package_count: "",
    delivery_note: "",

    furniture_type: "",
    items_count: "",
    installation_note: "",

    service_type: "",
    custom_need: "",
  });

  function setField(name: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function buildDetails() {
    const lines: string[] = [];

    if (formType === "moving") {
      lines.push(`Type: Déménagement`);
      lines.push(`Adresse de départ: ${form.pickup_address || "-"}`);
      lines.push(`Adresse d'arrivée: ${form.delivery_address || "-"}`);
      lines.push(`Étage: ${form.floor || "-"}`);
      lines.push(`Ascenseur: ${form.elevator || "-"}`);
      lines.push(`Nature des objets: ${form.item_type || "-"}`);
    }

    if (formType === "delivery") {
      lines.push(`Type: Livraison`);
      lines.push(`Adresse d'enlèvement: ${form.pickup_address || "-"}`);
      lines.push(`Adresse de livraison: ${form.delivery_address || "-"}`);
      lines.push(`Type de colis: ${form.package_type || "-"}`);
      lines.push(`Nombre de colis: ${form.package_count || "-"}`);
      lines.push(`Note de livraison: ${form.delivery_note || "-"}`);
    }

    if (formType === "assembly") {
      lines.push(`Type: Montage et installation`);
      lines.push(`Adresse: ${form.address || "-"}`);
      lines.push(`Type de mobilier: ${form.furniture_type || "-"}`);
      lines.push(`Nombre d'éléments: ${form.items_count || "-"}`);
      lines.push(`Note d'installation: ${form.installation_note || "-"}`);
    }

    if (formType === "other") {
      lines.push(`Type: Autre service nécessaire`);
      lines.push(`Service demandé: ${form.service_type || "-"}`);
      lines.push(`Adresse: ${form.address || "-"}`);
      lines.push(`Besoin détaillé: ${form.custom_need || "-"}`);
    }

    if (form.city) lines.push(`Ville: ${form.city}`);
    if (form.preferred_date) lines.push(`Date souhaitée: ${form.preferred_date}`);
    if (form.details) lines.push(`Détails supplémentaires: ${form.details}`);
    lines.push(`Client VIP: ${form.is_vip ? "oui" : "non"}`);

    return lines.join("\n");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const payload = {
        service_id: service.id,
        full_name: String(form.full_name || ""),
        email: String(form.email || ""),
        phone: String(form.phone || ""),
        address: String(form.address || form.pickup_address || ""),
        city: String(form.city || ""),
        details: buildDetails(),
        preferred_date: String(form.preferred_date || ""),
        is_vip: Boolean(form.is_vip),
      };

      const data = await api.createServiceRequest(payload);
      setResult(data);
    } catch (err: any) {
      setResult({ error: err?.message || "Erreur lors de l'envoi" });
    } finally {
      setLoading(false);
    }
  }

  function downloadInvoice() {
    if (!result || "error" in result) return;

    const invoice = result.invoice;
    const html = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Facture ${invoice.invoice_number}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 40px; background: #f5f5f5; color: #111; }
    .card { max-width: 820px; margin: 0 auto; background: #fff; border-radius: 18px; padding: 28px; box-shadow: 0 10px 30px rgba(0,0,0,.08); }
    .top { display:flex; justify-content: space-between; gap: 20px; align-items: flex-start; border-bottom: 1px solid #eee; padding-bottom: 18px; margin-bottom: 18px; }
    .brand { color: #f97316; font-size: 24px; font-weight: 700; }
    .muted { color: #666; font-size: 14px; }
    .grid { display:grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 18px; }
    .box { border: 1px solid #eee; border-radius: 14px; padding: 14px; }
    .label { color:#777; font-size: 12px; text-transform: uppercase; letter-spacing: .08em; }
    .value { font-size: 16px; font-weight: 700; margin-top: 6px; }
    .amount { font-size: 30px; font-weight: 800; color: #f97316; }
    .footer { margin-top: 24px; padding-top: 18px; border-top: 1px solid #eee; color: #666; font-size: 13px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div>
        <div class="brand">Livraison Pro</div>
        <div class="muted">Facture générée automatiquement</div>
      </div>
      <div>
        <div class="label">N° Facture</div>
        <div class="value">${invoice.invoice_number}</div>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="label">Client</div>
        <div class="value">${invoice.customer_name}</div>
        <div class="muted">${invoice.customer_email}</div>
      </div>
      <div class="box">
        <div class="label">Montant</div>
        <div class="amount">${currencyEUR(invoice.amount)}</div>
      </div>
      <div class="box">
        <div class="label">Cycle</div>
        <div class="value">${invoice.billing_cycle}</div>
      </div>
      <div class="box">
        <div class="label">Statut</div>
        <div class="value">${invoice.status}</div>
      </div>
      <div class="box">
        <div class="label">Date d'échéance</div>
        <div class="value">${invoice.due_date || "-"}</div>
      </div>
      <div class="box">
        <div class="label">Service</div>
        <div class="value">${service.name}</div>
      </div>
    </div>

    <div class="box" style="margin-top:14px;">
      <div class="label">Notes</div>
      <div class="value" style="font-size:14px;font-weight:400;">${invoice.notes || "-"}</div>
    </div>

    <div class="footer">
      Merci pour votre confiance.
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `facture-${invoice.invoice_number}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 py-8">
      <div className="glass relative w-full max-w-3xl rounded-[28px] p-5 md:p-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-2xl border border-white/10 p-2 text-white/70 transition hover:text-white"
          aria-label="Fermer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 flex items-start gap-3">
          <div className="rounded-2xl bg-orange-500/15 p-3 text-orange-400">
            <BadgeInfo className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-2xl font-semibold">{service.name}</h3>
            <p className="mt-1 text-white/60">{service.description}</p>
            <div className="mt-2 text-sm text-orange-300">
              À partir de {currencyEUR(Number(service.price || 0))}
            </div>
          </div>
        </div>

        {!result ? (
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            <input
              className="input"
              placeholder="Nom complet"
              value={String(form.full_name)}
              onChange={(e) => setField("full_name", e.target.value)}
            />
            <input
              className="input"
              placeholder="Email"
              value={String(form.email)}
              onChange={(e) => setField("email", e.target.value)}
            />
            <input
              className="input"
              placeholder="Téléphone"
              value={String(form.phone)}
              onChange={(e) => setField("phone", e.target.value)}
            />
            <input
              className="input"
              placeholder="Ville"
              value={String(form.city)}
              onChange={(e) => setField("city", e.target.value)}
            />

            {formType === "moving" && (
              <>
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse de départ"
                  value={String(form.pickup_address)}
                  onChange={(e) => setField("pickup_address", e.target.value)}
                />
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse d'arrivée"
                  value={String(form.delivery_address)}
                  onChange={(e) => setField("delivery_address", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Étage"
                  value={String(form.floor)}
                  onChange={(e) => setField("floor", e.target.value)}
                />
                <select
                  className="input"
                  value={String(form.elevator)}
                  onChange={(e) => setField("elevator", e.target.value)}
                >
                  <option value="non">Sans ascenseur</option>
                  <option value="oui">Avec ascenseur</option>
                </select>
                <input
                  className="input md:col-span-2"
                  placeholder="Type d'objets à déménager"
                  value={String(form.item_type)}
                  onChange={(e) => setField("item_type", e.target.value)}
                />
              </>
            )}

            {formType === "delivery" && (
              <>
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse d'enlèvement"
                  value={String(form.pickup_address)}
                  onChange={(e) => setField("pickup_address", e.target.value)}
                />
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse de livraison"
                  value={String(form.delivery_address)}
                  onChange={(e) => setField("delivery_address", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Type de colis"
                  value={String(form.package_type)}
                  onChange={(e) => setField("package_type", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Nombre de colis"
                  value={String(form.package_count)}
                  onChange={(e) => setField("package_count", e.target.value)}
                />
                <input
                  className="input md:col-span-2"
                  placeholder="Note de livraison"
                  value={String(form.delivery_note)}
                  onChange={(e) => setField("delivery_note", e.target.value)}
                />
              </>
            )}

            {formType === "assembly" && (
              <>
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse"
                  value={String(form.address)}
                  onChange={(e) => setField("address", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Type de mobilier"
                  value={String(form.furniture_type)}
                  onChange={(e) => setField("furniture_type", e.target.value)}
                />
                <input
                  className="input"
                  placeholder="Nombre d'éléments"
                  value={String(form.items_count)}
                  onChange={(e) => setField("items_count", e.target.value)}
                />
                <input
                  className="input md:col-span-2"
                  placeholder="Note d'installation"
                  value={String(form.installation_note)}
                  onChange={(e) => setField("installation_note", e.target.value)}
                />
              </>
            )}

            {formType === "other" && (
              <>
                <input
                  className="input md:col-span-2"
                  placeholder="Type de service demandé"
                  value={String(form.service_type)}
                  onChange={(e) => setField("service_type", e.target.value)}
                />
                <input
                  className="input md:col-span-2"
                  placeholder="Adresse"
                  value={String(form.address)}
                  onChange={(e) => setField("address", e.target.value)}
                />
                <textarea
                  className="input min-h-32 md:col-span-2"
                  placeholder="Décris ton besoin"
                  value={String(form.custom_need)}
                  onChange={(e) => setField("custom_need", e.target.value)}
                />
              </>
            )}

            <input
              className="input md:col-span-2"
              type="date"
              value={String(form.preferred_date)}
              onChange={(e) => setField("preferred_date", e.target.value)}
            />

            <textarea
              className="input min-h-32 md:col-span-2"
              placeholder="Détails supplémentaires"
              value={String(form.details)}
              onChange={(e) => setField("details", e.target.value)}
            />

            <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 md:col-span-2">
              <input
                type="checkbox"
                checked={Boolean(form.is_vip)}
                onChange={(e) => setField("is_vip", e.target.checked)}
              />
              <span className="text-sm text-white/80">
                Client VIP : facture mensuelle
              </span>
            </label>

            <button
              disabled={loading}
              className="rounded-2xl bg-orange-500 px-5 py-4 font-medium text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-60 md:col-span-2"
            >
              {loading ? "Envoi..." : "Envoyer la demande"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 rounded-[24px] border border-white/10 bg-black/20 p-5">
            {"error" in result ? (
              <p className="text-red-300">{result.error}</p>
            ) : (
              <>
                <p className="text-green-300">
                  Demande envoyée avec succès.
                </p>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-sm text-white/50">Référence demande</div>
                    <div className="mt-1 font-semibold">#{result.request.id}</div>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-4">
                    <div className="text-sm text-white/50">Facture</div>
                    <div className="mt-1 font-semibold">
                      {result.invoice.invoice_number}
                    </div>
                    <div className="text-sm text-white/55">
                      {result.invoice.billing_cycle}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={downloadInvoice}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-medium text-black"
                  >
                    Télécharger la facture <Download className="h-4 w-4" />
                  </button>

                  <button
                    onClick={onClose}
                    className="rounded-2xl border border-white/10 px-5 py-3 font-medium text-white/90"
                  >
                    Fermer
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}