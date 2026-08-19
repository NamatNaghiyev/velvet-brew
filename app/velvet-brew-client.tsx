"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type CSSProperties } from "react";

import {
  categories,
  contactLinks,
  languages,
  menuProducts,
  siteCopy,
  type Language,
  type MenuProduct,
  type ProductCategory,
} from "../data/site-content";

type CartState = Record<string, number>;

const localeByLanguage: Record<Language, string> = {
  az: "az-AZ",
  en: "en-US",
  ru: "ru-RU",
};

const isLanguage = (value: string | null): value is Language =>
  value === "az" || value === "en" || value === "ru";

const formatPrice = (value: number, language: Language) =>
  new Intl.NumberFormat(localeByLanguage[language], {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(value);

type LanguageSwitcherProps = {
  language: Language;
  label: string;
  onChange: (language: Language) => void;
  mobile?: boolean;
};

function LanguageSwitcher({
  language,
  label,
  onChange,
  mobile = false,
}: LanguageSwitcherProps) {
  return (
    <div
      className={`language-switcher${mobile ? " language-switcher--mobile" : ""}`}
      role="group"
      aria-label={label}
    >
      {languages.map((item) => (
        <button
          key={item.key}
          className={language === item.key ? "is-active" : ""}
          type="button"
          title={item.label}
          aria-label={item.label}
          aria-pressed={language === item.key}
          onClick={() => onChange(item.key)}
        >
          {item.shortLabel}
        </button>
      ))}
    </div>
  );
}

export default function VelvetBrewClient() {
  const [showLoader, setShowLoader] = useState(true);
  const [loaderComplete, setLoaderComplete] = useState(false);
  const [loaderProgress, setLoaderProgress] = useState(8);
  const [language, setLanguage] = useState<Language>("az");
  const [selectedCategory, setSelectedCategory] = useState<"all" | ProductCategory>("all");
  const [products, setProducts] = useState<MenuProduct[]>(menuProducts);
  const [cart, setCart] = useState<CartState>({});
  const [cartOpen, setCartOpen] = useState(false);

  const copy = siteCopy[language];

  const navItems = [
    { label: copy.nav.about, href: "#mekan" },
    { label: copy.nav.menu, href: "#menyu" },
    { label: copy.nav.contact, href: "#elaqe" },
  ];

  useEffect(() => {
    const storageKey = "velvet-brew-intro-seen";
    const alreadySeen = window.sessionStorage.getItem(storageKey) === "true";

    if (alreadySeen) {
      const frame = window.requestAnimationFrame(() => setShowLoader(false));
      return () => window.cancelAnimationFrame(frame);
    }

    document.body.classList.add("site-is-loading");

    let finished = false;
    let finishTimer: number | undefined;
    let hideTimer: number | undefined;
    const startedAt = window.performance.now();
    const progressTimer = window.setInterval(() => {
      setLoaderProgress((current) => Math.min(90, current + Math.max(2, Math.round((92 - current) * 0.16))));
    }, 110);

    const finishLoading = () => {
      if (finished) return;
      finished = true;

      const minimumVisibleTime = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 300 : 1100;
      const remainingTime = Math.max(0, minimumVisibleTime - (window.performance.now() - startedAt));

      finishTimer = window.setTimeout(() => {
        window.clearInterval(progressTimer);
        setLoaderProgress(100);
        setLoaderComplete(true);
        window.sessionStorage.setItem(storageKey, "true");

        hideTimer = window.setTimeout(() => {
          setShowLoader(false);
          document.body.classList.remove("site-is-loading");
        }, 420);
      }, remainingTime);
    };

    const safetyTimer = window.setTimeout(finishLoading, 2600);

    if (document.readyState === "complete") finishLoading();
    else window.addEventListener("load", finishLoading, { once: true });

    return () => {
      window.removeEventListener("load", finishLoading);
      window.clearInterval(progressTimer);
      window.clearTimeout(safetyTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
      if (hideTimer) window.clearTimeout(hideTimer);
      document.body.classList.remove("site-is-loading");
    };
  }, []);

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem("velvet-brew-language");
    if (!isLanguage(savedLanguage)) return;

    const restoreLanguage = window.setTimeout(() => setLanguage(savedLanguage), 0);
    return () => window.clearTimeout(restoreLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = copy.metaTitle;
    window.localStorage.setItem("velvet-brew-language", language);
  }, [copy.metaTitle, language]);

  useEffect(() => {
    document.body.classList.toggle("cart-is-open", cartOpen);

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("cart-is-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [cartOpen]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/products", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Menyu yenilənə bilmədi");
        return response.json() as Promise<{ products?: MenuProduct[] }>;
      })
      .then((payload) => {
        if (Array.isArray(payload.products)) setProducts(payload.products);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Statik menyu ehtiyat variant kimi ekranda qalır.
      });
    return () => controller.abort();
  }, []);

  const filteredProducts = useMemo(
    () =>
      selectedCategory === "all"
        ? products
        : products.filter((product) => product.category === selectedCategory),
    [products, selectedCategory],
  );

  const cartItems = useMemo(
    () =>
      products
        .filter((product) => (cart[product.id] ?? 0) > 0)
        .map((product) => ({ ...product, quantity: cart[product.id] })),
    [cart, products],
  );

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const whatsappOrderUrl = useMemo(() => {
    const lines = cartItems.map((item) => {
      const itemName = item.name[language];
      return `• ${itemName} × ${item.quantity} — ${formatPrice(item.price * item.quantity, language)} ₼`;
    });
    const message = [
      copy.cart.whatsappGreeting,
      ...lines,
      `${copy.cart.total}: ${formatPrice(cartTotal, language)} ₼`,
    ].join("\n");
    return `https://wa.me/994507083601?text=${encodeURIComponent(message)}`;
  }, [cartItems, cartTotal, copy.cart.total, copy.cart.whatsappGreeting, language]);

  const categoryLabels = useMemo(
    () =>
      Object.fromEntries(
        categories
          .filter((category) => category.key !== "all")
          .map((category) => [category.key, category.label[language]]),
      ) as Record<ProductCategory, string>,
    [language],
  );

  const changeQuantity = (productId: string, change: number) => {
    setCart((current) => {
      const nextQuantity = Math.max(0, (current[productId] ?? 0) + change);
      const nextCart = { ...current };
      if (nextQuantity === 0) delete nextCart[productId];
      else nextCart[productId] = nextQuantity;
      return nextCart;
    });
  };

  const addToCart = (product: MenuProduct) => {
    changeQuantity(product.id, 1);
  };

  const cartAriaLabel = `${copy.cart.openLabel}: ${cartCount} ${copy.cart.itemCount}`;

  return (
    <>
      {showLoader && (
        <div
          className={`site-loader${loaderComplete ? " is-complete" : ""}`}
          role="status"
          aria-live="polite"
          aria-label="Velvet Brew yüklənir"
        >
          <div className="site-loader__glow" aria-hidden="true" />
          <div className="site-loader__content">
            <span className="site-loader__eyebrow">Coffee · Baku</span>
            <strong>Velvet Brew</strong>
            <div className="site-loader__progress" aria-hidden="true">
              <span style={{ width: `${loaderProgress}%` }} />
            </div>
            <small>{String(loaderProgress).padStart(2, "0")}%</small>
          </div>
        </div>
      )}

      <main data-language={language} lang={language} aria-busy={showLoader}>
      <section className="hero" id="ana-sehife" aria-labelledby="hero-title">
        <video
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/media/coffee-hero-poster.webp"
          aria-hidden="true"
        >
          <source src="/media/coffee-hero.webm" type="video/webm" />
          <source src="/media/coffee-hero.mp4" type="video/mp4" />
        </video>
        <div className="hero__overlay" aria-hidden="true" />

        <header className="site-header shell">
          <a className="brand" href="#ana-sehife" aria-label={copy.hero.homeLabel}>
            <span className="brand__text">Velvet Brew</span>
          </a>

          <nav className="desktop-nav" aria-label={copy.hero.navigationLabel}>
            {navItems.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </nav>

          <div className="header-actions">
            <LanguageSwitcher
              language={language}
              label={copy.languageLabel}
              onChange={setLanguage}
            />
            <a className="header-cta" href="#rezervasiya">{copy.nav.reserve}</a>
            <button className="header-cart" type="button" onClick={() => setCartOpen(true)} aria-label={cartAriaLabel}>
              {copy.nav.cart} <span>{cartCount}</span>
            </button>
          </div>

          <div className="mobile-header-actions">
            <button className="header-cart" type="button" onClick={() => setCartOpen(true)} aria-label={cartAriaLabel}>
              {copy.nav.cart} <span>{cartCount}</span>
            </button>
            <details className="mobile-menu">
              <summary aria-label={copy.hero.mobileMenuLabel}><span /><span /></summary>
              <nav aria-label={copy.hero.mobileNavigationLabel}>
                {navItems.map((item) => (
                  <a key={item.href} href={item.href}>{item.label}</a>
                ))}
                <a href="#rezervasiya">{copy.nav.reserve}</a>
                <LanguageSwitcher
                  language={language}
                  label={copy.languageLabel}
                  onChange={setLanguage}
                  mobile
                />
              </nav>
            </details>
          </div>
        </header>

        <div className="hero__content shell">
          <div className="hero__eyebrow">
            {copy.hero.eyebrow} <span aria-hidden="true">•</span> {copy.hero.city}
          </div>
          <h1 id="hero-title">
            <span>{copy.hero.titleTop}</span>
            <span><em>{copy.hero.titleAccent}</em> {copy.hero.titleEnd}</span>
          </h1>
          <p>{copy.hero.description}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="#menyu">
              {copy.hero.menuCta} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div className="hero__footer shell">
          {copy.hero.stats.map((stat, index) => (
            <div className="hero-stat" key={stat.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div><strong>{stat.title}</strong><small>{stat.detail}</small></div>
            </div>
          ))}
        </div>
      </section>

      <section className="brand-note" id="mekan" aria-labelledby="brand-note-title">
        <div className="shell brand-note__grid">
          <p className="section-kicker">{copy.about.kicker}</p>
          <div>
            <h2 id="brand-note-title">
              {copy.about.title}
              <em>{copy.about.titleAccent}</em>
            </h2>
            <p className="brand-note__copy">{copy.about.copy}</p>
          </div>
          <div className="brand-note__facts" aria-label={copy.about.factsLabel}>
            {copy.about.facts.map((fact) => (
              <div key={fact.label}><strong>{fact.value}</strong><span>{fact.label}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="menu-section" id="menyu" aria-labelledby="menu-title">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="section-kicker">{copy.menu.kicker}</p>
              <h2 id="menu-title">{copy.menu.titleLine1}<br />{copy.menu.titleLine2}</h2>
            </div>
            {copy.menu.intro ? <p>{copy.menu.intro}</p> : null}
          </div>

          <div className="category-filter" role="group" aria-label={copy.menu.categoryLabel}>
            {categories.map((category) => (
              <button
                key={category.key}
                className={selectedCategory === category.key ? "is-active" : ""}
                type="button"
                onClick={() => setSelectedCategory(category.key)}
              >
                {category.label[language]}
              </button>
            ))}
          </div>

          <div className="menu-grid" aria-live="polite">
            {filteredProducts.map((product, index) => {
              const productName = product.name[language];
              return (
                <article className="menu-card" key={product.id}>
                  <div
                    className="menu-card__visual"
                    style={{ "--product-accent": product.accent } as CSSProperties}
                  >
                    <span className="menu-card__number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="menu-card__category">{categoryLabels[product.category]}</span>
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={productName}
                        fill
                        sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw"
                        unoptimized
                      />
                    ) : (
                      <div className="product-placeholder" aria-label={`${productName} ${copy.menu.imagePendingLabel}`}>
                        <strong>{productName.slice(0, 2).toUpperCase()}</strong>
                        <span>{copy.menu.imagePending}</span>
                      </div>
                    )}
                  </div>
                  <div className="menu-card__body">
                    <div className="menu-card__copy">
                      <h3>{productName}</h3>
                      <p>{product.description[language]}</p>
                    </div>
                    <div className="menu-card__buy">
                      <strong>{product.priceLabel}</strong>
                      <button type="button" onClick={() => addToCart(product)}>
                        {copy.menu.addToCart} <span aria-hidden="true">＋</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="reservation" id="rezervasiya" aria-labelledby="reservation-title">
        <div className="shell reservation__inner">
          <p className="section-kicker section-kicker--light">{copy.reservation.kicker}</p>
          <h2 id="reservation-title">{copy.reservation.titleLine1}<br />{copy.reservation.titleLine2}</h2>
          <p>{copy.reservation.copy}</p>
          <a className="button button--primary" href="https://wa.me/994507083601" target="_blank" rel="noreferrer">{copy.reservation.cta} <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="contact-section" id="elaqe" aria-labelledby="contact-title">
        <div className="shell">
          <div className="section-heading contact-heading">
            <div>
              <p className="section-kicker">{copy.contact.kicker}</p>
              <h2 id="contact-title">{copy.contact.titleLine1}<br />{copy.contact.titleLine2}</h2>
            </div>
            <p>{copy.contact.copy}</p>
          </div>
          <div className="contact-grid">
            {contactLinks.map((contact, index) => (
              <a key={contact.key} className="contact-card" href={contact.url} target="_blank" rel="noreferrer">
                <span>{String(index + 1).padStart(2, "0")}</span><strong>{contact.label[language]}</strong><small>{contact.handle[language]}</small><b aria-hidden="true">↗</b>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="shell site-footer__top">
          <a className="footer-brand" href="#ana-sehife">Velvet Brew</a>
          {copy.footer.tagline ? <p>{copy.footer.tagline}</p> : null}
          <a className="back-top" href="#ana-sehife">{copy.footer.backTop}</a>
        </div>
        <div className="shell site-footer__grid">
          <div><span>{copy.footer.locationTitle}</span><strong>{copy.footer.location}</strong></div>
          <div><span>{copy.footer.hoursTitle}</span><strong>{copy.footer.hours}</strong></div>
          <div><span>{copy.footer.contactTitle}</span><strong>{copy.footer.contact}</strong></div>
        </div>
        <div className="shell site-footer__bottom"><span>© 2026 Velvet Brew</span><span>{copy.footer.experience}</span></div>
      </footer>

      <button className="floating-cart" type="button" onClick={() => setCartOpen(true)} aria-label={cartAriaLabel}>
        <span>{copy.nav.cart}</span><strong>{cartCount}</strong>
      </button>

      <div className={`cart-layer ${cartOpen ? "is-open" : ""}`} aria-hidden={!cartOpen}>
        <button className="cart-backdrop" type="button" onClick={() => setCartOpen(false)} aria-label={copy.cart.closeLabel} />
        <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
          <div className="cart-drawer__header">
            <div><span>{copy.cart.order}</span><h2 id="cart-title">{copy.cart.title}</h2></div>
            <button type="button" onClick={() => setCartOpen(false)} aria-label={copy.cart.closeLabel}>×</button>
          </div>
          <div className="cart-drawer__content">
            {cartItems.length === 0 ? (
              <div className="empty-cart">
                <span>00</span><h3>{copy.cart.emptyTitle}</h3><p>{copy.cart.emptyCopy}</p>
                <button type="button" onClick={() => setCartOpen(false)}>{copy.cart.backToMenu}</button>
              </div>
            ) : (
              cartItems.map((item) => {
                const itemName = item.name[language];
                return (
                  <article className="cart-item" key={item.id}>
                    <div className="cart-item__thumb" style={{ "--product-accent": item.accent } as CSSProperties}>
                      {item.image ? (
                        <Image src={item.image} alt="" fill sizes="62px" unoptimized={item.image.startsWith("/api/")} />
                      ) : (
                        <span>{itemName.slice(0, 2).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="cart-item__info">
                      <h3>{itemName}</h3>
                      <span>{formatPrice(item.price, language)} ₼</span>
                      <div className="quantity-control">
                        <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label={`${itemName}: ${copy.cart.decrease}`}>−</button>
                        <strong>{item.quantity}</strong>
                        <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label={`${itemName}: ${copy.cart.increase}`}>＋</button>
                      </div>
                    </div>
                    <strong>{formatPrice(item.price * item.quantity, language)} ₼</strong>
                  </article>
                );
              })
            )}
          </div>
          <div className="cart-drawer__footer">
            <div><span>{copy.cart.total}</span><strong>{formatPrice(cartTotal, language)} ₼</strong></div>
            <a className={cartItems.length ? "cart-order-button" : "cart-order-button is-disabled"} href={cartItems.length ? whatsappOrderUrl : undefined} target="_blank" rel="noreferrer" aria-disabled={!cartItems.length}>{copy.cart.whatsappPending}</a>
            <small>{copy.cart.whatsappNote}</small>
          </div>
        </aside>
      </div>
      </main>
    </>
  );
}
