import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("marketing");
export const metadata = pageMeta("/marketing/", meta.title, meta.description);

export default function MarketingPage() {
  return <ServicePage slug="marketing" />;
}
