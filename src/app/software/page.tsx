import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("software");
export const metadata = pageMeta("/software/", meta.title, meta.description);

export default function SoftwarePage() {
  return <ServicePage slug="software" />;
}
