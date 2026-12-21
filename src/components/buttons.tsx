"use client";

import { useSite, type OrderItem } from "@/components/site-ui";

type BtnProps = {
  label: string;
  variant?: "primary" | "alt";
  small?: boolean;
};

/** Opens the in-browser 21-page magazine reader. */
export function ReadMagazineButton({ label, variant = "primary", small }: BtnProps) {
  const { openReader } = useSite();
  return (
    <button
      type="button"
      className={small ? `btn sm ${variant === "alt" ? "alt" : ""}` : `btn ${variant === "alt" ? "alt" : ""}`}
      onClick={openReader}
    >
      {label}
    </button>
  );
}

/** Opens the order sheet for a catalogue row. */
export function OrderButton({
  item,
  label = "Order",
  variant = "primary",
  small = false,
}: {
  item: OrderItem;
  label?: string;
  variant?: "primary" | "alt";
  small?: boolean;
}) {
  const { openOrder } = useSite();
  return (
    <button
      type="button"
      className={small ? `btn sm ${variant === "alt" ? "alt" : ""}` : `btn ${variant === "alt" ? "alt" : ""}`}
      onClick={() => openOrder(item)}
    >
      {label}
    </button>
  );
}
