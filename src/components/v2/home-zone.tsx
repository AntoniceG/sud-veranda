import { MapPin } from "lucide-react";
import { siteConfig } from "@/config/site.config";

const { area } = siteConfig;

/** Zone d'intervention : texte local (SEO) et anneaux concentriques, écho du soleil du logo. */
export function HomeZone() {
  return (
    <section className="overflow-hidden bg-stone py-24 md:py-32" aria-labelledby="zone-title">
      <div className="container-page grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="reveal eyebrow">Zone d&apos;intervention</p>
          <h2
            id="zone-title"
            className="reveal mt-5 section-title"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            Au cœur de la {area.region}, <em>au plus près de chez vous.</em>
          </h2>
          <p
            className="reveal mt-7 max-w-2xl text-lg leading-relaxed text-olive/85"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            Basés à {area.baseCity}, nous réalisons vérandas et extensions de maison dans les{" "}
            {area.department} et les communes voisines. Étude à domicile gratuite.
          </p>
          <ul className="mt-9 flex flex-wrap gap-3">
            {area.priorityCities.map((city, index) => (
              <li
                key={city}
                className="reveal sv-relief inline-flex items-center gap-2 rounded-full bg-ivory px-4 py-2 text-sm text-olive"
                style={{ "--i": Math.min(index, 6) } as React.CSSProperties}
              >
                <MapPin size={14} className="text-terracotta" aria-hidden />
                {city}
              </li>
            ))}
          </ul>
        </div>

        <div className="reveal-fade lg:col-span-5" aria-hidden>
          <svg viewBox="0 0 400 400" className="mx-auto w-full max-w-sm">
            <defs>
              <radialGradient id="zone-glow">
                <stop offset="0" stopColor="#E4B342" stopOpacity=".55" />
                <stop offset="1" stopColor="#E4B342" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="200" r="190" fill="url(#zone-glow)" />
            {[170, 126, 82].map((r, i) => (
              <circle
                key={r}
                cx="200"
                cy="200"
                r={r}
                fill="none"
                stroke={i === 0 ? "#E4B342" : "#A94725"}
                strokeOpacity={i === 0 ? 0.9 : 0.45}
                strokeWidth={i === 0 ? 2 : 1.4}
                strokeDasharray={i === 1 ? "2 9" : undefined}
                strokeLinecap="round"
              />
            ))}
            <circle cx="200" cy="200" r="30" fill="#A94725" />
            <circle cx="200" cy="200" r="46" fill="none" stroke="#E4B342" strokeWidth="2.5" />
            <text
              x="200"
              y="207"
              textAnchor="middle"
              fontSize="20"
              fill="#F8F3E9"
              style={{ fontFamily: "var(--font-display)", fontStyle: "italic" }}
            >
              SV
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
