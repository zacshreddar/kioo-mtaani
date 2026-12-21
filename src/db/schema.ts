import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Catalogue rows for the merch tees and the digital art prints. */
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** "merch" | "art" */
  kind: text("kind").notNull(),
  price: integer("price").notNull(),
  image: text("image"),
  /** "logo" renders the KIOO wordmark tee, "white" renders a white garment. */
  variant: text("variant"),
  position: integer("position").notNull().default(0),
});

/** An order placed from the merch / art grids. */
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  item: text("item").notNull(),
  kind: text("kind").notNull(),
  /** null = priced on confirmation (custom orders) */
  price: integer("price"),
  size: text("size"),
  customer: text("customer").notNull(),
  contact: text("contact").notNull(),
  note: text("note"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** A message sent from the contact section. */
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  contact: text("contact").notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Message = typeof messages.$inferSelect;
