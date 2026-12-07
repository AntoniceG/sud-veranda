import { useId } from "react";

const STAR_PATH = "M12 2.6l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3 6 20.7l1.3-6.6L2.4 9.5l6.7-.8z";

/** Cinq étoiles, remplies à la hauteur de la note (la cinquième à 20 % pour 4,2 sur 5). */
export function Stars({ score, size = "size-5" }: { score: number; size?: string }) {
  const prefix = useId().replace(/\W/g, "");
  return (
    <span
      className="inline-flex gap-1"
      role="img"
      aria-label={`Note de ${score.toLocaleString("fr-FR")} sur 5`}
    >
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.max(0, Math.min(1, score - index));
        const id = `star-${prefix}-${index}`;
        return (
          <svg key={id} viewBox="0 0 24 24" className={size} aria-hidden>
            <defs>
              <linearGradient id={id}>
                <stop offset={`${fill * 100}%`} stopColor="#E4B342" />
                <stop offset={`${fill * 100}%`} stopColor="#E4B342" stopOpacity=".22" />
              </linearGradient>
            </defs>
            <path d={STAR_PATH} fill={`url(#${id})`} />
          </svg>
        );
      })}
    </span>
  );
}
