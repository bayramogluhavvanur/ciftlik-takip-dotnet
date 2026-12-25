# Çiftlik Takip Sistemi (.NET + Angular)

Tarla, ekim, hasat, hayvancılık ve araç yönetimini tek çatı altında toplayan **çok kullanıcılı (multi-tenant)** web uygulaması. Her kullanıcı kendi hesabını oluşturur ve yalnızca kendi verilerini görüntüler, ekler, düzenler ve siler.

---

## Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Backend (`api/`)** | ASP.NET Core Web API (.NET 11), Entity Framework Core, ASP.NET Core Identity, JWT Bearer, Rate Limiting, `MailKit`, `BackgroundService` |
| **Veritabanı, Cache & Yedek** | PostgreSQL 17, Redis 7 (`StackExchangeRedis`), günlük otomatik `pg_dump` yedekleme (`db-backup`) |
| **Log & Hata İzleme** | Serilog (`Elastic.Serilog.Sinks`), `Sentry.AspNetCore`, `@sentry/angular` |
| **Frontend (`web/`)** | Angular 21, **Sakai-NG**, **PrimeNG 21**, **Chart.js (`p-chart`)**, Tailwind CSS, PWA (`@angular/service-worker`) |
| **Çoklu Dil** | Signal tabanlı `DilService` + `CevirPipe` (Türkçe / İngilizce) + `Intl.DateTimeFormat` |
| **Kalite, Test & DevOps** | Docker & Docker Compose, Nginx, SonarQube, Selenium (`pytest`), xUnit (`tests-api/`), Jenkins (`Jenkinsfile`) |

---

## Özellikler

- **Çok Kullanıcılı Giriş ve Veri İzolasyonu:** Kullanıcı adı, e-posta, telefon numarası ve şifre ile kayıt (`/kayit`) ve JWT tabanlı giriş (`/giris`). `AppDbContext` üzerindeki `SahipId` gölge alanı (shadow property) ve `HasQueryFilter` sayesinde kullanıcılar birbirinin kayıtlarına erişemez. Auth uç noktalarında (`kayit`, `giris`, `sifremi-unuttum`) **Rate Limiting** (`429 Too Many Requests`) aktiftir.
- **Profil & Şifre Yönetimi:**
  - `/profil` sayfasında **profil fotoğrafı yükleme, önizleme ve kaldırma** (Docker volume üzerinde saklanır, maks. 2 MB; JPG/PNG/WEBP; fotoğraf yoksa baş harf avatarı).
  - 2 sütunlu tasarım, iletişim bilgilerini güncelleme ve oturum açıkken **Şifre Değiştir** (şifre gücü göstergesi + *"Yeni Şifre (Tekrar)"* doğrulaması).
  - `/sifremi-unuttum` ve `/sifre-sifirla` üzerinden token tabanlı şifre sıfırlama akışı.
- **Özet Paneli (Dashboard) & Grafikler:** Canlı tarla/dönüm, ekim, sürüdeki hayvan ve araç sayıları; 30 gün içinde dolacak araç belgeleri ve planlanan aşılar tablosu; son 6 aylık **Yem, İlaç ve Bakım gider grafiği** (`bar`) ve ürün türüne göre **Hasat Özeti** (`doughnut`).
- **11 Yönetim Modülü:**
  - **Tarla Yönetimi:** Tarlalar, Ekimler (yıl filtreli), Tarla İşlemleri, Hasatlar (toplam balya özeti)
  - **Hayvan Yönetimi:** Hayvanlar, Aşılar, Yem Kayıtları, İlaçlar
  - **Araç Yönetimi:** Araçlar, Bakımlar, Belgeler ("kaç gün kaldı" durum rozetli)
