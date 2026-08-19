export type Language = "az" | "en" | "ru";

export type LocalizedText = Record<Language, string>;

export type ProductCategory =
  | "hot-coffee"
  | "cold-coffee"
  | "tea"
  | "iced-tea"
  | "lemonade"
  | "smoothie"
  | "cold-drink"
  | "hot-drink"
  | "food"
  | "dessert"
  | "healthy"
  | "alcohol";

export type MenuProduct = {
  id: string;
  name: LocalizedText;
  category: ProductCategory;
  description: LocalizedText;
  price: number;
  priceLabel: string;
  accent: string;
  image: string | null;
};

export const languages: Array<{ key: Language; shortLabel: string; label: string }> = [
  { key: "az", shortLabel: "AZ", label: "Azərbaycan dili" },
  { key: "en", shortLabel: "EN", label: "English" },
  { key: "ru", shortLabel: "RU", label: "Русский" },
];

export const categories: Array<{
  key: "all" | ProductCategory;
  label: LocalizedText;
}> = [
  { key: "all", label: { az: "Hamısı", en: "All", ru: "Все" } },
  { key: "hot-coffee", label: { az: "İsti qəhvə", en: "Hot coffee", ru: "Горячий кофе" } },
  { key: "cold-coffee", label: { az: "Soyuq qəhvə", en: "Cold coffee", ru: "Холодный кофе" } },
  { key: "tea", label: { az: "Çay", en: "Tea", ru: "Чай" } },
  { key: "iced-tea", label: { az: "Soyuq çay", en: "Iced tea", ru: "Холодный чай" } },
  { key: "lemonade", label: { az: "Limonad", en: "Lemonade", ru: "Лимонад" } },
  { key: "smoothie", label: { az: "Smuzilər", en: "Smoothies", ru: "Смузи" } },
  { key: "cold-drink", label: { az: "Soyuq içki", en: "Cold drinks", ru: "Холодные напитки" } },
  { key: "hot-drink", label: { az: "İsti içki", en: "Hot drinks", ru: "Горячие напитки" } },
  { key: "food", label: { az: "Yemək", en: "Food", ru: "Еда" } },
  { key: "dessert", label: { az: "Desert", en: "Dessert", ru: "Десерты" } },
  { key: "healthy", label: { az: "Sağlam seçim", en: "Healthy choice", ru: "Полезное" } },
  { key: "alcohol", label: { az: "Alkoqollu", en: "Alcoholic", ru: "Алкогольные" } },
];

