import Link from "next/link";
import { Logo } from "@/components/v2/logo";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";

const { brand, contact, area, nav } = siteConfig;

/**
 * Pied de page très fin, sur fond ivoire : un filet doré, le logo, quelques liens et le contact,
 * puis une seule ligne de mentions. Volontairement léger (aucun bloc sombre en fin de page).
 */
export function V2Footer() {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);
  const email = realValue(contact.email);
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-ivory pb-24 md:pb-0">
      <div aria-hidden className="h-px bg-gradient-to-r from-transparent via-sun to-transparent" />
      <div className="container-page py-10 md:py-12">
        <div className="flex flex-col items-center gap-8 md:flex-row md:justify-between">
          <Link href="/" aria-label={`${brand.name} — accueil`} className="block w-28 shrink-0">
            <Logo variant="clair" size="sm" animated />
          </Link>

          <nav aria-label="Pied de page">
            <ul className="flex flex-wrap justify-center gap-x-7 gap-y-2 text-[0.82rem] text-olive-soft">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-terracotta">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <ul className="flex flex-col items-center gap-1 text-[0.82rem] text-olive-soft md:items-end">
            {phoneDisplay && phoneE164 ? (
              <li>
                <a
                  href={`tel:${phoneE164}`}
                  className="font-semibold text-olive hover:text-terracotta"
                >
                  {phoneDisplay}
                </a>
              </li>
            ) : null}
            {email ? (
              <li>
                <a href={`mailto:${email}`} className="hover:text-terracotta">
                  {email}
                </a>
              </li>
            ) : null}
          </ul>
        </div>

        <div className="mt-9 flex flex-col items-center gap-2 border-t border-line pt-6 text-[0.75rem] text-olive-soft md:flex-row md:justify-between">
          <p>
            © {year} {brand.name} · {area.department}, {area.region}
          </p>
          <Link href="/mentions-legales" className="transition-colors hover:text-terracotta">
            Mentions légales
          </Link>
        </div>
      </div>
    </footer>
  );
}
