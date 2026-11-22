/**
 * Petit médaillon aux trois arcs du soleil, posé à cheval sur la jonction entre deux sections
 * (le parent doit être `relative`). Sépare sans alourdir, en écho au logo.
 */
export function SectionOrnament() {
  return (
    <span
      aria-hidden
      className="absolute top-0 left-1/2 z-10 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-ivory"
    >
      <svg
        viewBox="0 0 40 40"
        className="size-7"
        fill="none"
        stroke="#E4B342"
        strokeLinecap="round"
      >
        <path d="M9 27a12 12 0 0 1 22 0" strokeWidth="1.6" />
        <path d="M13 27a8 8 0 0 1 14 0" strokeWidth="1.6" opacity=".8" />
        <path d="M17 27a4 4 0 0 1 6 0" strokeWidth="1.6" opacity=".6" />
        <path d="M7 31h26" strokeWidth="1.2" opacity=".55" />
      </svg>
    </span>
  );
}