- **CSV / Excel Dışa Aktarma:** `web/src/app/csv.ts` yardımcısıyla UTF-8 BOM (`\uFEFF`) ve `;` ayraçlı, Türkçe karakter uyumlu rapor indirme.
- **Uygulama İçi Bildirim Zili & Aylık Takvim (`/takvim`):**
  - Üst barda önümüzdeki 30 günlük yaklaşan belge, aşı ve bakımları sayı rozeti ve açılır listede (`p-popover`) gösterir.
  - `/takvim` sayfası **Belge, Aşı, Bakım, Hasat ve Tarla İşlemleri** kayıtlarını gün gün renkli etiketlerle listeler; gün seçilince detaylar altta açılır.
- **Otomatik Hatırlatma Servisi:** `HatirlatmaServisi` (`BackgroundService`), günde bir kez `.IgnoreQueryFilters()` ile yaklaşan belge, aşı ve bakımları tarar; `BildirimKaydi` tablosuyla mükerrer gönderimi önler ve `MailServisi` (`MailKit`) üzerinden e-posta bildirimi gönderir (SMTP ayarları boşsa konsola simülasyon logu yazar).
- **Redis Önbellekleme:** `CrudController<T>` içinde kullanıcıya özel (`liste:{TabloAdi}:{SahipId}`) 5 dakikalık önbellek yönetimi; ekleme, güncelleme ve silme işlemlerinde otomatik temizleme.
- **Türkçe / İngilizce & PWA:** Üst bardan anlık TR/EN dil geçişi (backend bildirimlerde ham veri `Konu` + `Tur` döndürür, metinler sayfa yenilemeden çevrilir) ve cihaza yüklenebilir Progressive Web App desteği.
- **Otomatik Veritabanı Yedekleme:** `db-backup` servisi her 24 saatte bir sıkıştırılmış `pg_dump` yedeğini `./backups/` klasörüne yazar ve 14 günden eski yedekleri otomatik temizler.

---

## Proje Yapısı

```text
ciftlik-takip-dotnet/
├── api/                         # ASP.NET Core Web API (.NET 11) + Dockerfile
├── web/                         # Angular 21 + Sakai-NG + PrimeNG + Nginx + Dockerfile
│   └── src/
│       ├── app/csv.ts           # UTF-8 BOM Excel/CSV dışa aktarma yardımcısı
│       └── environments/        # Merkezi API adres yapılandırması
├── tests/                       # Selenium UI otomasyon testleri (pytest)
├── tests-api/                   # xUnit API veri izolasyonu testleri
├── backups/                     # Günlük pg_dump yedekleri (.gitignore)
├── uploads/                     # Kullanıcı profil fotoğrafları (.gitignore)
├── .env.example                 # Ortam değişkenleri şablonu
├── docker-compose.yml           # postgres, redis, db-backup, api ve web servisleri
└── Jenkinsfile                  # 4 aşamalı Docker tabanlı CI/CD pipeline tanımı
```

---

## Kurulum ve Çalıştırma (Docker)

Gereksinimler: **Docker** ve **Docker Compose**.

```powershell
git clone https://github.com/bayramogluhavvanur/ciftlik-takip-dotnet.git
cd ciftlik-takip-dotnet
Copy-Item .env.example .env
```