// Qiymətlər coffeemoffie.com saytının Azərbaycan menyusundan götürülüb.
// Bir neçə ölçüsü olan məhsul üçün price səbətdə istifadə edilən başlanğıc qiymətdir.
export const menuProducts: MenuProduct[] = [
  {
    id: "cappuccino",
    name: { az: "Cappuccino", en: "Cappuccino", ru: "Капучино" },
    category: "hot-coffee",
    description: {
      az: "Espresso və südün yumşaq, balanslı birləşməsi.",
      en: "A smooth, balanced blend of espresso and milk.",
      ru: "Мягкое и сбалансированное сочетание эспрессо и молока.",
    },
    price: 5.8,
    priceLabel: "5.8 / 6.4 / 7 ₼",
    accent: "#9a6845",
    image: "/menu/cappuccino.webp",
  },
  {
    id: "spanish-latte",
    name: { az: "Spanish latte", en: "Spanish latte", ru: "Испанский латте" },
    category: "hot-coffee",
    description: {
      az: "Espresso, süd və qatılaşdırılmış südlə kremli dad.",
      en: "A creamy blend of espresso, milk and condensed milk.",
      ru: "Сливочный вкус эспрессо, молока и сгущённого молока.",
    },
    price: 7.5,
    priceLabel: "7.5 / 8 ₼",
    accent: "#bc8a61",
    image: "/menu/spanish-latte.webp",
  },
  {
    id: "v60",
    name: { az: "V60", en: "V60", ru: "V60" },
    category: "hot-coffee",
    description: {
      az: "Xüsusi pour-over üsulu ilə yüngül və aydın dad profili.",
      en: "A light, clean flavour profile brewed with the pour-over method.",
      ru: "Лёгкий и чистый вкус, раскрытый методом пуровер.",
    },
    price: 8,
    priceLabel: "8 ₼",
    accent: "#7b4f33",
    image: "/menu/v60.webp",
  },
  {
    id: "cold-brew",
    name: { az: "Cold brew", en: "Cold brew", ru: "Колд брю" },
    category: "cold-coffee",
    description: {
      az: "24 saat soyuq dəmlənən, hamar və güclü qəhvə.",
      en: "A smooth, bold coffee cold-brewed for 24 hours.",
      ru: "Насыщенный и мягкий кофе холодного заваривания в течение 24 часов.",
    },
    price: 8,
    priceLabel: "8 ₼",
    accent: "#4f3c30",
    image: "/menu/cold-brew.webp",
  },
  {
    id: "espresso-tonic",
    name: { az: "Espresso tonic", en: "Espresso tonic", ru: "Эспрессо-тоник" },
    category: "cold-coffee",
    description: {
      az: "Double espresso, buz və tonikin təravətli kontrastı.",
      en: "A refreshing contrast of double espresso, ice and tonic.",
      ru: "Освежающий контраст двойного эспрессо, льда и тоника.",
    },
    price: 8,
    priceLabel: "8 ₼",
    accent: "#9a8759",
    image: "/menu/espresso-tonic.webp",
  },
  {
    id: "ginger-tea",
    name: { az: "Zəncəfilli çay", en: "Ginger tea", ru: "Имбирный чай" },
    category: "tea",
    description: {
      az: "Zəncəfil, portağal, alma, bal və mixəklə isti qarışım.",
      en: "A warming blend of ginger, orange, apple, honey and cloves.",
      ru: "Согревающая смесь имбиря, апельсина, яблока, мёда и гвоздики.",
    },
    price: 6,
    priceLabel: "6 ₼",
    accent: "#9c633a",
    image: "/menu/ginger-tea.webp",
  },
  {
    id: "fruit-iced-tea",
    name: { az: "Soyuq çay meyvəli", en: "Fruit iced tea", ru: "Фруктовый холодный чай" },
    category: "iced-tea",
    description: {
      az: "Meyvə siropu, limon suyu, mineral su və buz.",
      en: "Fruit syrup, lemon juice, sparkling water and ice.",
      ru: "Фруктовый сироп, лимонный сок, минеральная вода и лёд.",
    },
    price: 7.5,
    priceLabel: "7.5 / 8 ₼",
    accent: "#8e3f38",
    image: "/menu/fruit-iced-tea.webp",
  },
  {
    id: "fruit-lemonade",
    name: { az: "Meyvəli limonad", en: "Fruit lemonade", ru: "Фруктовый лимонад" },
    category: "lemonade",
    description: {
      az: "Limon suyu, meyvə siropu, mineral su və bol buz.",
      en: "Lemon juice, fruit syrup, sparkling water and plenty of ice.",
      ru: "Лимонный сок, фруктовый сироп, минеральная вода и много льда.",
    },
    price: 7.5,
    priceLabel: "7.5 / 8.5 ₼",
    accent: "#9b8151",
    image: "/menu/fruit-lemonade.webp",
  },
  {
    id: "mango-maracuja",
    name: { az: "Mango & marakua smoothie", en: "Mango & passion fruit smoothie", ru: "Смузи манго и маракуйя" },
    category: "smoothie",
    description: {
      az: "Mango-marakua püresi, banan, kokos notu və buz.",
      en: "Mango and passion fruit purée, banana, a touch of coconut and ice.",
      ru: "Пюре манго и маракуйи, банан, кокосовая нота и лёд.",
    },
    price: 8.5,
    priceLabel: "8.5 / 9.5 ₼",
    accent: "#c18339",
    image: "/menu/mango-maracuja.webp",
  },
  {
    id: "iced-matcha",
    name: { az: "Soyuq matcha", en: "Iced matcha", ru: "Матча со льдом" },
    category: "cold-drink",
    description: {
      az: "Matcha tozu, süd və buzla təmiz, təravətli dad.",
      en: "A clean, refreshing blend of matcha, milk and ice.",
      ru: "Чистый и освежающий вкус матча, молока и льда.",
    },
    price: 8,
    priceLabel: "8 / 9 ₼",
    accent: "#69754a",
    image: "/menu/iced-matcha.webp",
  },
  {
    id: "hot-chocolate",
    name: { az: "İsti şokolad", en: "Hot chocolate", ru: "Горячий шоколад" },
    category: "hot-drink",
    description: {
      az: "İsti şokolad və südlə sıx, məxməri içki.",
      en: "A rich, velvety drink made with hot chocolate and milk.",
      ru: "Насыщенный бархатистый напиток из горячего шоколада и молока.",
    },
    price: 6.7,
    priceLabel: "6.7 / 7.5 / 8.5 ₼",
    accent: "#6b3828",
    image: "/menu/hot-chocolate.webp",
  },
  {
    id: "turkey-sandwich",
    name: { az: "Hind toyuğu sandviç", en: "Turkey sandwich", ru: "Сэндвич с индейкой" },
    category: "food",
    description: {
      az: "Çiabatta, hind toyuğu, tərəvəzlər və özəl sous.",
      en: "Ciabatta, turkey, fresh vegetables and our signature sauce.",
      ru: "Чиабатта, индейка, свежие овощи и фирменный соус.",
    },
    price: 7.9,
    priceLabel: "7.9 ₼",
    accent: "#8a6b48",
    image: "/menu/turkey-sandwich.webp",
  },
  {
    id: "san-sebastian",
    name: { az: "San Sebastian", en: "San Sebastian", ru: "Сан-Себастьян" },
    category: "dessert",
    description: {
      az: "Karamelləşmiş üst qatlı, yumşaq və kremli cheesecake.",
      en: "A soft, creamy cheesecake with a caramelised top.",
      ru: "Мягкий сливочный чизкейк с карамелизированной корочкой.",
    },
    price: 9,
    priceLabel: "9 ₼",
    accent: "#ad7a4d",
    image: "/menu/san-sebastian.webp",
  },
  {
    id: "green-smoothie",
    name: { az: "Yaşıl smoothie", en: "Green smoothie", ru: "Зелёный смузи" },
    category: "healthy",
    description: {
      az: "Xurma, matcha, portağal, limon, banan və buz.",
      en: "Dates, matcha, orange, lemon, banana and ice.",
      ru: "Финики, матча, апельсин, лимон, банан и лёд.",
    },
    price: 9,
    priceLabel: "9 ₼",
    accent: "#65704a",
    image: "/menu/green-smoothie.webp",
  },
  {
    id: "gluhwein",
    name: { az: "Glühwein", en: "Glühwein", ru: "Глинтвейн" },
    category: "alcohol",
    description: {
      az: "Qırmızı şərab, portağal və darçınla isti qış içkisi.",
      en: "A warming winter drink with red wine, orange and cinnamon.",
      ru: "Согревающий зимний напиток с красным вином, апельсином и корицей.",
    },
    price: 7,
    priceLabel: "7 ₼",
    accent: "#733732",
    image: "/menu/gluhwein.webp",
  },
];

