import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Demande reçue",
  description:
    "Merci : votre demande de devis est bien arrivée, nous vous rappelons très vite pour en parler.",
  path: "/merci",
  noindex: true,
});

export default function ThanksPage() {
  const callbackDelay = realValue(siteConfig.promise.callbackDelay);

  return (
    <V2PageShell hideMobileBar>
      <section className="bg-stone pt-36 pb-24 md:pt-48 md:pb-32">
        <div className="container-page">
          <div className="sv-relief mx-auto max-w-2xl rounded-[0.5rem] bg-ivory p-10 text-center md:p-14">
            <span className="sv-halo mx-auto grid size-16 place-items-center rounded-full bg-stone text-terracotta">
              <CheckCircle2 size={34} strokeWidth={1.5} aria-hidden />
            </span>
            <h1 className="mt-8 section-title text-[clamp(2rem,5vw,3.2rem)]">
              Merci, <em>votre demande est bien reçue.</em>
            </h1>
            <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-olive/85">
              {callbackDelay
                ? `Nous vous rappelons ${callbackDelay} `
                : "Nous vous rappelons très vite "}
              pour parler de votre projet. Un e-mail de confirmation vous a été envoyé.
            </p>
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "mt-9")}
            >
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </section>
    </V2PageShell>
  );
}
