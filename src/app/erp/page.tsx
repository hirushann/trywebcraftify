import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("erp");
export const metadata = pageMeta("/erp/", meta.title, meta.description);

export default function ErpPage() {
  return <ServicePage slug="erp" />;
}
