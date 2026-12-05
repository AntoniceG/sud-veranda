import { ServicePage, servicePageMetadata } from "@/components/v2/service-page";

const SLUG = "verandas-aluminium";

export const metadata = servicePageMetadata(SLUG);

export default function Page() {
  return <ServicePage slug={SLUG} />;
}
