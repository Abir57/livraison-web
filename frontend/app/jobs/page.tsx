"use client";

import { useState } from "react";
import SectionTitle from "@/components/SectionTitle";
import { API } from "@/lib/api";

export default function JobsPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    position: "",
    motivation_letter_text: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [letterFile, setLetterFile] = useState<File | null>(null);
  const [status, setStatus] = useState<string>("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Envoi...");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (cvFile) fd.append("cv_file", cvFile);
      if (letterFile) fd.append("letter_file", letterFile);

      const res = await fetch(`${API}/jobs`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("Erreur lors de l'envoi");
      setStatus("Candidature envoyée avec succès.");
      setForm({ full_name: "", email: "", phone: "", position: "", motivation_letter_text: "" });
      setCvFile(null);
      setLetterFile(null);
    } catch (err: any) {
      setStatus(err.message || "Erreur");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
      <div>
        <SectionTitle
          eyebrow="Travaux"
          title="Formulaire de candidature"
          description="Remplis le formulaire et envoie ton CV ainsi que ta lettre de motivation."
        />

        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
          <input className="input md:col-span-1" placeholder="Nom complet" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
          <input className="input md:col-span-1" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input md:col-span-1" placeholder="Téléphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input md:col-span-1" placeholder="Poste recherché" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          <textarea className="input min-h-36 md:col-span-2" placeholder="Lettre de motivation" value={form.motivation_letter_text} onChange={(e) => setForm({ ...form, motivation_letter_text: e.target.value })} />
          <label className="soft-card rounded-2xl p-4 md:col-span-1">
            <div className="mb-2 text-sm text-white/65">CV</div>
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setCvFile(e.target.files?.[0] || null)} />
          </label>
          <label className="soft-card rounded-2xl p-4 md:col-span-1">
            <div className="mb-2 text-sm text-white/65">Lettre de motivation (fichier)</div>
            <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setLetterFile(e.target.files?.[0] || null)} />
          </label>
          <button className="rounded-2xl bg-orange-500 px-6 py-4 font-medium text-black md:col-span-2">
            Envoyer la candidature
          </button>
        </form>

        {status ? <p className="mt-4 text-white/75">{status}</p> : null}
      </div>

      <div className="soft-card rounded-[30px] p-8">
        <h3 className="text-2xl font-semibold">Ce que l’entreprise reçoit</h3>
        <div className="mt-6 space-y-4 text-white/65">
          <p>• CV en pièce jointe</p>
          <p>• Lettre de motivation</p>
          <p>• Informations de contact</p>
          <p>• Poste demandé</p>
          <p>• Statut de réception</p>
        </div>
      </div>
    </div>
  );
}
