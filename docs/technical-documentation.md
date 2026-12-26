<div dir="rtl">
# مستند فنی پروژه ServerDesk
**نسخه سند:** 1.0
**وضعیت:** مستقرشده و عملیاتی در محیط آزمایشگاهی
**تاریخ تهیه:** دسامبر ۲۰۲۶

---

# ۱. معرفی پروژه

ServerDesk یک برنامه تحت وب برای مدیریت اطلاعات سرورها است.

این پروژه با هدف یادگیری و تمرین عملی فناوری‌های زیر توسعه یافته است:

- Linux و مدیریت سرورها
- Git و GitHub
- Next.js و TypeScript
- PostgreSQL
- Docker و Docker Compose
- Nginx و Reverse Proxy
- Backup و Restore دیتابیس
- Deployment و عیب‌یابی سرویس‌ها

برنامه امکان ثبت، مشاهده، ویرایش و حذف اطلاعات سرورها را فراهم می‌کند.

# ۲. معماری زیرساخت

زیرساخت ServerDesk شامل سه ماشین مجازی Ubuntu است.

| ماشین | Hostname | کاربر | IP داخلی | وظیفه |
|---|---|---|---|---|
| Development | dev | gholy | 192.168.142.136 | توسعه و Build |
| Production | prod | reza | 192.168.142.138 | اجرای برنامه |
| Database | db | rezaa | 192.168.142.140 | مدیریت PostgreSQL |

شبکه داخلی آزمایشگاه:

`192.168.142.0/24`

معماری کلی:

Developer → DEV → PROD → DB

ماشین Development برای توسعه کد و ساخت نسخه برنامه استفاده می‌شود.

ماشین Production برنامه نهایی را داخل Docker اجرا می‌کند.

ماشین Database مسئول نگهداری اطلاعات PostgreSQL است.

# ۳. فناوری‌های استفاده‌شده

## سیستم‌عامل

Ubuntu 26.04.1 LTS

## نرم‌افزارهای اصلی

| نرم‌افزار | نسخه یا وضعیت |
|---|---|
| Node.js در محیط توسعه | 26.13.1 |
| npm | 12.2.3 |
| Next.js | 16.4.6 |
| React | 19.3.0 |
| TypeScript | 5.x |
| PostgreSQL | 17.12 |
| Docker Engine در DEV | 29.10.1 |
| Docker Compose در DEV | 5.8.1 |
| Nginx روی PROD | 1.28.3 |

نسخه Docker Compose نصب‌شده روی PROD در زمان بررسی: 2.40.3

# ۴. ساختار برنامه

برنامه با Next.js و TypeScript توسعه یافته است.

قابلیت‌های اصلی:

- مدیریت اطلاعات سرورها
- دریافت فهرست سرورها
- ثبت سرور جدید
- ویرایش اطلاعات سرور
- حذف سرور
- ارتباط با PostgreSQL از طریق API

مسیرهای اصلی API:

| Endpoint | کاربرد |
|---|---|
| GET /api/servers | دریافت فهرست سرورها |
| POST /api/servers | ثبت سرور |
| GET /api/servers/[id] | دریافت اطلاعات یک سرور |
| PUT /api/servers/[id] | ویرایش اطلاعات |
| DELETE /api/servers/[id] | حذف سرور |
| GET /api/db-test | آزمایش ارتباط دیتابیس |

کتابخانه اتصال PostgreSQL:

`pg`

تنظیمات اتصال دیتابیس از طریق متغیرهای محیطی انجام می‌شود:

- DB_HOST
- DB_PORT
- DB_NAME
- DB_USER
- DB_PASSWORD

اطلاعات واقعی و رمزهای عبور نباید در Git ذخیره شوند.

# ۵. معماری دیتابیس

مشخصات اتصال:

| پارامتر | مقدار |
|---|---|
| DB_HOST | 192.168.142.140 |
| DB_PORT | 5432 |
| DB_NAME | serverdesk |
| DB_USER | serverdesk_user |
| Database Engine | PostgreSQL 17.12 |

جدول اصلی برنامه:

`servers`

فیلدهای شناخته‌شده:

