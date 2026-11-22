import { MapPin } from "lucide-react";
import { siteConfig } from "@/config/site.config";

const { area } = siteConfig;

/** Zone d'intervention : texte local (SEO) et communes, centrés, sans fioriture. */
export function HomeZone() {
  return (
    <section className="bg-ivory py-24 md:py-36" aria-labelledby="zone-title">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="reveal eyebrow eyebrow-centered">Zone d&apos;intervention</p>
          <h2
            id="zone-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Au cœur de la {area.region}, <em>au plus près de chez vous.</em>
          </h2>
          <p
            className="reveal mx-auto mt-8 max-w-2xl text-[1.05rem] leading-[1.8] text-olive/80"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Basés à {area.baseCity}, nous réalisons vérandas et extensions de maison dans les{" "}
            {area.department} et les communes voisines. Étude à domicile gratuite.
          </p>
          <ul className="mt-10 flex flex-wrap justify-center gap-3">
            {area.priorityCities.map((city, index) => (
              <li
                key={city}
                className="reveal inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-olive"
                style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
              >
                <MapPin size={14} className="text-terracotta" aria-hidden />
                {city}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
