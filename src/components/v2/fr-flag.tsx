/** Petit drapeau tricolore (bleu, blanc, rouge) au trait fin : « fabriqué en France ». */
export function FrFlag({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      role="img"
      aria-label="Drapeau français"
      className={className}
      focusable="false"
    >
      <rect width="10" height="20" fill="#0055A4" />
      <rect x="10" width="10" height="20" fill="#FFFFFF" />
      <rect x="20" width="10" height="20" fill="#EF4135" />
      <rect
        x=".5"
        y=".5"
        width="29"
        height="19"
        rx="1.5"
        fill="none"
        stroke="#292D24"
        strokeOpacity=".22"
      />
    </svg>
  );
}
