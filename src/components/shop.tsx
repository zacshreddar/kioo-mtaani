import { OrderButton } from "@/components/buttons";
import { ContactForm, OrderForm } from "@/components/forms";
import type { Product } from "@/db/schema";
import { payText } from "@/lib/site";

const SHIRT_PATH =
  "M130 20 L170 34 Q200 54 230 34 L270 20 L380 85 L340 150 L300 125 L300 420 L100 420 L100 125 L60 150 L20 85 Z";

function Tee({ item, white }: { item: Product; white: boolean }) {
  const fill = white ? "#f2f2f2" : "#0c0c0c";
  const stroke = white ? "#cfcfcf" : "#3a3a3a";
  return (
    <div
      className={white ? "tee white" : "tee"}
      style={{ background: white ? "#e8e8e8" : "#1b1b1b" }}
    >
      <svg viewBox="0 0 400 440" aria-hidden="true">
        <path d={SHIRT_PATH} fill={fill} stroke={stroke} strokeWidth="3" />
      </svg>
      {item.variant === "logo" ? (
        <div className="lg">
          <b>KIOO</b>
          <small>MTAANI</small>
        </div>
      ) : item.image ? (
        <img className="art" src={`/${item.image}`} alt={item.name} loading="lazy" />
      ) : null}
    </div>
  );
}

function ProductCard({ item }: { item: Product }) {
  const isTee =
    item.variant === "logo" ||
    item.variant === "white" ||
    /Tee$/.test(item.name);

  let media: React.ReactNode;
  if (isTee) {
    media = <Tee item={item} white={item.variant === "white"} />;
  } else if (item.image) {
    media = <img src={`/${item.image}`} alt={item.name} loading="lazy" />;
  } else {
    media = <div className="ph">Photo coming soon</div>;
  }

  return (
    <div className="item">
      {media}
      <h3>{item.name}</h3>
      <p className="price">
        KES {Number(item.price ?? 0).toLocaleString()}
      </p>
      <p className="buy">
        <OrderButton
          item={{ name: item.name, price: item.price ?? 0, kind: item.kind }}
          variant="alt"
          small
          label="Order"
        />
      </p>
    </div>
  );
}

function EmptyDrop() {
  return (
    <div className="item">
      <div className="ph">Drop coming soon</div>
      <h3>New items on the way</h3>
      <p className="note">Follow along for the release.</p>
    </div>
  );
}

function Grid({ items }: { items: Product[] }) {
  return (
    <div className="grid">
      {items.length ? items.map((i) => <ProductCard key={i.id} item={i} />) : <EmptyDrop />}
    </div>
  );
}

/* ------------------------------- 03 · merch ------------------------------- */
export function ShirtsSection({ items }: { items: Product[] }) {
  return (
    <section id="shirts">
      <div className="kicker">
        <span>03</span>Merch
      </div>
      <h2>Wear the tee</h2>
      <p className="note">
        KES 750 per tee.{" "}
        <strong style={{ color: "var(--text)" }}>Any 3 for KES 1,800</strong>{" "}
        (save KES 450).
      </p>
      <Grid items={items} />
    </section>
  );
}

/* ------------------------------- 04 · art ------------------------------- */
export function PrintsSection({ items }: { items: Product[] }) {
  return (
    <section id="prints">
      <div className="kicker">
        <span>04</span>Digital art
      </div>
      <h2>Own the art</h2>
      <p className="note">
        KES 100 each. You get the full-resolution file after payment.
      </p>
      <Grid items={items} />
    </section>
  );
}

/* ------------------------------ 05 · order ------------------------------ */
export function OrderSection() {
  return (
    <section id="order">
      <div className="kicker">
        <span>05</span>Order
      </div>
      <h2>How to order</h2>
      <div className="box">
        <p id="payText" style={{ margin: 0 }}>
          {payText}
        </p>
      </div>
      <OrderForm />
    </section>
  );
}

/* ----------------------------- 06 · contact ----------------------------- */
export function ContactSection() {
  return (
    <section id="contact">
      <div className="kicker">
        <span>06</span>Contact
      </div>
      <h2>Get in touch</h2>
      <div className="box">
        <p style={{ margin: 0 }}>
          <a href="mailto:kioomtaani@gmail.com">kioomtaani@gmail.com</a>
          <span className="note"> · Stockists, press, commissions</span>
        </p>
      </div>
      <ContactForm />
    </section>
  );
}


