"use client";

import { useState } from "react";
import SectionTitle from "@/components/SectionTitle";
import { API } from "@/lib/api";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Envoi...");
    try {
      const res = await fetch(`${API}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Erreur lors de l'envoi");
      setStatus("Message envoyé avec succès.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      setStatus(err.message || "Erreur");
    }
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <SectionTitle
          eyebrow="Contact"
          title="Écris-nous"
          description="Pour toute demande générale, question ou information complémentaire."
        />

        <form onSubmit={submit} className="grid gap-4">
          <input className="input" placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Sujet" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          <textarea className="input min-h-40" placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button className="rounded-2xl bg-orange-500 px-6 py-4 font-medium text-black">Envoyer</button>
        </form>

        {status ? <p className="mt-4 text-white/75">{status}</p> : null}
      </div>

      <div className="soft-card rounded-[30px] p-8">
        <h3 className="text-2xl font-semibold">Informations</h3>
        <div className="mt-6 space-y-4 text-white/65">
          <p>Adresse : à personnaliser</p>
          <p>Téléphone : à personnaliser</p>
          <p>Email : à personnaliser</p>
          <p>Horaires : du lundi au samedi</p>
        </div>
      </div>
    </div>
  );
}
