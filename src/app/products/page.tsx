import JsonLd from "@/components/JsonLd";
import styles from "@/components/Page.module.css";
import PlanBand from "@/components/PlanBand";
import ProductList from "@/components/ProductList";
import { products } from "@/data/products";
import { emptyProducts } from "@/data/site";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/products/", "Products", "WebCraftify's own ready-made products.", { index: products.length > 0 });

export default function ProductsPage() {
  return (
    <>
      <section className={styles.top}>
        <div className="wrap">
          <h1>Products</h1>
          {products.length ? <ProductList /> : <p className="lead">{emptyProducts}</p>}
        </div>
      </section>
      <PlanBand title="Need something built for you?" text="Answer two questions and see what we would build first." />
      <JsonLd data={crumbs("/products/", "Products")} />
    </>
  );
}
