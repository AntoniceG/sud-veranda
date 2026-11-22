import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 rounded-[0.25rem] font-semibold tracking-[0.01em] whitespace-nowrap transition-all duration-300 ease-out disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        /** Bouton principal : terracotta plein. */
        primary:
          "bg-terracotta text-ivory shadow-cta hover:-translate-y-0.5 hover:bg-terracotta-deep hover:shadow-[0_18px_34px_-14px_color-mix(in_oklab,var(--terracotta)_80%,transparent)]",
        /** Contour olive, pour fond clair. */
        secondary:
          "border border-olive/30 text-olive hover:-translate-y-0.5 hover:border-terracotta hover:text-terracotta",
        /** Contour ivoire, pour fond sombre (hero, appel à l'action). */
        ghost:
          "border border-ivory/35 text-ivory hover:-translate-y-0.5 hover:border-sun hover:text-sun",
        /** Plein ivoire, pour fond sombre. */
        light: "bg-ivory text-olive hover:-translate-y-0.5 hover:bg-white",
      },
      size: {
        md: "h-12 px-6 text-[0.95rem]",
        lg: "h-14 px-8 text-base",
        sm: "h-10 px-4 text-sm",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