| فیلد | کاربرد |
|---|---|
| id | شناسه رکورد |
| name | نام سرور |
| ip_address | آدرس IP |
| environment | محیط سرور |
| description | توضیحات |
| created_at | زمان ایجاد |

تعداد رکوردهای موجود در زمان تهیه سند: ۳

# ۶. معماری Docker

برنامه ServerDesk با Docker بسته‌بندی و اجرا می‌شود.

Dockerfile از ساختار Multi-stage استفاده می‌کند:

1. deps
2. builder
3. runner

Image مورد استفاده در استقرار فعلی:

`serverdesk:0.1.2`

مشخصات مهم:

- Base Image: node:22-alpine
- اجرای برنامه با کاربر غیر Root
- استفاده از Next.js Standalone Output
- پورت داخلی برنامه: 3000
- Restart Policy: unless-stopped

نام Container:

`serverdesk`

Port Mapping:

`127.0.0.1:3000 → 3000`

این Bind باعث می‌شود برنامه مستقیماً از طریق IP شبکه قابل دسترسی نباشد و درخواست‌ها از طریق Nginx دریافت شوند.

# ۷. معماری Nginx

Nginx روی ماشین PROD نصب و فعال است.

نسخه:

`1.28.3`

وظیفه:

Reverse Proxy

مسیر ارتباط:

Browser → Nginx → ServerDesk Container

Nginx درخواست‌های HTTP را دریافت کرده و به برنامه روی آدرس زیر منتقل می‌کند:

`http://127.0.0.1:3000`

پورت‌های اصلی مجاز ورودی در تنظیمات پایه Firewall ماشین PROD:

- 22 برای SSH
- 80 برای HTTP
- 443 برای HTTPS

وضعیت HTTPS و گواهی TLS باید در مرحله بعدی مستندسازی و بررسی شود.

# ۸. معماری PostgreSQL و Volume

PostgreSQL در یک Docker Container روی ماشین DB اجرا می‌شود.

نام Container:

`serverdesk-postgres`

Image:

`postgres:17-alpine`

Volume:

`serverdesk_postgres_data`

Mount Point:

`/var/lib/postgresql/data`

هدف از Volume، نگهداری اطلاعات دیتابیس مستقل از چرخه عمر Container است.

به این ترتیب حذف یا بازسازی Container به‌تنهایی نباید باعث حذف اطلاعات ذخیره‌شده در Volume شود.

دسترسی شبکه به PostgreSQL از ماشین PROD مجاز شده است.

پورت:

`5432/tcp`

# ۹. امنیت و شبکه

موارد پیاده‌سازی‌شده:

- استفاده از SSH Key Authentication
- غیرفعال‌سازی Password Authentication روی PROD و DB
- محدودسازی کاربران مجاز SSH
- استفاده از UFW
- محدودسازی دسترسی PostgreSQL به ماشین PROD
- استفاده از کاربر غیر Root برای اجرای برنامه داخل Container
- عدم ذخیره فایل‌های محیطی حساس در Git

اطلاعات رمز عبور نباید در مستندات عمومی یا مخزن Git قرار بگیرد.

# ۱۰. Backup و Restore

یکی از بخش‌های مهم پروژه، تمرین عملی تهیه نسخه پشتیبان و بازیابی دیتابیس بوده است.

## ۱۰.۱ تهیه Backup

مسیر ذخیره Backup روی ماشین DB:

`/home/rezaa/backups/serverdesk/`

نام فایل:

`serverdesk_01.dump`

فرمت:

PostgreSQL Custom Format

دستور تهیه Backup:

```bash
sudo docker exec serverdesk-postgres \
  pg_dump -U serverdesk_user -d serverdesk -Fc \
  > /home/rezaa/backups/serverdesk/serverdesk_01.dump
```

## ۱۰.۲ بررسی فایل Backup

```bash
sudo docker exec -i serverdesk-postgres \
  pg_restore --list \
  < /home/rezaa/backups/serverdesk/serverdesk_01.dump
```

این دستور محتویات آرشیو را فهرست می‌کند.

## ۱۰.۳ ساخت دیتابیس آزمایشی

```bash
sudo docker exec serverdesk-postgres \
  createdb -U serverdesk_user serverdesk_restore_test
```

## ۱۰.۴ بازیابی اطلاعات

