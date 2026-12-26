import ServicePage from "@/components/ServicePage";
import { service } from "@/data/services";
import { pageMeta } from "@/lib/meta";

const { meta } = service("shopify");
export const metadata = pageMeta("/shopify/", meta.title, meta.description);

export default function ShopifyPage() {
  return <ServicePage slug="shopify" />;
}
