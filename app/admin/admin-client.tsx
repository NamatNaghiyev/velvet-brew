"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";

import { categories, type Language, type ProductCategory } from "../../data/site-content";
import type { AdminProduct, StockStatus } from "../../db/catalog";

type Props = {
  initialProducts: AdminProduct[];
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  adminInstagram: string;
  signOutHref: string;
};

type EditorState = {
  id: string | null;
  name: Record<Language, string>;
  description: Record<Language, string>;
  category: ProductCategory;
  price: string;
  priceLabel: string;
  accent: string;
  active: boolean;
  featured: boolean;
  stockStatus: StockStatus;
  existingImage: string | null;
  imageFilename: string | null;
};

const emptyEditor: EditorState = {
  id: null,
  name: { az: "", en: "", ru: "" },
  description: { az: "", en: "", ru: "" },
  category: "hot-coffee",
  price: "",
  priceLabel: "",
  accent: "#9a6845",
  active: true,
  featured: false,
  stockStatus: "in_stock",
  existingImage: null,
  imageFilename: null,
};

const categoryItems = categories.filter(
  (category): category is (typeof categories)[number] & { key: ProductCategory } =>
    category.key !== "all",
);

const stockLabels: Record<StockStatus, string> = {
  in_stock: "Stokda var",
  low_stock: "Az qalıb",
  out_of_stock: "Stokda yoxdur",
};