```bash
sudo docker exec -i serverdesk-postgres \
  pg_restore -U serverdesk_user \
  -d serverdesk_restore_test \
  --no-owner \
  --exit-on-error \
  < /home/rezaa/backups/serverdesk/serverdesk_01.dump
```

## ۱۰.۵ انتقال Backup به ماشین DEV

```bash
scp /home/rezaa/backups/serverdesk/serverdesk_01.dump \
  gholy@192.168.142.136:~/
```

## ۱۰.۶ بررسی صحت انتقال

روی هر دو ماشین:

```bash
sha256sum /path/to/backup.dump
```

یکسان بودن مقدار SHA256 به معنی یکسان بودن محتوای فایل‌ها است.

## ۱۰.۷ آزمایش بازیابی از نسخه مستقل

فایل منتقل‌شده از DEV به DB بازگردانده شد.

سپس یک دیتابیس جدید ساخته شد:

`serverdesk_restore_test2`

بازیابی:

```bash
sudo docker exec -i serverdesk-postgres \
  pg_restore -U serverdesk_user \
  -d serverdesk_restore_test2 \
  --no-owner \
  --exit-on-error \
  < /home/rezaa/backups/serverdesk/serverdesk_from_dev.dump
```

نتیجه:

هر سه رکورد موجود در دیتابیس اصلی با موفقیت در دیتابیس آزمایشی بازیابی شدند.

# ۱۱. وضعیت فعلی دیتابیس‌ها

| Database | کاربرد |
|---|---|
| serverdesk | دیتابیس اصلی |
| serverdesk_restore_test | آزمایش Restore اول |
| serverdesk_restore_test2 | آزمایش Restore از نسخه مستقل |

در زمان تهیه سند، هر سه دیتابیس در محیط آزمایشگاهی وجود دارند.

# ۱۲. مخزن Git

مخزن GitHub:

`mani48-lgtm/serverdesk`

روش اتصال:

SSH

شاخه اصلی:

`main`

فایل‌های حساس محیطی در Git نادیده گرفته می‌شوند.

فایل نمونه تنظیمات:

`.env.example`

فایل‌های محیطی واقعی نباید Commit شوند.

# ۱۳. وضعیت فعلی پروژه

| بخش | وضعیت |
|---|---|
| توسعه برنامه | انجام شده |
| اتصال PostgreSQL | انجام شده |
| API و CRUD | انجام شده |
| Docker Image | ساخته شده |
| Docker Container | اجرا شده |
| Docker Compose | پیاده‌سازی شده |
| Nginx Reverse Proxy | فعال |
| دسترسی برنامه از طریق Nginx | موفق |
| Backup دیتابیس | موفق |
| Restore آزمایشی | موفق |
| انتقال Backup به ماشین مستقل | موفق |
| بررسی SHA256 | موفق |
| Restore از نسخه منتقل‌شده | موفق |
| مستندسازی فنی | نسخه اول تهیه شده |

# ۱۴. کارهای پیشنهادی آینده

موارد زیر هنوز بخشی از کارهای تکمیل‌نشده یا توسعه آینده هستند:

1. آزمایش بازیابی پس از Restart ماشین‌ها
2. طراحی Backup زمان‌بندی‌شده
3. تعیین سیاست نگهداری نسخه‌های Backup
4. تکمیل مستندات Nginx و Docker Compose
5. بررسی و تکمیل HTTPS
6. طراحی فرآیند Deployment قابل تکرار
7. راه‌اندازی مانیتورینگ
8. آماده‌سازی زیرساخت برای میزبانی چند پروژه مستقل

# ۱۵. جمع‌بندی

ServerDesk اولین پروژه عملی این آزمایشگاه سه‌ماشینه است.

در جریان توسعه و استقرار آن، چرخه کامل توسعه تا اجرای برنامه، ارتباط با دیتابیس، مدیریت Containerها، Reverse Proxy، تهیه نسخه پشتیبان و بازیابی اطلاعات تمرین شده است.

این زیرساخت می‌تواند پایه‌ای برای استقرار پروژه‌های بعدی، از جمله LocalJobs، باشد.

**پایان مستند فنی ServerDesk — نسخه 1.0**
</div>
