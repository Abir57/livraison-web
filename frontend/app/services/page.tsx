"use client";

import { useEffect, useState } from "react";
import SectionTitle from "@/components/SectionTitle";
import ServicePopup from "@/components/ServicePopup";
import { API } from "@/lib/api";

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/services`, { cache: "no-store" })
      .then((r) => r.json())
      .then(setServices)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <SectionTitle
        eyebrow="Services"
        title="Choisissez un service"
        description="Clique sur la carte du service pour ouvrir le formulaire dans une popup."
      />

      {loading ? (
        <p className="text-white/60">Chargement...</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <button
              key={service.id}
              onClick={() => setSelected(service)}
              className="soft-card rounded-[28px] p-6 text-left transition hover:-translate-y-1"
            >
              <div className="mb-4 inline-flex rounded-2xl bg-orange-500/10 px-3 py-2 text-sm text-orange-300">
                {service.name}
              </div>
              <p className="text-sm text-white/65">{service.description}</p>
              <div className="mt-5 flex items-center justify-between text-sm">
                <span className="text-white/50">Prix</span>
                <span className="font-semibold text-orange-400">{service.price} DT</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {selected ? <ServicePopup service={selected} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
