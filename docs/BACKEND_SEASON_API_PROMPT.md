# Spring Boot Backend Prompt: Sayt Fasllari (Season Effects) Global API

Quyidagi promptni Spring Boot backend (`urspi-new-api`) loyihasida AI agentga (Cursor / Antigravity / Claude) bering yoki backend dasturchiga texnik topshiriq sifatida yuboring.

---

```markdown
# Vazifa: Sayt fasllari effekti (Site Season Settings) uchun global API yaratish

Hozirda frontend (`new.urspi.uz`) admin panelidagi **"Sozlamalar → Tizim Fasllari"** (`bahor`, `yoz`, `kuz`, `qish`) faqat brauzerning `localStorage` xotirasida saqlanmoqda. Natijada admin biror faslni (masalan `qish` — qor yog‘ishi effektini) yoqqanda u faqat adminning o‘z brauzerida ko‘rinadi.

Maqsad: aktiv fasl qiymatini backend bazasida saqlash va barcha foydalanuvchilar saytga kirganda shu fasl effektini ko‘rishini ta’minlash.

## 1. Loyiha qoidalariga moslik
Loyihadagi mavjud arxitektura, paket strukturasi, `ApiResponse` / `{ "message": "...", "data": ... }` javob formati, global exception handler, JWT Security konfiguratsiyasi, RBAC permission tizimi, audit log va OpenAPI/Swagger annotatsiyalariga to‘liq mos ravishda yozing.

## 2. Ma’lumotlar bazasi (Entity / Table)
Yangi `site_settings` (yoki loyihadagi nomlash standartiga mos) jadvalini yarating — kelajakda boshqa global sayt sozlamalari uchun ham kengaytiriladigan `key-value` formatda:

- `id` — `BIGSERIAL` / `Long` (PK)
- `setting_key` — `VARCHAR(100) NOT NULL UNIQUE` (masalan: `"app_season"`)
- `setting_value` — `VARCHAR(255) NULL` (qiymatlar: `"bahor"`, `"yoz"`, `"kuz"`, `"qish"` yoki `null` — o‘chirilgan)
- `updated_at` — `TIMESTAMP`
- `updated_by` — `VARCHAR(100)` (ixtiyoriy, qaysi admin o‘zgartirgani)

Agar loyihada Flyway / Liquibase migration ishlatilsa, tegishli migration faylini qo‘shing va default yozuv sifatida `setting_key = 'app_season'`, `setting_value = NULL` (yoki kod ichida mavjud bo‘lmasa avtomatik yaratiladigan qilib) tayyorlang.

## 3. Ruxsat etilgan qiymatlar va Validatsiya
`season` maydoni uchun faqat quyidagi qiymatlar qabul qilinadi (case-insensitive normalize qilib kichik harfga o‘tkazing):
- `"bahor"`
- `"yoz"`
- `"kuz"`
- `"qish"`
- `null` yoki bo‘sh satr `""` → fasl effektini **o‘chirish** (`null` sifatida saqlanadi)

Boshqa noto‘g‘ri qiymat yuborilsa `400 Bad Request` va tushunarli xato xabari qaytaring.

## 4. API Endpointlar

### 4.1 Public (Landing) — Aktiv faslni olish (TOKEN KERAK EMAS)
Barcha tashrif buyuruvchilar (login qilmagan foydalanuvchilar ham) o‘qiy olishi shart. `SecurityConfig` da `/api/landing/**` allaqachon `permitAll()` bo‘lsa, shu prefiks ostida joylashtiring.

```http
GET /api/landing/season
```

**Response (`200 OK`):**
```json
{
  "message": "Success",
  "data": {
    "season": "qish",
    "updatedAt": "2026-11-27T16:50:00"
  }
}
```
Agar hech qanday fasl yoqilmagan bo‘lsa:
```json
{
  "message": "Success",
  "data": {
    "season": null,
    "updatedAt": null
  }
}
```

### 4.2 Admin — Aktiv faslni o‘qish (JWT token bilan)
```http
GET /api/settings/season
```
**Ruxsat:** `ROLE_ADMIN` / `ADMIN` yoki `SETTINGS_READ` / `SETTINGS_VIEW` / `SETTINGS_UPDATE`.

**Response (`200 OK`):** `4.1` bilan bir xil format.

### 4.3 Admin — Aktiv faslni o‘zgartirish / o‘chirish (JWT token bilan)
```http
PUT /api/settings/season
Content-Type: application/json
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "season": "qish"
}
```
O‘chirish uchun:
```json
{
  "season": null
}
```

**Ruxsat:** `ROLE_ADMIN` / `ADMIN` yoki `SETTINGS_UPDATE`.
(Agar loyihada permission seed / data initializer bo‘lsa, `SETTINGS_READ` va `SETTINGS_UPDATE` permissionlarini qo‘shib, `ADMIN` roliga biriktiring.)

**Response (`200 OK`):**
```json
{
  "message": "Fasl sozlamasi yangilandi",
  "data": {
    "season": "qish",
    "updatedAt": "2026-11-27T16:52:00"
  }
}
```

## 5. Qo‘shimcha talablar
1. **Audit log:** Agar loyihada admin o‘zgarishlarini `audit_logs` ga yozish mexanizmi (aspect/service) bo‘lsa, `PUT /api/settings/season` amalini ham audit logga yozing.
2. **Cache / Tezlik:** `GET /api/landing/season` har bir foydalanuvchi sahifani ochganda chaqiriladi — imkon bo‘lsa yengil in-memory cache (`@Cacheable` / `AtomicReference` yoki oddiy DB query) ishlating va `PUT` qilinganda cache ni darhol yangilang/evict qiling.
3. **Swagger / OpenAPI:** Endpointlarni `@Tag`, `@Operation` annotatsiyalari bilan `/swagger-ui.html` va `/v3/api-docs` da ko‘rinadigan qiling.
4. **Tekshiruv:** Loyihani build/test qilib (`./mvnw test` yoki `./mvnw compile`) va quyidagi curl so‘rovlari ishlashini tasdiqlang:
   - `GET /api/landing/season` (tokensiz `200 OK`)
   - `PUT /api/settings/season` (tokensiz `401`, admin token bilan `200 OK`)
   - Noto‘g‘ri qiymat (`{"season": "invalid"}`) bilan `400 Bad Request`
```
