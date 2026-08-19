import {
  menuProducts,
  type Language,
  type MenuProduct,
  type ProductCategory,
} from "../data/site-content";

type RuntimeBindings = {
  DB?: D1Database;
  BUCKET?: R2Bucket;
};

type ProductRow = {
  id: string;
  name_az: string;
  name_en: string;
  name_ru: string;
  description_az: string;
  description_en: string;
  description_ru: string;
  category: ProductCategory;
  price_cents: number;
  price_label: string;
  accent: string;
  image_key: string | null;
  image_filename: string | null;
  image_content_type: string | null;
  active: number;
  featured: number;
  stock_status: StockStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type AdminProduct = MenuProduct & {
  active: boolean;
  featured: boolean;
  stockStatus: StockStatus;
  sortOrder: number;
  imageFilename: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  name: Record<Language, string>;
  description: Record<Language, string>;
  category: ProductCategory;
  price: number;
  priceLabel: string;
  accent: string;
  active: boolean;
  featured: boolean;
  stockStatus: StockStatus;
};

const PRODUCT_SELECT = `
  SELECT id, name_az, name_en, name_ru, description_az, description_en,
    description_ru, category, price_cents, price_label, accent, image_key,
    image_filename, image_content_type, active, featured, stock_status,
    sort_order, created_at, updated_at
  FROM products
`;

let catalogReady: Promise<void> | null = null;

async function getRuntimeBindings(): Promise<RuntimeBindings> {
  const { env } = await import("cloudflare:workers");
  return env as unknown as RuntimeBindings;
}

export async function getDatabase(): Promise<D1Database> {
  const database = (await getRuntimeBindings()).DB;
  if (!database) throw new Error("Məhsul bazası hazırda əlçatan deyil.");
  return database;
}

export async function getBucket(): Promise<R2Bucket> {
  const bucket = (await getRuntimeBindings()).BUCKET;
  if (!bucket) throw new Error("Şəkil yaddaşı hazırda əlçatan deyil.");
  return bucket;
}

export async function ensureCatalog(): Promise<void> {
  catalogReady ??= initializeCatalog().catch((error) => {
    catalogReady = null;
    throw error;
  });
  return catalogReady;
}

async function initializeCatalog(): Promise<void> {
  const database = await getDatabase();
  await database.batch([
    database.prepare(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        name_az TEXT NOT NULL,
        name_en TEXT NOT NULL,
        name_ru TEXT NOT NULL,
        description_az TEXT NOT NULL DEFAULT '',
        description_en TEXT NOT NULL DEFAULT '',
        description_ru TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        price_cents INTEGER NOT NULL,
        price_label TEXT NOT NULL,
        accent TEXT NOT NULL DEFAULT '#9a6845',
        image_key TEXT,
        image_filename TEXT,
        image_content_type TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        featured INTEGER NOT NULL DEFAULT 0,
        stock_status TEXT NOT NULL DEFAULT 'in_stock',
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
    database.prepare(`
      CREATE INDEX IF NOT EXISTS products_status_sort_idx
      ON products (active, sort_order, created_at)
    `),
    database.prepare(`
      CREATE TABLE IF NOT EXISTS admin_ownership (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        email TEXT NOT NULL UNIQUE,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `),
  ]);

  const seedStatements = menuProducts.map((product, index) =>
    database
      .prepare(`
        INSERT OR IGNORE INTO products (
          id, name_az, name_en, name_ru, description_az, description_en,
          description_ru, category, price_cents, price_label, accent, active,
          featured, stock_status, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 'in_stock', ?)
      `)
      .bind(
        product.id,
        product.name.az,
        product.name.en,
        product.name.ru,
        product.description.az,
        product.description.en,
        product.description.ru,
        product.category,
        Math.round(product.price * 100),
        product.priceLabel,
        product.accent,
        index,
      ),
  );
  await database.batch(seedStatements);
}

export async function listProducts(includeInactive = false): Promise<AdminProduct[]> {
  await ensureCatalog();
  const statement = includeInactive
    ? `${PRODUCT_SELECT} ORDER BY sort_order ASC, created_at DESC`
    : `${PRODUCT_SELECT} WHERE active = 1 ORDER BY sort_order ASC, created_at DESC`;
  const result = await (await getDatabase()).prepare(statement).all<ProductRow>();
  return result.results.map(toProduct);
}

export async function getProductRow(id: string): Promise<ProductRow | null> {
  await ensureCatalog();
  return (await getDatabase())
    .prepare(`${PRODUCT_SELECT} WHERE id = ? LIMIT 1`)
    .bind(id)
    .first<ProductRow>();
}

export async function createProduct(
  input: ProductInput,
  image: File | null,
): Promise<AdminProduct> {
  await ensureCatalog();
  const id = `menu-${crypto.randomUUID()}`;
  const uploaded = image ? await uploadProductImage(id, image) : null;
  const database = await getDatabase();
  const maxSort = await database
    .prepare("SELECT COALESCE(MAX(sort_order), -1) AS value FROM products")
    .first<{ value: number }>();

  try {
    await database
      .prepare(`
        INSERT INTO products (
          id, name_az, name_en, name_ru, description_az, description_en,
          description_ru, category, price_cents, price_label, accent,
          image_key, image_filename, image_content_type, active, featured,
          stock_status, sort_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id,
        input.name.az,
        input.name.en,
        input.name.ru,
        input.description.az,
        input.description.en,
        input.description.ru,
        input.category,
        Math.round(input.price * 100),
        input.priceLabel,
        input.accent,
        uploaded?.key ?? null,
        uploaded?.filename ?? null,
        uploaded?.contentType ?? null,
        input.active ? 1 : 0,
        input.featured ? 1 : 0,
        input.stockStatus,
        (maxSort?.value ?? -1) + 1,
      )
      .run();
  } catch (error) {
    if (uploaded) await (await getBucket()).delete(uploaded.key);
    throw error;
  }

  const row = await getProductRow(id);
  if (!row) throw new Error("Məhsul yaradıldı, lakin oxuna bilmədi.");
  return toProduct(row);
}

export async function updateProduct(
  id: string,
  input: ProductInput,
  image: File | null,
): Promise<AdminProduct | null> {
  const current = await getProductRow(id);
  if (!current) return null;
  const uploaded = image ? await uploadProductImage(id, image) : null;
  const database = await getDatabase();

  try {
    await database
      .prepare(`
        UPDATE products SET
          name_az = ?, name_en = ?, name_ru = ?, description_az = ?,
          description_en = ?, description_ru = ?, category = ?,
          price_cents = ?, price_label = ?, accent = ?, image_key = ?,
          image_filename = ?, image_content_type = ?, active = ?, featured = ?,
          stock_status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .bind(
        input.name.az,
        input.name.en,
        input.name.ru,
        input.description.az,
        input.description.en,
        input.description.ru,
        input.category,
        Math.round(input.price * 100),
        input.priceLabel,
        input.accent,
        uploaded?.key ?? current.image_key,
        uploaded?.filename ?? current.image_filename,
        uploaded?.contentType ?? current.image_content_type,
        input.active ? 1 : 0,
        input.featured ? 1 : 0,
        input.stockStatus,
        id,
      )
      .run();
  } catch (error) {
    if (uploaded) await (await getBucket()).delete(uploaded.key);
    throw error;
  }

  if (uploaded && current.image_key) await (await getBucket()).delete(current.image_key);
  const row = await getProductRow(id);
  return row ? toProduct(row) : null;
}

export async function setProductActive(
  id: string,
  active: boolean,
): Promise<AdminProduct | null> {
  const current = await getProductRow(id);
  if (!current) return null;
  await (await getDatabase())
    .prepare("UPDATE products SET active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(active ? 1 : 0, id)
    .run();
  const row = await getProductRow(id);
  return row ? toProduct(row) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const current = await getProductRow(id);
  if (!current) return false;
  await (await getDatabase()).prepare("DELETE FROM products WHERE id = ?").bind(id).run();
  if (current.image_key) await (await getBucket()).delete(current.image_key);
  return true;
}

export async function claimAdminOwner(email: string): Promise<boolean> {
  await ensureCatalog();
  await (await getDatabase())
    .prepare("INSERT OR IGNORE INTO admin_ownership (id, email) VALUES (1, ?)")
    .bind(email.toLowerCase())
    .run();
  return isAdminOwner(email);
}

export async function isAdminOwner(email: string): Promise<boolean> {
  await ensureCatalog();
  const owner = await (await getDatabase())
    .prepare("SELECT email FROM admin_ownership WHERE id = 1")
    .first<{ email: string }>();
  return owner?.email.toLowerCase() === email.toLowerCase();
}

async function uploadProductImage(id: string, image: File) {
  const extension = image.type === "image/png" ? "png" : image.type === "image/webp" ? "webp" : "jpg";
  const key = `products/${id}/${crypto.randomUUID()}.${extension}`;
  await (await getBucket()).put(key, await image.arrayBuffer(), {
    httpMetadata: { contentType: image.type },
    customMetadata: { originalName: image.name },
  });
  return { key, filename: image.name, contentType: image.type };
}

function toProduct(row: ProductRow): AdminProduct {
  const seedImage = menuProducts.find((product) => product.id === row.id)?.image ?? null;

  return {
    id: row.id,
    name: { az: row.name_az, en: row.name_en, ru: row.name_ru },
    description: {
      az: row.description_az,
      en: row.description_en,
      ru: row.description_ru,
    },
    category: row.category,
    price: row.price_cents / 100,
    priceLabel: row.price_label,
    accent: row.accent,
    image: row.image_key
      ? `/api/product-image/${encodeURIComponent(row.id)}?v=${encodeURIComponent(row.updated_at)}`
      : seedImage,
    active: row.active === 1,
    featured: row.featured === 1,
    stockStatus: row.stock_status,
    sortOrder: row.sort_order,
    imageFilename: row.image_filename,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
