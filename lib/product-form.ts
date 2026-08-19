import type { Language, ProductCategory } from "../data/site-content";
import type { ProductInput, StockStatus } from "../db/catalog";

const allowedCategories = new Set<ProductCategory>([
  "hot-coffee", "cold-coffee", "tea", "iced-tea", "lemonade", "smoothie",
  "cold-drink", "hot-drink", "food", "dessert", "healthy", "alcohol",
]);
const allowedStock = new Set<StockStatus>(["in_stock", "low_stock", "out_of_stock"]);
const allowedImages = new Set(["image/jpeg", "image/png", "image/webp"]);
const languages: Language[] = ["az", "en", "ru"];

export function parseProductForm(form: FormData): { input: ProductInput; image: File | null } {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const nameAz = read("nameAz");
  const descriptionAz = read("descriptionAz");
  const category = read("category") as ProductCategory;
  const price = Number(read("price"));
  const stockStatus = read("stockStatus") as StockStatus;
  const accent = read("accent") || "#9a6845";

  if (nameAz.length < 2 || nameAz.length > 80) throw new Error("Məhsul adı 2–80 simvol olmalıdır.");
  if (descriptionAz.length < 5 || descriptionAz.length > 280) throw new Error("Qısa məlumat 5–280 simvol olmalıdır.");
  if (!allowedCategories.has(category)) throw new Error("Düzgün kateqoriya seçin.");
  if (!Number.isFinite(price) || price <= 0 || price > 10000) throw new Error("Düzgün qiymət daxil edin.");
  if (!allowedStock.has(stockStatus)) throw new Error("Düzgün stok vəziyyəti seçin.");
  if (!/^#[0-9a-f]{6}$/i.test(accent)) throw new Error("Vurğu rəngi düzgün deyil.");

  const names = Object.fromEntries(languages.map((language) => {
    const value = read(`name${language.toUpperCase()}`) || nameAz;
    return [language, value.slice(0, 80)];
  })) as Record<Language, string>;
  const descriptions = Object.fromEntries(languages.map((language) => {
    const value = read(`description${language.toUpperCase()}`) || descriptionAz;
    return [language, value.slice(0, 280)];
  })) as Record<Language, string>;

  const imageValue = form.get("image");
  const image = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
  if (image && (!allowedImages.has(image.type) || image.size > 5 * 1024 * 1024)) {
    throw new Error("Şəkil JPG, PNG və ya WEBP formatında, maksimum 5 MB olmalıdır.");
  }

  return {
    input: {
      name: names,
      description: descriptions,
      category,
      price,
      priceLabel: read("priceLabel") || `${price} ₼`,
      accent,
      active: read("active") === "true",
      featured: read("featured") === "true",
      stockStatus,
    },
    image,
  };
}
