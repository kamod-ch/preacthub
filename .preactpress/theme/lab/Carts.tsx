/** @jsxImportSource preact */
import { useRef, useState } from "preact/hooks";
import { useSignal } from "@preact/signals";
import { atom } from "nanostores";
import { useStore } from "@nanostores/preact";
import { track } from "../../../src/lib/events";

const products = ["Notebook", "Pencil"];
export const empty = () => [0, 0];
export function change(items: number[], index: number, delta: number) {
  return items.map((n, i) => (i === index ? Math.max(0, n + delta) : n));
}

function Summary({ items }: { items: number[] }) {
  return <output aria-live="polite">Items in cart: {items.reduce((a, b) => a + b, 0)}</output>;
}

function Shop({
  items,
  set,
  kind,
}: {
  items: number[];
  set: (items: number[]) => void;
  kind: "nano" | "signals";
}) {
  const started = useRef(false);
  function update(next: number[]) {
    if (!started.current) track("demo_start", kind);
    started.current = true;
    set(next);
  }
  return (
    <section data-cart={kind}>
      <h3>{kind === "nano" ? "Nano Stores" : "Preact Signals"}</h3>
      {products.map((name, i) => (
        <div class="ph-product" key={name}>
          <span>
            {name} × {items[i]}
          </span>
          <button
            aria-label={"Remove " + name}
            disabled={!items[i]}
            onClick={() => update(change(items, i, -1))}
          >
            −
          </button>
          <button aria-label={"Add " + name} onClick={() => update(change(items, i, 1))}>
            +
          </button>
        </div>
      ))}
      <Summary items={items} />
      <button disabled={!items.some(Boolean)} onClick={() => update(empty())}>
        Reset
      </button>
    </section>
  );
}

function NanoCart() {
  const [cart] = useState(() => atom(empty()));
  return <Shop kind="nano" items={useStore(cart)} set={(next) => cart.set(next)} />;
}
function SignalCart() {
  const cart = useSignal(empty());
  return (
    <Shop
      kind="signals"
      items={cart.value}
      set={(next) => {
        cart.value = next;
      }}
    />
  );
}
export default function Carts() {
  return (
    <div class="ph-task-grid">
      <NanoCart />
      <SignalCart />
    </div>
  );
}
