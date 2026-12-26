import styles from "@/components/Page.module.css";
import ProductList from "@/components/ProductList";
import { products } from "@/data/products";
import { emptyProducts } from "@/data/site";
import JsonLd from "@/components/JsonLd";
import { stillSet } from "@/lib/img";
import { crumbs, pageMeta } from "@/lib/meta";

export const metadata = pageMeta("/products/", "Products", "WebCraftify's own ready-made products.", { index: products.length > 0 });

export default function ProductsPage() {
  return (
    <>
      <section className={`section white ${styles.top}`} data-bg="#ffffff" data-rail="left">
        <div className="wrap">
          {products.length ? (
            <>
              <h1 className={styles.title}>Products</h1>
              <ProductList />
            </>
          ) : (
            <h1 className={styles.title}>{emptyProducts}</h1>
          )}
        </div>
      </section>
      <section className={`section ice ${styles.end}`} data-bg="#c4d6ff" data-rail="drop">
        <div className="wrap">
          <div className={styles.endButton}>
            <a href="/#build" className="btn" data-rail-target>
              Build your track
            </a>
          </div>
        </div>
        {!products.length && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.wide} src="/wc/still-all.webp" srcSet={stillSet("/wc/still-all.webp")} sizes="100vw" alt="The whole machine running with many balls." width={1920} height={1080} loading="lazy" />
        )}
      </section>
      <JsonLd data={crumbs("/products/", "Products")} />
    </>
  );
}
