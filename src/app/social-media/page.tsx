import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("social-media");
export const metadata = pageMeta("/social-media/", meta.title, meta.description);

export default function SocialMediaPage() {
  return <ServicePage slug="social-media" />;
}
