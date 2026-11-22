import { PhotoImage } from "@/components/v2/photo-image";
import { siteConfig } from "@/config/site.config";
import { CORSICA_PATH, FRANCE_PATH, MAP_VIEWBOX, RELIEF_SPOTS, project } from "@/lib/v2/france";

const { suppliers, area } = siteConfig;

/** Épaisseur de la « tranche » de la carte : plus il y a de couches, plus le relief est marqué. */
const EXTRUSION = Array.from({ length: 15 }, (_, i) => 15 - i);

/** Point de départ des routes : la Provence (Plan-de-Campagne, près de Marseille). */
const HOME = { lon: 5.35, lat: 43.42 };

function route(from: { x: number; y: number }, to: { x: number; y: number }, bend: number): string {
  const mx = (from.x + to.x) / 2 + bend;
  const my = (from.y + to.y) / 2 - Math.abs(bend) * 0.15;
  return `M${from.x.toFixed(1)} ${from.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

const LABEL_STYLE = {
  fontFamily: "var(--font-display)",
  paintOrder: "stroke",
  stroke: "#FCFAF4",
  strokeWidth: 5,
  strokeLinejoin: "round",
} as const;

/**
 * Carte de France en relief : tranche extrudée, ombres de massifs, courbes de niveau, routes
 * animées des ateliers vers la Provence. Version de secours : si le client fournit sa propre image
 * de carte (`suppliers.mapImage` dans site.config.ts), c'est elle qui s'affiche.
 */
export function FranceMap() {
  if (suppliers.mapImage) {
    const { slug, alt, width, height } = suppliers.mapImage;
    // Carte fournie par le client : déjà en relief, étiquettes comprises. Aucun effet au survol.
    return (
      <PhotoImage
        slug={slug}
        alt={alt}
        widths={[700, 1050, 1402]}
        sizes="(min-width: 1280px) 34rem, (min-width: 768px) 34rem, 90vw"
        width={width}
        height={height}
        className="h-auto w-full"
      />
    );
  }

  const home = project(HOME.lon, HOME.lat);
  const points = suppliers.partners.map((partner) => ({
    ...partner,
    ...project(partner.lon, partner.lat),
  }));

  return (
    <div className="sv-map">
      <div className="sv-map__stage">
        <svg
          viewBox={`0 0 ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`}
          role="img"
          aria-label={`Carte de France : ateliers ${points.map((p) => `${p.name} (${p.region})`).join(" et ")}, chantiers en ${area.region}.`}
          className="h-auto w-full overflow-visible"
        >
          <defs>
            <path id="fm-france" d={FRANCE_PATH} />
            <path id="fm-corsica" d={CORSICA_PATH} />
            <clipPath id="fm-clip">
              <use href="#fm-france" />
              <use href="#fm-corsica" />
            </clipPath>
            <linearGradient id="fm-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFFDF8" />
              <stop offset="1" stopColor="#F0E7D4" />
            </linearGradient>
            <radialGradient id="fm-hill">
              <stop offset="0" stopColor="#8F7B5A" stopOpacity=".42" />
              <stop offset="1" stopColor="#8F7B5A" stopOpacity="0" />
            </radialGradient>
            <filter id="fm-blur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
          </defs>

          {/* Ombre portée */}
          <g transform="translate(18 34)" fill="#292D24" opacity=".26" filter="url(#fm-blur)">
            <use href="#fm-france" />
            <use href="#fm-corsica" />
          </g>

          {/* Tranche : couches décalées, de la plus sombre (dessous) à la plus claire */}
          {EXTRUSION.map((depth) => {
            const t = depth / 15;
            const tone = `rgb(${Math.round(201 - t * 62)} ${Math.round(186 - t * 62)} ${Math.round(155 - t * 62)})`;
            return (
              <g
                key={depth}
                transform={`translate(${(depth * 0.55).toFixed(2)} ${(depth * 1.05).toFixed(2)})`}
                fill={tone}
              >
                <use href="#fm-france" />
                <use href="#fm-corsica" />
              </g>
            );
          })}

          {/* Face supérieure */}
          <g fill="url(#fm-top)" stroke="#C4A064" strokeWidth="1.6" strokeLinejoin="round">
            <use href="#fm-france" />
            <use href="#fm-corsica" />
          </g>

          {/* Relief : massifs ombrés et courbes de niveau */}
          <g clipPath="url(#fm-clip)">
            {RELIEF_SPOTS.map((spot) => {
              const { x, y } = project(spot.lon, spot.lat);
              return (
                <ellipse
                  key={spot.name}
                  cx={x}
                  cy={y}
                  rx={spot.rx}
                  ry={spot.ry}
                  fill="url(#fm-hill)"
                />
              );
            })}
            <g fill="none" stroke="#C4A064" strokeOpacity=".34" strokeWidth="1">
              {[0.93, 0.86, 0.79, 0.72, 0.65].map((scale) => (
                <use
                  key={scale}
                  href="#fm-france"
                  transform={`translate(330 300) scale(${scale}) translate(-330 -300)`}
                />
              ))}
            </g>
          </g>

          {/* Routes des ateliers vers la Provence */}
          <g
            fill="none"
            stroke="#A94725"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="3 7"
          >
            {points.map((point, index) => (
              <path
                key={point.name}
                className="sv-map__route"
                d={route(point, home, index === 0 ? 70 : 44)}
              />
            ))}
          </g>

          {/* Ateliers */}
          {points.map((point) => (
            <g key={point.name}>
              <circle cx={point.x} cy={point.y} r="7" fill="#292D24" />
              <circle
                cx={point.x}
                cy={point.y}
                r="7"
                fill="none"
                stroke="#292D24"
                strokeWidth="2"
                className="sv-map__ping"
              />
              <text
                x={point.x - 16}
                y={point.y - 6}
                textAnchor="end"
                fontSize="21"
                fill="#292D24"
                style={LABEL_STYLE}
              >
                {point.name}
              </text>
              <text
                x={point.x - 16}
                y={point.y + 12}
                textAnchor="end"
                fontSize="11"
                letterSpacing="2.2"
                fill="#5B5E52"
                style={{ ...LABEL_STYLE, fontFamily: "var(--font-sans)", strokeWidth: 4 }}
              >
                {point.region.toUpperCase()}
              </text>
            </g>
          ))}

          {/* Sud Véranda, en Provence */}
          <g>
            <circle
              cx={home.x}
              cy={home.y}
              r="12"
              fill="none"
              stroke="#E4B342"
              strokeWidth="2.5"
              className="sv-map__ping"
              data-b
            />
            <circle
              cx={home.x}
              cy={home.y}
              r="12"
              fill="none"
              stroke="#E4B342"
              strokeWidth="2"
              className="sv-map__ping"
              data-c
            />
            <circle
              cx={home.x}
              cy={home.y}
              r="9"
              fill="#A94725"
              stroke="#FCFAF4"
              strokeWidth="2.5"
            />
            <text
              x={home.x - 18}
              y={home.y + 26}
              textAnchor="end"
              fontSize="22"
              fill="#A94725"
              style={LABEL_STYLE}
            >
              Sud Véranda
            </text>
            <text
              x={home.x - 18}
              y={home.y + 43}
              textAnchor="end"
              fontSize="11"
              letterSpacing="2.2"
              fill="#5B5E52"
              style={{ ...LABEL_STYLE, fontFamily: "var(--font-sans)", strokeWidth: 4 }}
            >
              {siteConfig.area.baseCity.toUpperCase().replace(/-/g, " ")}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}
