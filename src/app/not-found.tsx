import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { V2PageShell } from "@/components/v2/v2-page-shell";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <V2PageShell hideMobileBar>
      <section className="bg-stone pt-40 pb-28 md:pt-52 md:pb-36">
        <div className="container-page text-center">
          <p className="eyebrow">Erreur 404</p>
          <h1 className="mt-5 section-title text-[clamp(2.4rem,6vw,4.6rem)]">
            Cette page <em>s&apos;est égarée.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg text-olive/85">
            Elle n&apos;existe plus ou n&apos;a jamais existé. Revenons vers la lumière.
          </p>
          <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-9")}>
            Retour à l&apos;accueil
          </Link>
        </div>
      </section>
    </V2PageShell>
  );
}
