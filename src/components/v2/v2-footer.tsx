import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/v2/logo";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";

const { brand, contact, area, nav, services } = siteConfig;

export function V2Footer() {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const email = realValue(contact.email);
  const street = realValue(contact.address?.street);
  const postalCode = realValue(contact.address?.postalCode);
  const year = new Date().getFullYear();

  return (
    <footer className="sv-grain relative isolate overflow-hidden bg-olive pt-16 pb-28 text-ivory md:pb-10">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="sombre" size="sm" animated className="w-44" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/70">
              Vérandas et extensions de maison sur mesure en {area.region}. Un seul interlocuteur,
              de l&apos;étude à la pose.
            </p>
          </div>

          <nav aria-label="Pied de page" className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.24em] text-sun uppercase">
              Savoir-faire
            </p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/80">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link href="/#expertises" className="hover:text-sun">
                    {service.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#ateliers" className="hover:text-sun">
                  Nos ateliers partenaires
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-sun">
                  Questions fréquentes
                </Link>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-[0.24em] text-sun uppercase">Zone</p>
            <p className="mt-5 text-sm leading-relaxed text-ivory/80">
              {area.department} et {area.region} : {area.priorityCities.slice(0, 5).join(", ")} et
              communes voisines.
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold tracking-[0.24em] text-sun uppercase">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-ivory/80">
              {phoneDisplay && phoneE164 ? (
                <li className="flex gap-2.5">
                  <Phone size={16} className="mt-0.5 shrink-0 text-sun" aria-hidden />
                  <a href={`tel:${phoneE164}`} className="hover:text-sun">
                    {phoneDisplay}
                  </a>
                </li>
              ) : null}
              {email ? (
                <li className="flex gap-2.5">
                  <Mail size={16} className="mt-0.5 shrink-0 text-sun" aria-hidden />
                  <a href={`mailto:${email}`} className="break-all hover:text-sun">
                    {email}
                  </a>
                </li>
              ) : null}
              <li className="flex gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-sun" aria-hidden />
                <span>
                  {[street, [postalCode, contact.address?.city].filter(Boolean).join(" ")]
                    .filter(Boolean)
                    .join(", ") || area.baseCity}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/12 pt-6 text-xs text-ivory/55 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand.name}. Tous droits réservés.
          </p>
          <div className="flex gap-6">
            <Link href="/mentions-legales" className="hover:text-sun">
              Mentions légales
            </Link>
            <Link href={nav.quoteHref} className="hover:text-sun">
              {nav.quoteLabel}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
