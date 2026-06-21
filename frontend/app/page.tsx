"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  Sparkles,
  PackageCheck,
  Boxes,
  Wrench,
  BadgeEuro,
  CircleDollarSign,
} from "lucide-react";

import SectionTitle from "@/components/SectionTitle";
import ServicePopup from "@/components/ServicePopup";
import { api } from "@/lib/api";

type Service = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  icon: string;
  active?: boolean;
};

type Stats = {
  services: number;
  requests: number;
  invoices: number;
  jobs: number;
  contacts: number;
  communications: number;
};

const heroImages = [
  "/images/hero1.jpg",
  "/images/hero2.jpg",
  "/images/hero3.jpg",
  "/images/hero4.jpg",
];

const euro = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const iconByKey: Record<string, React.ElementType> = {
  truck: Truck,
  package: PackageCheck,
  tools: Wrench,
  sparkles: Sparkles,
  euro: CircleDollarSign,
  boxes: Boxes,
  badge: BadgeEuro,
};

export default function HomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const [statsData, servicesData] = await Promise.all([
          api.stats().catch(() => null),
          api.services().catch(() => []),
        ]);

        if (!mounted) return;

        setStats(statsData);
        setServices(Array.isArray(servicesData) ? servicesData : []);
      } catch {
        if (!mounted) return;
        setStats(null);
        setServices([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const valueAdds = useMemo(
    () => [
      { title: "Livraison express", text: "Rapidité et efficacité.", icon: Truck },
      { title: "Sécurité", text: "Transport protégé et suivi.", icon: ShieldCheck },
      { title: "Prix clairs", text: "Sans surprise.", icon: BadgeEuro },
      { title: "Support humain", text: "Contact direct avec l’équipe.", icon: MessageCircle },
    ],
    []
  );

  const visibleServices = services.slice(0, 4);

  return (
    <div className="space-y-24 text-white">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-[40px] border border-white/10 min-h-[600px] flex items-center backdrop-blur-xl">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000 scale-110"
          style={{
            backgroundImage: `url(${heroImages[currentImage]})`,
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/35" />

        <div className="relative z-10 w-full grid md:grid-cols-2 gap-10 p-8 md:p-14">
          <div className="space-y-6">
            <div className="inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm text-orange-300 backdrop-blur">
              Solution moderne de livraison & services
            </div>

            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Plateforme <span className="text-orange-400">professionnelle</span> moderne
            </h1>

            <p className="text-white/80 text-lg max-w-xl">
              Gestion des services, demandes, factures et communication client dans une interface
              moderne, rapide et intuitive.
            </p>

            <div className="flex gap-4 flex-wrap">
              <Link
                href="/services"
                className="rounded-2xl bg-orange-500 px-6 py-4 font-medium text-black hover:bg-orange-400 transition shadow-lg shadow-orange-500/20"
              >
                Voir services
              </Link>

              <Link
                href="/contact"
                className="rounded-2xl border border-white/15 bg-white/5 px-6 py-4 hover:bg-white/10 transition backdrop-blur"
              >
                Contact
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 max-w-md">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <div className="text-3xl font-bold text-orange-400">
                  {loading ? "..." : stats?.services ?? services.length}
                </div>
                <div className="text-sm text-white/60">Services</div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <div className="text-3xl font-bold text-orange-400">
                  {loading ? "..." : stats?.requests ?? 0}
                </div>
                <div className="text-sm text-white/60">Demandes</div>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-end justify-end">
            <div className="flex gap-2">
              {heroImages.map((_, i) => (
                <div
                  key={i}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === currentImage ? "w-10 bg-orange-400" : "w-3 bg-white/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VALUE ADDS */}
      <section>
        <SectionTitle
          eyebrow="Valeurs"
          title="Pourquoi nous choisir"
          description="Rapide, simple et professionnel."
        />

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {valueAdds.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur hover:border-orange-400/40 transition"
              >
                <div className="mb-4 text-orange-400">
                  <Icon size={28} />
                </div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-white/60 mt-2 text-sm">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SERVICES */}
      <section>
        <SectionTitle
          eyebrow="Services"
          title="Nos services"
          description="Clique sur un service pour ouvrir un formulaire personnalisé."
        />

        {visibleServices.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {visibleServices.map((service) => {
              const key = service.icon?.toLowerCase?.() ?? "";
              const Icon = iconByKey[key] ?? Boxes;

              return (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6 text-left hover:-translate-y-1 hover:border-orange-400/40 transition shadow-lg shadow-black/10"
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-orange-300 text-sm font-medium">{service.name}</span>
                    <Icon className="text-orange-400" size={22} />
                  </div>

                  <p className="text-white/60 text-sm leading-6">{service.description}</p>

                  <div className="mt-4 text-orange-400 font-semibold">
                    {euro.format(Number(service.price || 0))}
                  </div>

                  <div className="mt-4 text-sm text-white/50 flex items-center gap-2">
                    Ouvrir <ArrowRight size={16} />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-white/70">
            Aucun service disponible pour le moment.
          </div>
        )}
      </section>

      {/* POPUP */}
      {selectedService && (
        <ServicePopup
          service={selectedService}
          onClose={() => setSelectedService(null)}
        />
      )}
    </div>
  );
}