# Çiftlik Takip Sistemi (.NET + Angular)

Tarla, ekim, hasat, hayvancılık ve araç yönetimini tek çatı altında toplayan **çok kullanıcılı (multi-tenant)** web uygulaması. Her kullanıcı kendi hesabını oluşturur ve yalnızca kendi verilerini görüntüler, ekler, düzenler ve siler.

---

## Teknoloji Yığını

| Katman | Teknolojiler |
| :--- | :--- |
| **Backend (`api/`)** | ASP.NET Core Web API (.NET 11), Entity Framework Core, ASP.NET Core Identity, JWT Bearer, `MailKit`, `BackgroundService` |
| **Veritabanı & Cache** | PostgreSQL 17, Redis 7 (`StackExchangeRedis`) |
| **Log & Hata İzleme** | Serilog (`Elastic.Serilog.Sinks`), `Sentry.AspNetCore`, `@sentry/angular` |
| **Frontend (`web/`)** | Angular 21, **Sakai-NG**, **PrimeNG**, Tailwind CSS, PWA (`@angular/service-worker`) |
| **Çoklu Dil** | Signal tabanlı `DilService` + `CevirPipe` (Türkçe / İngilizce) |
| **Kalite, Test & DevOps** | Docker & Docker Compose, Nginx, SonarQube, Selenium (`pytest`), Jenkins (`Jenkinsfile`) |

---

## Özellikler

- **Çok Kullanıcılı Giriş ve Veri İzolasyonu:** Kullanıcı adı, e-posta, telefon numarası ve şifre ile kayıt (`/kayit`) ve JWT tabanlı giriş (`/giris`). `AppDbContext` üzerindeki `SahipId` gölge alanı (shadow property) ve `HasQueryFilter` sayesinde kullanıcılar birbirinin kayıtlarına erişemez.
- **Özet Paneli (Dashboard):** Canlı tarla/dönüm, ekim, sürüdeki hayvan ve araç sayıları; 30 gün içinde dolacak araç belgeleri ve planlanan aşılar listesi.
- **11 Yönetim Modülü:**
  - **Tarla Yönetimi:** Tarlalar, Ekimler (yıl filtreli), Tarla İşlemleri, Hasatlar (toplam balya özeti)
  - **Hayvan Yönetimi:** Hayvanlar, Aşılar, Yem Kayıtları, İlaçlar
  - **Araç Yönetimi:** Araçlar, Bakımlar, Belgeler ("kaç gün kaldı" durum rozetli)
- **Otomatik Hatırlatma Servisi:** `HatirlatmaServisi` (`BackgroundService`), günde bir kez `.IgnoreQueryFilters()` ile yaklaşan belge, aşı ve bakımları tarar; `BildirimKaydi` tablosuyla mükerrer gönderimi önler ve `MailServisi` (`MailKit`) üzerinden e-posta bildirimi gönderir (SMTP ayarları boşsa konsola simülasyon logu yazar).
- **Redis Önbellekleme:** `CrudController<T>` içinde kullanıcıya özel (`liste:{TabloAdi}:{SahipId}`) 5 dakikalık önbellek yönetimi; ekleme, güncelleme ve silme işlemlerinde otomatik temizleme.
- **Türkçe / İngilizce & PWA:** Üst bardan anlık TR/EN dil geçişi ve cihaza yüklenebilir Progressive Web App desteği.

---

## Proje Yapısı

```text
ciftlik-takip-dotnet/
├── api/                 # ASP.NET Core Web API (.NET 11) + Dockerfile
├── web/                 # Angular 21 + Sakai-NG + PrimeNG + Nginx + Dockerfile
├── tests/               # Selenium UI otomasyon testleri (pytest)
├── docker-compose.yml   # postgres, redis, api ve web servisleri
└── Jenkinsfile          # Docker tabanlı CI/CD pipeline tanımı
```

---

## Kurulum ve Çalıştırma (Docker)

Gereksinimler: **Docker** ve **Docker Compose**.

```powershell
git clone https://github.com/bayramogluhavvanur/ciftlik-takip-dotnet.git
cd ciftlik-takip-dotnet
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

## Yapılandırma Notları

Canlı ortamda aşağıdaki hassas değerleri kaynak kod yerine ortam değişkenleri veya `dotnet user-secrets` üzerinden tanımlayın:

- `ConnectionStrings__Varsayilan` (PostgreSQL bağlantı cümlesi)
- `Jwt__Key` (en az 32 karakterlik gizli anahtar)
- `Mail__SmtpHost`, `Mail__SmtpPort`, `Mail__Gonderen`, `Mail__Sifre`
- `ElasticUrl` ve `Sentry__Dsn`

---

## Test ve Kod Kalitesi

### Selenium UI Testleri
Docker servisleri çalışırken (`http://localhost:4200` ve `http://localhost:5080`):

```powershell
pip install selenium pytest
pytest tests/test_ciftlik_ui.py -v
```

Test senaryosu; girişsiz yönlendirme, yeni kullanıcı kaydı, tarla ekleme, tekrar giriş ve ikinci kullanıcıya karşı veri izolasyonunu doğrular.

### SonarQube Statik Kod Analizi
`api/` klasöründe `dotnet-sonarscanner` ile çalıştırılabilir (`obj/` ve `bin/` hariç tutularak):

```powershell
cd api
dotnet sonarscanner begin /k:"ciftlik-takip" /d:sonar.host.url="http://localhost:9000" /d:sonar.token="<TOKEN>" /d:sonar.exclusions="**/obj/**,**/bin/**"
dotnet build --no-incremental
dotnet sonarscanner end /d:sonar.token="<TOKEN>"
```

### Jenkins CI/CD Pipeline
Kök dizindeki `Jenkinsfile` dosyası üç adımdan oluşur:
1. **Kod Çekme (Checkout)**
2. **Backend ve Frontend Derleme (`docker compose build`)**
3. **Yayınlama (`docker compose up -d` ve `docker compose ps`)**
