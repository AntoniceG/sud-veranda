/** Données structurées (schema.org) injectées dans la page. */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}) {
  return (
    <script
      type="application/ld+json"
      // Contenu entièrement maîtrisé (config + textes du dépôt) : `<` échappé par prudence.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
