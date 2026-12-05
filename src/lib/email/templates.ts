import { EMAIL_LOGO_BASE64 } from "./logo";

export interface EmailBrand {
  name: string;
  /** Délai de rappel promis, ex. « sous 48 h ouvrées » ; `null` s'il n'est pas défini. */
  callbackDelay: string | null;
  phone: { display: string; e164: string } | null;
}

export interface LeadEmailData {
  ref: string;
  fullName: string;
  phone: string;
  phoneDisplay: string;
  email: string;
  projectLabel: string;
  postalCode: string;
  propertyType: string;
  occupancy: string;
  timeline: string;
  callSlot?: string;
  description?: string;
  utm: Record<string, string>;
  landingPath?: string;
  referrer?: string;
}

export interface InlineImage {
  filename: string;
  base64: string;
  contentId: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
  inlineImages: InlineImage[];
}

const COLORS = {
  ivory: "#F8F3E9",
  stone: "#E8DFD0",
  olive: "#292D24",
  terracotta: "#A94725",
  sun: "#E4B342",
};

const LOGO_CID = "sud-veranda-logo";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function shell(brand: EmailBrand, preheader: string, body: string): string {
  return `<!doctype html>
<html lang="fr">
<body style="margin:0;padding:0;background:${COLORS.stone};font-family:Arial,Helvetica,sans-serif;color:${COLORS.olive};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.stone};padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:${COLORS.ivory};border-radius:6px;overflow:hidden;">
<tr><td align="center" style="background:${COLORS.olive};padding:28px 24px;">
<img src="cid:${LOGO_CID}" alt="${escapeHtml(brand.name)}" width="280" style="display:block;border:0;height:auto;" />
</td></tr>
<tr><td style="padding:32px 32px 8px;">${body}</td></tr>
<tr><td style="padding:16px 32px 32px;font-size:12px;color:#6b6a5f;border-top:1px solid ${COLORS.stone};">
${escapeHtml(brand.name)} — vérandas et extensions de maison en Provence.
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function inlineLogo(): InlineImage[] {
  return [{ filename: "sud-veranda.png", base64: EMAIL_LOGO_BASE64, contentId: LOGO_CID }];
}

/** E-mail de confirmation envoyé au prospect. */
export function renderConfirmationEmail(brand: EmailBrand, data: LeadEmailData): RenderedEmail {
  const firstName = data.fullName.split(" ")[0] ?? data.fullName;
  const callback = brand.callbackDelay
    ? `Nous vous rappelons ${brand.callbackDelay}`
    : "Nous vous rappelons très vite";
  const phoneLine = brand.phone
    ? `<p style="margin:16px 0 0;font-size:15px;line-height:1.6;">Une question urgente ? Appelez-nous au <a href="tel:${escapeHtml(brand.phone.e164)}" style="color:${COLORS.terracotta};font-weight:bold;text-decoration:none;">${escapeHtml(brand.phone.display)}</a>.</p>`
    : "";

  const html = shell(
    brand,
    `${callback} pour parler de votre projet de ${data.projectLabel.toLowerCase()}.`,
    `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:${COLORS.terracotta};font-weight:normal;">Merci ${escapeHtml(firstName)}, votre demande est bien reçue.</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;">${escapeHtml(callback)} pour échanger de vive voix sur votre projet, puis organiser votre étude gratuite et préparer votre devis.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.stone};border-radius:4px;margin:20px 0;">
<tr><td style="padding:16px 20px;font-size:14px;line-height:1.7;">
<strong>Votre référence :</strong> ${escapeHtml(data.ref)}<br />
<strong>Projet :</strong> ${escapeHtml(data.projectLabel)}<br />
<strong>Code postal :</strong> ${escapeHtml(data.postalCode)}<br />
<strong>Délai souhaité :</strong> ${escapeHtml(data.timeline)}
</td></tr></table>
${phoneLine}`,
  );

  const text = [
    `Merci ${firstName}, votre demande est bien reçue.`,
    `${callback} pour échanger sur votre projet, puis organiser votre étude gratuite et préparer votre devis.`,
    "",
    `Référence : ${data.ref}`,
    `Projet : ${data.projectLabel}`,
    `Code postal : ${data.postalCode}`,
    `Délai souhaité : ${data.timeline}`,
    brand.phone ? `\nUne question urgente ? Appelez-nous au ${brand.phone.display}.` : "",
    `\n${brand.name}`,
  ].join("\n");

  return {
    subject: `${brand.name} — votre demande d'étude (${data.ref})`,
    html,
    text,
    inlineImages: inlineLogo(),
  };
}

/** E-mail de notification interne : tout ce qu'il faut pour rappeler le prospect. */
export function renderNotificationEmail(brand: EmailBrand, data: LeadEmailData): RenderedEmail {
  const rows: Array<[string, string | undefined]> = [
    ["Référence", data.ref],
    ["Nom", data.fullName],
    ["Téléphone", data.phoneDisplay],
    ["E-mail", data.email],
    ["Créneau d'appel", data.callSlot],
    ["Projet", data.projectLabel],
    ["Code postal", data.postalCode],
    ["Type de bien", data.propertyType],
    ["Situation", data.occupancy],
    ["Délai", data.timeline],
    ["Description", data.description],
    ["Page d'arrivée", data.landingPath],
    ["Provenance", data.referrer],
    ...Object.entries(data.utm).map(([key, value]): [string, string] => [key, value]),
  ];
  const present = rows.filter((row): row is [string, string] => Boolean(row[1]));

  const tableRows = present
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;font-size:13px;color:#6b6a5f;vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td><td style="padding:6px 0;font-size:14px;">${escapeHtml(value).replace(/\n/g, "<br />")}</td></tr>`,
    )
    .join("");

  const html = shell(
    brand,
    `Nouveau lead : ${data.fullName}, ${data.projectLabel}, ${data.postalCode}.`,
    `<h1 style="margin:0 0 16px;font-family:Georgia,'Times New Roman',serif;font-size:24px;color:${COLORS.terracotta};font-weight:normal;">Nouveau lead ${escapeHtml(data.ref)}</h1>
<table role="presentation" cellpadding="0" cellspacing="0" width="100%">${tableRows}</table>
<p style="margin:20px 0 0;"><a href="tel:${escapeHtml(data.phone)}" style="display:inline-block;background:${COLORS.terracotta};color:#fff;padding:12px 22px;border-radius:3px;font-size:14px;font-weight:bold;text-decoration:none;">Appeler ${escapeHtml(data.phoneDisplay)}</a></p>`,
  );

  const text = [
    `Nouveau lead ${data.ref}`,
    "",
    ...present.map(([label, value]) => `${label} : ${value}`),
  ].join("\n");

  return {
    subject: `Nouveau lead ${data.ref} — ${data.fullName} (${data.projectLabel}, ${data.postalCode})`,
    html,
    text,
    inlineImages: inlineLogo(),
  };
}
