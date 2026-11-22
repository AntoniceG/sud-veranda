"use client";

import { Menu, Phone, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  links: ReadonlyArray<{ label: string; href: string }>;
  quote: { label: string; href: string };
  phone: { display: string; e164: string } | null;
}

/**
 * Menu mobile : burger fixe en haut à droite, panneau plein écran dans un <dialog> natif
 * (focus piégé et fermeture avec Échap sans code supplémentaire).
 */
export function MobileMenu({ links, quote, phone }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="sv-burger"
        aria-label="Ouvrir le menu"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Menu size={22} aria-hidden />
      </button>

      <dialog ref={dialogRef} className="sv-menu" aria-label="Menu">
        <div className="container-page flex h-full flex-col pt-5 pb-8">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={close}
              aria-label="Fermer le menu"
              className="inline-flex size-[2.9rem] items-center justify-center rounded-full border border-ivory/25 text-ivory"
            >
              <X size={22} aria-hidden />
            </button>
          </div>

          <nav aria-label="Navigation principale" className="mt-6 flex-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className="sv-menu__link">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="grid gap-3">
            <Link
              href={quote.href}
              onClick={close}
              className={cn(buttonVariants({ variant: "primary", size: "lg" }))}
            >
              {quote.label}
            </Link>
            {phone ? (
              <a
                href={`tel:${phone.e164}`}
                className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
              >
                <Phone aria-hidden /> {phone.display}
              </a>
            ) : null}
          </div>
        </div>
      </dialog>
    </div>
  );
}
