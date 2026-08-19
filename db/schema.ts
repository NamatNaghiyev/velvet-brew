import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  nameAz: text("name_az").notNull(),
  nameEn: text("name_en").notNull(),
  nameRu: text("name_ru").notNull(),
  descriptionAz: text("description_az").notNull().default(""),
  descriptionEn: text("description_en").notNull().default(""),
  descriptionRu: text("description_ru").notNull().default(""),
  category: text("category").notNull(),
  priceCents: integer("price_cents").notNull(),
  priceLabel: text("price_label").notNull(),
  accent: text("accent").notNull().default("#9a6845"),
  imageKey: text("image_key"),
  imageFilename: text("image_filename"),
  imageContentType: text("image_content_type"),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  stockStatus: text("stock_status").notNull().default("in_stock"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const adminOwnership = sqliteTable("admin_ownership", {
  id: integer("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