export default function AdminClient({
  initialProducts,
  adminName,
  adminEmail,
  adminPhone,
  adminInstagram,
  signOutHref,
}: Props) {
  const [products, setProducts] = useState(initialProducts);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "draft">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editor, setEditor] = useState<EditorState>(emptyEditor);
  const [formLanguage, setFormLanguage] = useState<Language>("az");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("az");
    return products.filter((product) => {
      const matchesQuery = !normalizedQuery ||
        product.name.az.toLocaleLowerCase("az").includes(normalizedQuery) ||
        product.description.az.toLocaleLowerCase("az").includes(normalizedQuery);
      const matchesStatus = statusFilter === "all" ||
        (statusFilter === "active" ? product.active : !product.active);
      return matchesQuery && matchesStatus;
    });
  }, [products, query, statusFilter]);

  const stats = useMemo(() => ({
    total: products.length,
    active: products.filter((product) => product.active).length,
    withImage: products.filter((product) => product.image).length,
    stockWarning: products.filter((product) => product.stockStatus !== "in_stock").length,
  }), [products]);

  const openNewProduct = () => {
    revokePreview(imagePreview);
    setEditor(emptyEditor);
    setImageFile(null);
    setImagePreview(null);
    setFormLanguage("az");
    setEditorOpen(true);
  };

  const openEditProduct = (product: AdminProduct) => {
    revokePreview(imagePreview);
    setEditor({
      id: product.id,
      name: { ...product.name },
      description: { ...product.description },
      category: product.category,
      price: String(product.price),
      priceLabel: product.priceLabel,
      accent: product.accent,
      active: product.active,
      featured: product.featured,
      stockStatus: product.stockStatus,
      existingImage: product.image,
      imageFilename: product.imageFilename,
    });
    setImageFile(null);
    setImagePreview(null);
    setFormLanguage("az");
    setEditorOpen(true);
  };

  const closeEditor = () => {
    if (saving) return;
    revokePreview(imagePreview);
    setImagePreview(null);
    setImageFile(null);
    setEditorOpen(false);
  };

  const selectImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (!(["image/jpeg", "image/png", "image/webp"].includes(file.type)) || file.size > 5 * 1024 * 1024) {
      showToast("error", "Şəkil JPG, PNG və ya WEBP formatında və maksimum 5 MB olmalıdır.");
      event.target.value = "";
      return;
    }
    revokePreview(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const saveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    const form = new FormData();
    form.set("nameAz", editor.name.az);
    form.set("nameEn", editor.name.en);
    form.set("nameRu", editor.name.ru);
    form.set("descriptionAz", editor.description.az);
    form.set("descriptionEn", editor.description.en);
    form.set("descriptionRu", editor.description.ru);
    form.set("category", editor.category);
    form.set("price", editor.price);
    form.set("priceLabel", editor.priceLabel);
    form.set("accent", editor.accent);
    form.set("active", String(editor.active));
    form.set("featured", String(editor.featured));
    form.set("stockStatus", editor.stockStatus);
    if (imageFile) form.set("image", imageFile);

    try {
      const response = await fetch(
        editor.id ? `/api/admin/products/${encodeURIComponent(editor.id)}` : "/api/admin/products",
        { method: editor.id ? "PUT" : "POST", body: form },
      );
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payloadError(payload, "Məhsul yadda saxlanmadı."));

      const saved = payload.product as AdminProduct;
      setProducts((current) => editor.id
        ? current.map((product) => product.id === saved.id ? saved : product)
        : [...current, saved]);
      showToast("success", editor.id ? "Məhsul yeniləndi." : "Yeni məhsul menyuya əlavə edildi.");
      closeEditorAfterSave();
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Xəta baş verdi.");
    } finally {
      setSaving(false);
    }
  };

  const toggleProduct = async (product: AdminProduct) => {
    setBusyId(product.id);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: !product.active }),
      });
      const payload = await readPayload(response);
      if (!response.ok) throw new Error(payloadError(payload, "Status dəyişdirilmədi."));
      const updated = payload.product as AdminProduct;
      setProducts((current) => current.map((item) => item.id === updated.id ? updated : item));
      showToast("success", updated.active ? "Məhsul menyuda aktivdir." : "Məhsul qaralamaya keçirildi.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Xəta baş verdi.");
    } finally {
      setBusyId(null);
    }
  };

  const removeProduct = async (product: AdminProduct) => {
    if (!window.confirm(`“${product.name.az}” məhsulu tam silinsin?`)) return;
    setBusyId(product.id);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: "DELETE" });
      if (!response.ok) {
        const payload = await readPayload(response);
        throw new Error(payloadError(payload, "Məhsul silinmədi."));
      }
      setProducts((current) => current.filter((item) => item.id !== product.id));
      showToast("success", "Məhsul silindi.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Xəta baş verdi.");
    } finally {
      setBusyId(null);
    }
  };

  const showToast = (kind: "success" | "error", text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 3600);
  };

  const closeEditorAfterSave = () => {
    revokePreview(imagePreview);
    setImagePreview(null);
    setImageFile(null);
    setEditorOpen(false);
  };

  const currentImage = imagePreview ?? editor.existingImage;

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-logo" href="/" aria-label="Velvet Brew saytı">
          <span>VB</span>
          <div><strong>Velvet Brew</strong><small>İdarəetmə paneli</small></div>
        </Link>

        <nav className="admin-nav" aria-label="Admin naviqasiyası">
          <a className="is-active" href="#dashboard"><span>⌂</span> İcmal</a>
          <a href="#products"><span>□</span> Məhsullar <b>{products.length}</b></a>
          <button type="button" onClick={openNewProduct}><span>＋</span> Yeni məhsul</button>
        </nav>

        <div className="admin-sidebar__bottom">
          <Link href="/" target="_blank"><span>↗</span> Sayta bax</Link>
          <a href={signOutHref}><span>⇥</span> Çıxış</a>
          <div className="admin-user">
            <span>{initials(adminName)}</span>
            <div>
              <strong>{adminName}</strong>
              <small>{adminPhone} · {adminInstagram}</small>
              <small>{adminEmail}</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="admin-main" id="dashboard">
        <header className="admin-topbar">
          <div>
            <p>{adminName} · {adminPhone} · {adminInstagram}</p>
            <h1>Salam, {firstName(adminName)}</h1>
          </div>
          <div className="admin-topbar__actions">
            <Link href="/" target="_blank">Canlı saytı aç ↗</Link>
            <button type="button" onClick={openNewProduct}><span>＋</span> Yeni məhsul əlavə et</button>
          </div>
        </header>

        <section className="admin-stats" aria-label="Menyu statistikası">
          <article><span>01</span><p>Ümumi məhsul</p><strong>{stats.total}</strong><small>Menyudakı bütün qeydlər</small></article>
          <article><span>02</span><p>Aktiv məhsul</p><strong>{stats.active}</strong><small>Saytda görünənlər</small></article>
          <article><span>03</span><p>Şəkilli məhsul</p><strong>{stats.withImage}</strong><small>{stats.total - stats.withImage} şəkil gözləyir</small></article>
          <article className={stats.stockWarning ? "has-warning" : ""}><span>04</span><p>Stok xəbərdarlığı</p><strong>{stats.stockWarning}</strong><small>Diqqət tələb edənlər</small></article>
        </section>

        <section className="admin-products" id="products">
          <div className="admin-section-heading">
            <div><p>Menyu kataloqu</p><h2>Məhsullar</h2></div>
            <button type="button" onClick={openNewProduct}>＋ Məhsul əlavə et</button>
          </div>

          <div className="admin-toolbar">
            <label className="admin-search">
              <span aria-hidden="true">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Məhsul adı və ya məlumatda axtar..." />
            </label>
            <div className="admin-filter" role="group" aria-label="Status filtri">
              {(["all", "active", "draft"] as const).map((status) => (
                <button key={status} className={statusFilter === status ? "is-active" : ""} type="button" onClick={() => setStatusFilter(status)}>
                  {status === "all" ? "Hamısı" : status === "active" ? "Aktiv" : "Qaralama"}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Məhsul</th><th>Kateqoriya</th><th>Qiymət</th><th>Stok</th><th>Status</th><th><span className="sr-only">Əməliyyatlar</span></th></tr></thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id} className={!product.active ? "is-draft" : ""}>
                    <td>
                      <div className="admin-product-cell">
                        <ProductThumb product={product} />
                        <div><strong>{product.name.az}</strong><small>{product.description.az}</small></div>
                      </div>
                    </td>
                    <td><span className="category-pill">{categoryLabel(product.category)}</span></td>
                    <td><strong className="admin-price">{product.priceLabel}</strong></td>
                    <td><span className={`stock-pill stock-pill--${product.stockStatus}`}>{stockLabels[product.stockStatus]}</span></td>
                    <td>
                      <button className={`status-toggle ${product.active ? "is-active" : ""}`} disabled={busyId === product.id} type="button" onClick={() => toggleProduct(product)}>
                        <span /> {product.active ? "Aktiv" : "Qaralama"}
                      </button>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button type="button" onClick={() => openEditProduct(product)} aria-label={`${product.name.az} redaktə et`}>Redaktə</button>
                        <button className="is-danger" disabled={busyId === product.id} type="button" onClick={() => removeProduct(product)} aria-label={`${product.name.az} sil`}>Sil</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filteredProducts.length && <div className="admin-empty"><span>⌕</span><h3>Məhsul tapılmadı</h3><p>Axtarış sözünü və ya status filtrini dəyiş.</p></div>}
          </div>
        </section>
      </section>

      <div className={`editor-layer ${editorOpen ? "is-open" : ""}`} aria-hidden={!editorOpen}>
        <button className="editor-backdrop" type="button" onClick={closeEditor} aria-label="Pəncərəni bağla" />
        <aside className="product-editor" role="dialog" aria-modal="true" aria-labelledby="editor-title">
          <header>
            <div><p>{editor.id ? "Məhsulu yenilə" : "Menyuya yeni dad əlavə et"}</p><h2 id="editor-title">{editor.id ? "Məhsulu redaktə et" : "Yeni məhsul"}</h2></div>
            <button type="button" onClick={closeEditor} aria-label="Bağla">×</button>
          </header>

          <form onSubmit={saveProduct}>
            <div className="editor-scroll">
              <section className="form-section">
                <div className="form-section__title"><span>01</span><div><h3>Məhsul şəkli</h3><p>JPG, PNG və ya WEBP · maksimum 5 MB</p></div></div>
                <label className={`image-uploader ${currentImage ? "has-image" : ""}`}>
                  {currentImage ? (
                    <Image src={currentImage} alt="Məhsul önizləməsi" fill sizes="440px" unoptimized />
                  ) : (
                    <div><strong>＋</strong><span>Şəkli seç və ya bura burax</span><small>Məhsul kartında 4:5 nisbəti daha yaxşı görünür</small></div>
                  )}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} />
                  {currentImage && <span className="image-uploader__change">Şəkli dəyiş</span>}
                </label>
                {(imageFile?.name || editor.imageFilename) && <p className="selected-file">✓ {imageFile?.name ?? editor.imageFilename}</p>}
              </section>

              <section className="form-section">
                <div className="form-section__title"><span>02</span><div><h3>Ad və məlumat</h3><p>Digər dillər boş qalsa, Azərbaycan mətni istifadə ediləcək</p></div></div>
                <div className="form-language-tabs" role="tablist" aria-label="Məhsul dili">
                  {(["az", "en", "ru"] as Language[]).map((language) => (
                    <button key={language} className={formLanguage === language ? "is-active" : ""} type="button" onClick={() => setFormLanguage(language)}>
                      {language === "az" ? "AZ · Azərbaycan" : language === "en" ? "EN · English" : "RU · Русский"}
                    </button>
                  ))}
                </div>
                <label className="field"><span>Məhsulun adı {formLanguage === "az" && <b>*</b>}</span><input required={formLanguage === "az"} maxLength={80} value={editor.name[formLanguage]} onChange={(event) => setEditor({ ...editor, name: { ...editor.name, [formLanguage]: event.target.value } })} placeholder="Məsələn: Karamel Latte" /></label>
                <label className="field"><span>Haqqında qısa məlumat {formLanguage === "az" && <b>*</b>}</span><textarea required={formLanguage === "az"} minLength={formLanguage === "az" ? 5 : undefined} maxLength={280} rows={4} value={editor.description[formLanguage]} onChange={(event) => setEditor({ ...editor, description: { ...editor.description, [formLanguage]: event.target.value } })} placeholder="Tərkibi və dadı haqqında 1–2 cümlə..." /><small>{editor.description[formLanguage].length}/280</small></label>
              </section>

              <section className="form-section">
                <div className="form-section__title"><span>03</span><div><h3>Satış məlumatları</h3><p>Kateqoriya, qiymət və stok vəziyyəti</p></div></div>
                <div className="form-grid">
                  <label className="field"><span>Kateqoriya <b>*</b></span><select value={editor.category} onChange={(event) => setEditor({ ...editor, category: event.target.value as ProductCategory })}>{categoryItems.map((category) => <option key={category.key} value={category.key}>{category.label.az}</option>)}</select></label>
                  <label className="field"><span>Başlanğıc qiymət <b>*</b></span><div className="price-input"><input required min="0.1" max="10000" step="0.1" inputMode="decimal" value={editor.price} onChange={(event) => setEditor({ ...editor, price: event.target.value })} placeholder="7.5" /><i>₼</i></div></label>
                  <label className="field field--wide"><span>Kartda qiymət yazısı</span><input maxLength={60} value={editor.priceLabel} onChange={(event) => setEditor({ ...editor, priceLabel: event.target.value })} placeholder="Məsələn: 7.5 / 8 ₼" /></label>
                  <label className="field"><span>Stok vəziyyəti</span><select value={editor.stockStatus} onChange={(event) => setEditor({ ...editor, stockStatus: event.target.value as StockStatus })}>{Object.entries(stockLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                  <label className="field"><span>Kart vurğu rəngi</span><div className="color-input"><input type="color" value={editor.accent} onChange={(event) => setEditor({ ...editor, accent: event.target.value })} /><code>{editor.accent}</code></div></label>
                </div>
                <div className="form-switches">
                  <label><input type="checkbox" checked={editor.active} onChange={(event) => setEditor({ ...editor, active: event.target.checked })} /><span /><div><strong>Saytda göstər</strong><small>Aktivdirsə, müştərilər menyuda görəcək</small></div></label>
                  <label><input type="checkbox" checked={editor.featured} onChange={(event) => setEditor({ ...editor, featured: event.target.checked })} /><span /><div><strong>Seçilmiş məhsul</strong><small>Gələcək xüsusi sıralama üçün işarələ</small></div></label>
                </div>
              </section>
            </div>

            <footer>
              <button className="editor-cancel" type="button" onClick={closeEditor}>Ləğv et</button>
              <button className="editor-save" type="submit" disabled={saving}>{saving ? "Yadda saxlanılır..." : editor.id ? "Dəyişiklikləri saxla" : "Məhsulu əlavə et"}</button>
            </footer>
          </form>
        </aside>
      </div>

      {toast && <div className={`admin-toast admin-toast--${toast.kind}`} role="status"><span>{toast.kind === "success" ? "✓" : "!"}</span>{toast.text}</div>}
    </main>
  );
}

function ProductThumb({ product }: { product: AdminProduct }) {
  return (
    <div className="admin-product-thumb" style={{ backgroundColor: product.accent }}>
      {product.image ? <Image src={product.image} alt="" fill sizes="58px" unoptimized /> : <span>{product.name.az.slice(0, 2).toUpperCase()}</span>}
    </div>
  );
}

function categoryLabel(category: ProductCategory) {
  return categoryItems.find((item) => item.key === category)?.label.az ?? category;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "VB";
}

function firstName(name: string) {
  const value = name.includes("@") ? "Admin" : name.split(/\s+/)[0];
  return value || "Admin";
}

function revokePreview(value: string | null) {
  if (value?.startsWith("blob:")) URL.revokeObjectURL(value);
}

async function readPayload(response: Response): Promise<Record<string, unknown>> {
  try {
    return await response.json() as Record<string, unknown>;
  } catch {
    return {};
  }
}

function payloadError(payload: Record<string, unknown>, fallback: string) {
  return typeof payload.error === "string" ? payload.error : fallback;
}
