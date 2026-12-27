import { products } from "@/data/products";
import styles from "./Products.module.css";

export default function ProductList() {
  return (
    <ul className={styles.products}>
      {products.map((p) => (
        <li key={p.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.picture.src} alt={p.picture.alt} width={p.picture.width} height={p.picture.height} loading="lazy" />
          <div>
            <h3>{p.name}</h3>
            <p>{p.line}</p>
            <p>
              <strong>For:</strong> {p.audience}
            </p>
            <ul>
              {p.does.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            {p.price && <p className={styles.price}>{p.price}</p>}
            <a href={p.link} className="btn line">
              See {p.name}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
