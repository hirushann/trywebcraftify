import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("agencies");
export const metadata = pageMeta("/agencies/", meta.title, meta.description);

export default function AgenciesPage() {
  return <ServicePage slug="agencies" />;
}
