import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("websites");
export const metadata = pageMeta("/websites/", meta.title, meta.description);

export default function WebsitesPage() {
  return <ServicePage slug="websites" />;
}
