"use client";

import { useSite } from "@/components/site-ui";

type BtnProps = {
  label?: string;
  variant?: "primary" | "alt";
  small?: boolean;
};

/** Opens the in-browser 21-page magazine reader. */
export function ReadMagazineButton({
  label = "Read the magazine",
  variant = "primary",
  small,
}: BtnProps) {
  const { openReader } = useSite();
  return (
    <button
      type="button"
      className={`btn${small ? " sm" : ""}${variant === "alt" ? " alt" : ""}`}
      onClick={openReader}
    >
      {label}
    </button>
  );
}
