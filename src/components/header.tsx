"use client";

import { API_CATALOG } from "@/lib/catalog";
import { Landmark } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function Header({
  kicker,
  title,
}: {
  kicker: string;
  title: string;
  docsHref?: string;
}) {
  const pathname = usePathname();

  return (
    <header className="border-b border-white/8 bg-[#0B1220]/80 backdrop-blur">
      <div className="flag-stripe" />
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-celeste/15 text-celeste">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-celeste">
                {kicker}
              </p>
              <h1 className="font-serif text-2xl text-white sm:text-3xl">
                {title}
              </h1>
            </div>
          </Link>
        </div>
        <nav className="flex flex-wrap gap-2">
          <NavLink href="/" active={pathname === "/"}>
            Catálogo
          </NavLink>
          {API_CATALOG.map((api) => (
            <NavLink
              key={api.slug}
              href={api.href}
              active={pathname === api.href}
            >
              {api.title}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm transition ${
        active
          ? "bg-celeste text-navy"
          : "border border-white/10 text-slate-300 hover:border-celeste/40 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}
