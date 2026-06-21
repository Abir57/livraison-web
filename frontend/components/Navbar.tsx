"use client";

import Link from "next/link";
import { Truck, Menu, X, Shield } from "lucide-react";
import { useState } from "react";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Services" },
  { href: "/jobs", label: "Travaux" },
  { href: "/contact", label: "Contact" },
  { href: "/admin", label: "Admin", icon: Shield },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-3 font-semibold">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
            <Truck className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm text-white/60">Entreprise</div>
            <div className="text-lg">Livraison Pro</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const Icon = (link as any).icon;
            return (
              <Link key={link.href} href={link.href} className="text-sm text-white/75 transition hover:text-orange-400">
                <span className="inline-flex items-center gap-2">
                  {Icon ? <Icon className="h-4 w-4" /> : null}
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-2xl border border-white/10 p-3 text-white/90 md:hidden"
          aria-label="menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="mx-auto max-w-7xl px-4 pb-4 md:hidden">
          <div className="glass rounded-3xl p-4">
            <div className="flex flex-col gap-3">
              {links.map((link) => {
                const Icon = (link as any).icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-2xl px-4 py-3 text-white/80 hover:bg-white/5 hover:text-orange-400"
                  >
                    <span className="inline-flex items-center gap-2">
                      {Icon ? <Icon className="h-4 w-4" /> : null}
                      {link.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