export const contactLinks = [
  {
    key: "phone",
    label: { az: "Telefon", en: "Phone", ru: "Телефон" },
    handle: { az: "050 708 36 01", en: "+994 50 708 36 01", ru: "+994 50 708 36 01" },
    url: "tel:+994507083601",
  },
  {
    key: "whatsapp",
    label: { az: "WhatsApp", en: "WhatsApp", ru: "WhatsApp" },
    handle: { az: "Ləman · 050 708 36 01", en: "Ləman · +994 50 708 36 01", ru: "Леман · +994 50 708 36 01" },
    url: "https://wa.me/994507083601",
  },
  {
    key: "email",
    label: { az: "E-poçt", en: "Email", ru: "Email" },
    handle: { az: "lemanisazade32@gmail.com", en: "lemanisazade32@gmail.com", ru: "lemanisazade32@gmail.com" },
    url: "mailto:lemanisazade32@gmail.com",
  },
  {
    key: "instagram",
    label: { az: "Instagram", en: "Instagram", ru: "Instagram" },
    handle: { az: "@it.with.laman", en: "@it.with.laman", ru: "@it.with.laman" },
    url: "https://www.instagram.com/it.with.laman/",
  },
];

export const siteCopy = {
  az: {
    metaTitle: "Velvet Brew | Dadın başladığı yer",
    languageLabel: "Dil seçimi",
    nav: { about: "Məkan haqqında", menu: "Menyu", contact: "Əlaqə", reserve: "Masa rezerv et", cart: "Səbət" },
    hero: {
      homeLabel: "Velvet Brew ana səhifə",
      navigationLabel: "Əsas naviqasiya",
      mobileNavigationLabel: "Mobil naviqasiya",
      mobileMenuLabel: "Menyunu aç",
      eyebrow: "Premium qəhvə məkanı",
      city: "Bakı",
      titleTop: "Dadın",
      titleAccent: "başladığı",
      titleEnd: "yer",
      description: "Seçilmiş dənələr, zəngin menyu və hər fincanda özünə ayırdığın kiçik bir an.",
      menuCta: "Menyuya bax",
      stats: [
        { title: "Seçilmiş dənələr", detail: "100% keyfiyyətli Arabica" },
        { title: "Rahat məkan", detail: "Söhbət və iş üçün düşünülüb" },
        { title: "Hər gün açıq", detail: "08:00 — 23:00" },
      ],
    },
    about: {
      kicker: "01 · Məkan haqqında",
      title: "Şəhərin ritmindən uzaqlaşmadan",
      titleAccent: " öz anını tap.",
      copy: "Velvet Brew yaxşı qəhvənin, sakit musiqinin və rahat söhbətin bir araya gəldiyi modern şəhər məkanıdır. Dostlarla görüş, dərs, iş və ya sadəcə bir fincanlıq fasilə üçün hər detal rahatlıq üzərində qurulur.",
      factsLabel: "Velvet Brew göstəriciləri",
      facts: [
        { value: "100%", label: "seçilmiş Arabica" },
        { value: "Wi-Fi", label: "iş və dərs üçün" },
        { value: "7 gün", label: "sizin üçün açıq" },
      ],
    },
    menu: {
      kicker: "02 · Menyu",
      titleLine1: "Seçilmiş dadlar,",
      titleLine2: "bir zəngin menyu.",
      intro: "",
      categoryLabel: "Menyu kateqoriyaları",
      imagePending: "Şəkil əlavə ediləcək",
      imagePendingLabel: "məhsulunun şəkli sonra əlavə ediləcək",
      addToCart: "Səbətə əlavə et",
    },
    reservation: {
      kicker: "03 · Sənin masan",
      titleLine1: "Yaxşı söhbət üçün",
      titleLine2: "yerini əvvəlcədən ayır.",
      copy: "Rezervasiya üçün bizimlə birbaşa WhatsApp vasitəsilə əlaqə saxla.",
      cta: "WhatsApp-da yaz",
    },
    contact: {
      kicker: "04 · Əlaqə",
      titleLine1: "Bizi tap,",
      titleLine2: "bir fincan yaxınlaş.",
      copy: "Suallar, rezervasiya və sifariş üçün bizimlə sənə rahat olan kanaldan əlaqə saxla.",
    },
    footer: {
      tagline: "",
      backTop: "Yuxarı qalx ↑",
      locationTitle: "Əlaqə şəxsi",
      location: "Ləman",
      hoursTitle: "Telefon",
      hours: "050 708 36 01",
      contactTitle: "E-poçt · Instagram",
      contact: "lemanisazade32@gmail.com · @it.with.laman",
      experience: "Ləman · Velvet Brew",
    },
    cart: {
      openLabel: "Səbəti aç",
      closeLabel: "Səbəti bağla",
      order: "Sifariş",
      title: "Sənin səbətin",
      emptyTitle: "Səbətin hələ boşdur.",
      emptyCopy: "Menyudan sevdiyin məhsulları əlavə et.",
      backToMenu: "Menyuya qayıt",
      decrease: "sayını azalt",
      increase: "sayını artır",
      total: "Ümumi məbləğ",
      whatsappPending: "Sifarişi WhatsApp-da göndər",
      whatsappNote: "Məhsullar və ümumi məbləğ mesajda avtomatik hazırlanır.",
      whatsappGreeting: "Salam Ləman, Velvet Brew-dən sifariş vermək istəyirəm:",
      itemCount: "məhsul",
    },
  },
  en: {
    metaTitle: "Velvet Brew | Where flavour begins",
    languageLabel: "Choose language",
    nav: { about: "About the space", menu: "Menu", contact: "Contact", reserve: "Book a table", cart: "Cart" },
    hero: {
      homeLabel: "Velvet Brew home page",
      navigationLabel: "Main navigation",
      mobileNavigationLabel: "Mobile navigation",
      mobileMenuLabel: "Open menu",
      eyebrow: "Premium coffee house",
      city: "Baku",
      titleTop: "Where",
      titleAccent: "flavour",
      titleEnd: "begins",
      description: "Selected beans, a rich menu and a small moment reserved for yourself in every cup.",
      menuCta: "View menu",
      stats: [
        { title: "Selected beans", detail: "100% quality Arabica" },
        { title: "Comfortable space", detail: "Designed for conversation and work" },
        { title: "Open every day", detail: "08:00 — 23:00" },
      ],
    },
    about: {
      kicker: "01 · About the space",
      title: "Find your own moment",
      titleAccent: " without leaving the city behind.",
      copy: "Velvet Brew is a modern city space where good coffee, calm music and easy conversation come together. Every detail is designed for comfort—whether you are meeting friends, studying, working or simply taking a coffee break.",
      factsLabel: "Velvet Brew highlights",
      facts: [
        { value: "100%", label: "selected Arabica" },
        { value: "Wi-Fi", label: "for work and study" },
        { value: "7 days", label: "open for you" },
      ],
    },
    menu: {
      kicker: "02 · Menu",
      titleLine1: "Selected flavours,",
      titleLine2: "one rich menu.",
      intro: "",
      categoryLabel: "Menu categories",
      imagePending: "Image coming soon",
      imagePendingLabel: "image will be added later",
      addToCart: "Add to cart",
    },
    reservation: {
      kicker: "03 · Your table",
      titleLine1: "Reserve your place",
      titleLine2: "for a good conversation.",
      copy: "Contact us directly on WhatsApp to reserve your table.",
      cta: "Message on WhatsApp",
    },
    contact: {
      kicker: "04 · Contact",
      titleLine1: "Find us,",
      titleLine2: "come one cup closer.",
      copy: "Contact us through your preferred channel for questions, reservations and orders.",
    },
    footer: {
      tagline: "",
      backTop: "Back to top ↑",
      locationTitle: "Contact person",
      location: "Ləman",
      hoursTitle: "Phone",
      hours: "+994 50 708 36 01",
      contactTitle: "Email · Instagram",
      contact: "lemanisazade32@gmail.com · @it.with.laman",
      experience: "Ləman · Velvet Brew",
    },
    cart: {
      openLabel: "Open cart",
      closeLabel: "Close cart",
      order: "Order",
      title: "Your cart",
      emptyTitle: "Your cart is empty.",
      emptyCopy: "Add your favourites from the menu.",
      backToMenu: "Return to menu",
      decrease: "decrease quantity",
      increase: "increase quantity",
      total: "Total",
      whatsappPending: "Send order on WhatsApp",
      whatsappNote: "Your products and total are added to the message automatically.",
      whatsappGreeting: "Hello Ləman, I would like to order from Velvet Brew:",
      itemCount: "items",
    },
  },
  ru: {
    metaTitle: "Velvet Brew | Здесь начинается вкус",
    languageLabel: "Выбор языка",
    nav: { about: "О пространстве", menu: "Меню", contact: "Контакты", reserve: "Забронировать стол", cart: "Корзина" },
    hero: {
      homeLabel: "Главная страница Velvet Brew",
      navigationLabel: "Основная навигация",
      mobileNavigationLabel: "Мобильная навигация",
      mobileMenuLabel: "Открыть меню",
      eyebrow: "Премиальная кофейня",
      city: "Баку",
      titleTop: "Здесь",
      titleAccent: "начинается",
      titleEnd: "вкус",
      description: "Отборные зёрна, богатое меню и маленький момент для себя в каждой чашке.",
      menuCta: "Посмотреть меню",
      stats: [
        { title: "Отборные зёрна", detail: "100% качественная арабика" },
        { title: "Удобное пространство", detail: "Для бесед и работы" },
        { title: "Открыты каждый день", detail: "08:00 — 23:00" },
      ],
    },
    about: {
      kicker: "01 · О пространстве",
      title: "Найдите свой момент,",
      titleAccent: " не покидая ритм города.",
      copy: "Velvet Brew — современное городское пространство, где встречаются хороший кофе, спокойная музыка и приятное общение. Каждая деталь создана для комфорта: встречи с друзьями, учёбы, работы или короткой паузы за чашкой кофе.",
      factsLabel: "Преимущества Velvet Brew",
      facts: [
        { value: "100%", label: "отборная арабика" },
        { value: "Wi-Fi", label: "для работы и учёбы" },
        { value: "7 дней", label: "открыты для вас" },
      ],
    },
    menu: {
      kicker: "02 · Меню",
      titleLine1: "Избранные вкусы,",
      titleLine2: "одно богатое меню.",
      intro: "",
      categoryLabel: "Категории меню",
      imagePending: "Изображение появится позже",
      imagePendingLabel: "изображение будет добавлено позже",
      addToCart: "В корзину",
    },
    reservation: {
      kicker: "03 · Ваш стол",
      titleLine1: "Забронируйте место",
      titleLine2: "для хорошей беседы.",
      copy: "Чтобы забронировать стол, напишите нам напрямую в WhatsApp.",
      cta: "Написать в WhatsApp",
    },
    contact: {
      kicker: "04 · Контакты",
      titleLine1: "Найдите нас,",
      titleLine2: "станьте ближе на одну чашку.",
      copy: "Свяжитесь с нами удобным способом по вопросам, бронированию и заказам.",
    },
    footer: {
      tagline: "",
      backTop: "Наверх ↑",
      locationTitle: "Контактное лицо",
      location: "Леман",
      hoursTitle: "Телефон",
      hours: "+994 50 708 36 01",
      contactTitle: "Email · Instagram",
      contact: "lemanisazade32@gmail.com · @it.with.laman",
      experience: "Леман · Velvet Brew",
    },
    cart: {
      openLabel: "Открыть корзину",
      closeLabel: "Закрыть корзину",
      order: "Заказ",
      title: "Ваша корзина",
      emptyTitle: "Ваша корзина пуста.",
      emptyCopy: "Добавьте любимые позиции из меню.",
      backToMenu: "Вернуться в меню",
      decrease: "уменьшить количество",
      increase: "увеличить количество",
      total: "Итого",
      whatsappPending: "Отправить заказ в WhatsApp",
      whatsappNote: "Товары и общая сумма автоматически добавляются в сообщение.",
      whatsappGreeting: "Здравствуйте, Леман! Я хочу сделать заказ в Velvet Brew:",
      itemCount: "товаров",
    },
  },
} as const;
