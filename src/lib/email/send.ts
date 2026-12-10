import "server-only";
import { Resend } from "resend";
import { getServerEnv } from "@/config/server-env";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import type { RenderedEmail } from "./templates";

let resend: Resend | undefined;

/**
 * Envoie un e-mail via Resend. L'expéditeur est `RESEND_FROM_EMAIL` (domaine vérifié) ; les
 * réponses reviennent à l'e-mail de contact du site, qui peut être sur un autre domaine.
 */
export async function sendEmail(to: string, email: RenderedEmail): Promise<void> {
  const env = getServerEnv();
  resend ??= new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: `${siteConfig.brand.name} <${env.RESEND_FROM_EMAIL}>`,
    to,
    replyTo: realValue(siteConfig.contact.email) ?? env.RESEND_FROM_EMAIL,
    subject: email.subject,
    html: email.html,
    text: email.text,
    attachments: email.inlineImages.map((image) => ({
      filename: image.filename,
      content: Buffer.from(image.base64, "base64"),
      contentId: image.contentId,
    })),
  });
  if (error) throw new Error(`Resend : ${error.message}`);
}
