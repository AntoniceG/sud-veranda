import { Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site.config";
import { realValue } from "@/config/site.schema";
import { cn } from "@/lib/utils";

const { contact, nav } = siteConfig;

/**
 * Appel à l'action discret au fil d'une page : un filet doré, une phrase et le bouton « Étude gratuite ».
 * Il se glisse sous la section qui précède, dont il reprend le fond (`className`).
 */
export function InlineCta({
  text,
  href,
  withPhone = false,
  className,
}: {
  text: string;
  href: string;
  withPhone?: boolean;
  className: string;
}) {
  const phoneDisplay = realValue(contact.phone.display);
  const phoneE164 = realValue(contact.phone.e164);

  return (
    <div className={cn("pb-20 md:pb-24", className)}>
      <div className="reveal container-page flex flex-col items-center text-center">
        <span aria-hidden className="h-px w-12 bg-sun" />
        <p className="mt-6 font-display text-[clamp(1.45rem,2.4vw,1.9rem)] leading-tight font-bold text-olive">
          {text}
        </p>
        <div className="mt-6 flex flex-col gap-3 self-stretch sm:flex-row sm:self-center">
          <Link href={href} className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
            {nav.quoteLabel}
          </Link>
          {withPhone && phoneDisplay && phoneE164 ? (
            <a
              href={`tel:${phoneE164}`}
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}
            >
              <Phone aria-hidden /> {phoneDisplay}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
