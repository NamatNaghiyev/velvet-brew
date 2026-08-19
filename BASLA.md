# Velvet Brew — tam layihə

Bu paketdə əsas sayt və admin panel birlikdədir. Admin panel ayrıca layihə deyil; eyni tətbiqin `/admin` marşrutudur.

## Tərkib

- Əsas sayt: ana səhifə, AZ/EN/RU dil seçimi, 15 məhsullu menyu, kateqoriya filtri, səbət, WhatsApp sifarişi, əlaqə və rezervasiya bölmələri
- Admin panel: məhsul əlavə etmə, şəkil yükləmə, redaktə, silmə, axtarış, aktiv/qaralama və stok statusu
- Server API-ləri, məhsul bazası və şəkil yaddaşı inteqrasiyası
- 15 fərqli məhsul şəkli
- Yazısız hero videosunun MP4, WebM və poster versiyaları
- İlk giriş yüklənmə ekranı və mobil uyğunlaşma
- Layihə planı PDF-i

## Windows-da açmaq

1. Node.js 22.13 və ya daha yeni versiyanı quraşdır.
2. Bu qovluğu VS Code-da aç.
3. PowerShell terminalında aşağıdakı əmrləri icra et:

```powershell
npm install
npm run dev
```

4. Terminalda göstərilən ünvanı brauzerdə aç. Adətən `http://localhost:5173` olur.
5. Admin panel üçün həmin ünvanın sonuna `/admin` əlavə et.

Lokal development rejimində admin test istifadəçisi avtomatik işləyir. Canlı ChatGPT Sites versiyasında admin girişi ChatGPT hesabı ilə qorunur və ilk təsdiqlənmiş hesab sahib olur.

## Əsas fayllar

- `app/page.tsx` — əsas səhifənin server hissəsi
- `app/velvet-brew-client.tsx` — əsas saytın interaktiv hissəsi
- `app/globals.css` — əsas saytın dizaynı və responsive qaydaları
- `app/admin/` — admin panelin bütün faylları
- `app/api/` — məhsul və şəkil API-ləri
- `data/site-content.ts` — mətnlər, dillər, əlaqə məlumatları və başlanğıc 15 məhsul
- `db/` və `drizzle/` — məhsul bazası və migration faylları
- `public/menu/` — 15 məhsul şəkli
- `public/media/` — fon videosu, WebM və poster
- `docs/` — layihə planı

## Vacib qeyd

`node_modules`, build keşləri və gizli lokal runtime faylları ZIP-ə daxil edilməyib. Bunlar mənbə kodu deyil və `npm install` zamanı avtomatik yaradılır.