`.env` dosyasındaki `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `JWT_KEY` (en az 32 karakter) ve isteğe bağlı `MAIL_*` değerlerini doldurduktan sonra servisleri başlatın:

```powershell
docker compose up -d --build
```

Servisler ayağa kalktığında:
- **Web Arayüzü:** `http://localhost:4200`
- **API:** `http://localhost:5080`
- **PostgreSQL:** `localhost:5432` (veriler `pg_data` volume'unda saklanır)
- **Redis:** `localhost:6379`

Uygulama açılışında EF Core migration'ları (`await db.Database.MigrateAsync()`) otomatik uygulanır.

### Veritabanı Değişikliği (Migration)
Yalnızca `api/Models/Modeller.cs` veya `api/Data/AppDbContext.cs` içinde tablo/sütun değişikliği yaptığınızda:

```powershell
cd api
dotnet ef migrations add <MigrationAdi>
cd ..
docker compose up -d --build
```

---

## Yapılandırma ve Güvenlik Notları

Hassas değerleri kaynak kod yerine `.env` dosyası veya `dotnet user-secrets` üzerinden tanımlayın (`.env`, `backups/` ve `uploads/` `.gitignore` içindedir):

- `ConnectionStrings__Varsayilan` (PostgreSQL bağlantı cümlesi)
- `ConnectionStrings__Redis` (Redis bağlantı adresi)
- `Jwt__Key` (en az 32 karakterlik gizli anahtar)
- `Mail__SmtpHost`, `Mail__SmtpPort`, `Mail__Gonderen`, `Mail__Sifre`
- `ElasticUrl` ve `Sentry__Dsn`

Canlı ortama geçerken `web/src/environments/environment.ts` adresini güncelleyin, `postgres` (`5432`) ve `redis` (`6379`) dış portlarını kapatın ve ters proxy (Caddy / Nginx + Certbot) ile HTTPS etkinleştirin.

---

## Test ve Kod Kalitesi

### xUnit API İzolasyon Testleri
PostgreSQL konteyneri çalışırken proje kök dizininde:

```powershell
dotnet test tests-api
```

Kullanıcı A'nın oluşturduğu tarla kaydına Kullanıcı B'nin `GET`, `PUT` ve `DELETE` isteklerinde `404 Not Found` aldığını doğrular.

### Selenium UI Testleri
Docker servisleri çalışırken (`http://localhost:4200` ve `http://localhost:5080`):

```powershell
pip install selenium pytest
pytest tests/test_ciftlik_ui.py -v
```

Test senaryosu; girişsiz yönlendirme, yeni kullanıcı kaydı, tarla ekleme, tekrar giriş ve ikinci kullanıcıya karşı veri izolasyonunu doğrular.

### Yedek Geri Yükleme Doğrulaması
`./backups/` altındaki bir `.sql.gz` yedeğini canlı veritabanına dokunmadan geçici bir veritabanında test etmek için:

```powershell
docker compose exec postgres psql -U ciftlik -d postgres -c "CREATE DATABASE ciftlik_restore_test;"
docker compose exec -T db-backup sh -c "gunzip -c /backups/<DOSYA_ADI>.sql.gz" | docker compose exec -T postgres psql -U ciftlik -d ciftlik_restore_test
docker compose exec postgres psql -U ciftlik -d ciftlik_restore_test -c "\dt"
docker compose exec postgres psql -U ciftlik -d postgres -c "DROP DATABASE ciftlik_restore_test;"
```

### SonarQube Statik Kod Analizi
`api/` klasöründe `dotnet-sonarscanner` ile çalıştırılabilir (`obj/` ve `bin/` hariç tutularak):

```powershell
cd api
dotnet sonarscanner begin /k:"ciftlik-takip" /d:sonar.host.url="http://localhost:9000" /d:sonar.token="<TOKEN>" /d:sonar.exclusions="**/obj/**,**/bin/**"
dotnet build --no-incremental
dotnet sonarscanner end /d:sonar.token="<TOKEN>"
```

### Jenkins CI/CD Pipeline
Kök dizindeki `Jenkinsfile` dosyası dört adımdan oluşur *(Jenkins Credentials altında `ciftlik-pg-sifre` secret text tanımlı olmalıdır)*:
1. **Kod Çekme (Checkout)**
2. **Backend ve Frontend Derleme (`docker compose build`)**
3. **API Testleri (xUnit)** (`--volumes-from jenkins` ile `mcr.microsoft.com/dotnet/sdk:11.0` içinde `dotnet test tests-api`)
4. **Yayınlama (`docker compose up -d` ve `docker compose ps`)**

---

## Geliştirme Planı (İleriki Adımlar)

- `HatirlatmaServisi` için SMS / Telegram bildirim kanalı entegrasyonu
- Günlük yedeklerin sunucu dışına (bulut depolama) otomatik kopyalanması
- Canlı sunucuda (VPS) alan adı, HTTPS (SSL) ve gerçek SMTP yapılandırması
- GitHub vitrini için uygulama ekran görüntüleri (`Dashboard`, `Takvim`, `Profil`)
