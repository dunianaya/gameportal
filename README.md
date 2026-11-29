# 🎮 GamePortal - Retro & Modern 3D Console Hub

Aplikasi portal video game retro & modern interaktif berbasis **Three.js 3D One-View** yang menampilkan **25 Konsol Video Game Lengkap** (dari PS1, PS2, PS3, PSP, Game Boy, GBC, GBA, SEGA, NES, SNES, NDS, 3DS, N64, GameCube, Neo Geo, Virtual Boy, Atari 2600, Arcade, hingga WonderSwan Color).

Setiap kartu konsol dapat diklik untuk membuka **Popup Fullscreen Iframe** yang menjalankan game online langsung di browser, dengan data link dan daftar game yang tersimpan dinamis di **database MySQL**. Dilengkapi pula dengan **Floating Jam Shalat Digital (Subuh s/d Isya)** dengan alarm/alert adzan otomatis agar gamer tidak lupa menunaikan ibadah shalat tepat waktu.

Aplikasi ini mengadopsi arsitektur **Shared Hosting & cPanel Friendly** (seperti referensi `subangjobspace`), siap di-deploy secara otomatis ke hosting **Rumahweb** pada subdomain **`gameportal.dunianaya.com`** menggunakan `deploy.bat`.

---

## 🎨 Tema Palet Warna Gaming (Cyberpunk & Synthwave RGB)

- **Cyber Obsidian (Background)**: `#070810`, `#0c0e1a`, `#121626` — Latar belakang gaming gelap berkesan ruang angkasa / cyberspace.
- **Neon Cyan (Warna Utama)**: `#00f0ff` — Aksen futuristik, hologram Three.js, dan tombol aksi.
- **Electric Purple & Pink (Sekunder)**: `#a855f7`, `#ec4899`, `#f43f5e` — Menghidupkan nuansa synthwave dan arcade retro.
- **Amber Gold (Pengingat Waktu Shalat)**: `#f59e0b`, `#fbbf24` — Warna mulia dan mencolok untuk floating jam waktu shalat & adzan alert.
- **Matrix Emerald**: `#10b981` — Status indikator server aktif dan koneksi tersambung.

---

## 🕹️ Daftar 25 Konsol Game Resmi yang Didukung

Sesuai permintaan, sistem memuat 25 konsol game:

| No | Nama Konsol | Singkatan | Pabrikan / Generasi | Default Game Siap Main |
| :---: | :--- | :---: | :--- | :--- |
| 1 | **PlayStation 1 (PSX)** | `PS1` | Sony (32-bit CD-ROM) | Tekken 3, Crash Bandicoot 3, Pepsiman |
| 2 | **PlayStation 2** | `PS2` | Sony (128-bit Emotion Engine) | GTA: San Andreas, God of War II |
| 3 | **PlayStation 3** | `PS3` | Sony (Cell Processor HD) | The Last of Us, Uncharted 2 |
| 4 | **PlayStation Portable** | `PSP` | Sony (Widescreen 16:9) | Tekken: Dark Resurrection |
| 5 | **Game Boy (Original)** | `Game Boy` | Nintendo (8-bit Monokrom) | Tetris, Pokémon Red |
| 6 | **Game Boy Color** | `Game Boy Color` | Nintendo (8-bit Color) | Pokémon Crystal Version |
| 7 | **Game Boy Advance** | `Game Boy Advance` | Nintendo (32-bit Handheld) | Pokémon Emerald, Castlevania |
| 8 | **SEGA Game Gear** | `Game Gear` | SEGA (8-bit Color Backlit) | Sonic The Hedgehog |
| 9 | **SEGA 32X** | `SEGA 32X` | SEGA (32-bit Add-on) | Knuckles' Chaotix |
| 10 | **SEGA Mega Drive** | `SEGA Mega Drive` | SEGA (16-bit Blast Processing) | Sonic 2, Streets of Rage 2 |
| 11 | **SEGA Master System** | `SEGA Master System` | SEGA (8-bit Cartridge) | Alex Kidd in Miracle World |
| 12 | **SEGA Saturn** | `SEGA Saturn` | SEGA (32-bit Dual CPU) | Virtua Fighter 2 |
| 13 | **SEGA CD** | `SEGA CD` | SEGA (16-bit CD-ROM) | Sonic CD |
| 14 | **Nintendo NES** | `NES` | Nintendo (8-bit Famicom) | Contra (Konami Code), Mario 3 |
| 15 | **Super Nintendo (SNES)** | `SNES` | Nintendo (16-bit Mode 7) | Super Mario World, Chrono Trigger |
| 16 | **Nintendo DS** | `Nintendo DS` | Nintendo (Dual-Screen Touch) | New Super Mario Bros |
| 17 | **Nintendo 3DS** | `Nintendo 3DS` | Nintendo (Glasses-Free 3D) | Super Mario 3D Land |
| 18 | **Nintendo 64** | `Nintendo 64` | Nintendo (64-bit 3D) | Super Mario 64, Zelda: OoT |
| 19 | **Nintendo GameCube** | `Gamecube` | Nintendo (128-bit Disc) | Super Smash Bros. Melee |
| 20 | **Neo Geo CD** | `Neo Geo CD` | SNK (Arcade at Home) | KOF '98 (Arranged CD OST) |
| 21 | **Neo Geo Pocket** | `Neo Geo Pocket` | SNK (Microswitch Stick) | SNK vs. Capcom Match of Millennium |
| 22 | **Virtual Boy** | `Virtual Boy` | Nintendo (3D Monochromatic) | Wario Land 3D |
| 23 | **Atari 2600** | `Atari 2600` | Atari (Woodgrain Classic) | Pitfall! by Activision |
| 24 | **Arcade Classics** | `Arcade` | Capcom/SNK/Namco (Coin-Op) | Metal Slug X, KOF 2002, Pac-Man |
| 25 | **WonderSwan Color** | `WonderSwan Color` | Bandai (Gunpei Yokoi) | Final Fantasy I Color Edition |

---

## ✨ Fitur-Fitur Utama

1. **One-View Three.js 3D Engine**:
   - Tampilan visual 3D carousel ruang angkasa dengan partikel bintang dinamis, neon grid horizon cyberpunk, dan bayangan pencahayaan real-time.
   - Navigasi drag & rotate 360°, raycaster interaktif saat kartu console di-hover atau di-klik.
   - Alternatif tampilan: tombol pengalih instan antara **3D Three.js View** dan **High-Tech 2D Grid View**.
2. **Fullscreen Iframe Game Player Modal**:
   - Klik kartu konsol langsung membuka popup fullscreen dengan player emulator terintegrasi (`allow="autoplay; fullscreen; gamepad"`).
   - HUD kontrol lengkap: pemilihan game dari database MySQL, reload iframe, buka tab baru, dan toggle fullscreen.
3. **Penyimpanan Dinamis di MySQL**:
   - Struktur database tabel `consoles` dan `game_links`.
   - Tombol **"Kelola Link"** di antarmuka untuk menambah, mengedit, atau menghapus tautan embed game baru ke MySQL tanpa menyentuh kode.
4. **Floating Jam & Alarm Pengingat Waktu Shalat**:
   - Jam digital presisi tinggi (WIB) yang melayang di pojok atas layar.
   - Perhitungan jadwal shalat astronomis presisi (Subuh, Dzuhur, Ashar, Maghrib, Isya) standar Kemenag RI / wilayah Indonesia.
   - **Hitung Mundur Waktu Nyata**: Menghitung mundur sisa waktu menuju shalat berikutnya.
   - **Adzan Alert Popup**: Ketika waktu adzan tiba, sistem secara otomatis menampilkan modal pengingat disertai nada chime audio agar pemain shalat tepat waktu. Terdapat juga tombol **"Tes Alert"** untuk mencoba bunyi dan visual notifikasi kapan saja.

---

## 🚀 Panduan Deploy ke Hosting Rumahweb (`gameportal.dunianaya.com`)

Berikut langkah-langkah lengkap untuk melakukan hosting aplikasi di **Rumahweb** menggunakan cPanel:

### 1. Buat Subdomain di cPanel Rumahweb
1. Login ke cPanel Rumahweb Anda.
2. Buka menu **Domains** atau **Subdomains**.
3. Buat subdomain baru:
   - **Subdomain**: `gameportal`
   - **Domain**: `dunianaya.com`
   - **Document Root**: `/gameportal.dunianaya.com` (atau `public_html/gameportal`)
4. Klik **Create**.

### 2. Buat Database MySQL di cPanel
1. Masuk ke menu **MySQL Databases** di cPanel.
2. Buat database baru (misal: `dunianay_gameportal`).
3. Buat pengguna MySQL baru (misal: `dunianay_gameuser`) dan buat password yang kuat.
4. Tambahkan user tersebut ke database dengan memberikan centang **ALL PRIVILEGES**.
5. Catat nama database, user, dan password-nya.

### 3. Buat Node.js App di cPanel
1. Buka menu **Setup Node.js App** di cPanel.
2. Klik tombol **Create Application**:
   - **Node.js version**: Pilih `20.x` atau `22.x` (atau versi LTS yang tersedia).
   - **Application mode**: `Production`
   - **Application root**: `gameportal.dunianaya.com` (sesuai folder subdomain).
   - **Application URL**: `gameportal.dunianaya.com`
   - **Application startup file**: `server.js`
3. Klik **Create**.
4. Catat path environment virtualenv yang muncul di bagian atas (jika ingin menjalankan command via terminal SSH).

### 4. Konfigurasi File `.env` di Lokal
Buka file `gameportal/backend/.env` di komputer Anda, sesuaikan data berikut:

```env
PORT=5001
NODE_ENV=production

# Konfigurasi Database MySQL Rumahweb
DB_DIALECT=mysql
DB_HOST=localhost
DB_PORT=3306
DB_NAME=dunianay_gameportal
DB_USER=dunianay_gameuser
DB_PASS=password_database_anda

# Konfigurasi Auto-Deploy FTP Rumahweb
FTP_HOST=dunianaya.com
FTP_USER=adminrt@rt.dunianaya.com
FTP_PASS=qwe123!!!
FTP_REMOTE_DIR=/gameportal.dunianaya.com
```

### 5. Jalankan `deploy.bat` (Otomatis 1-Klik)
1. Cukup klik ganda (double-click) file **`deploy.bat`** di dalam folder `gameportal/`.
2. Skrip otomatis akan:
   - Memeriksa sintaks kode backend Node.js (`node -c src/app.js`).
   - Melakukan kompilasi build produksi frontend React + Vite + Three.js (`npm run build`).
   - Menyalin bundle hasil build ke `backend/public/`.
   - Mengunggah seluruh source code backend, public web, dan dependencies via FTP ke folder `/gameportal.dunianaya.com` di Rumahweb.
3. Tunggu hingga proses upload FTP menampilkan pesan **"DEPLOY BERHASIL!"**.

### 6. Jalankan Dependensi & Seeder di cPanel
1. Di cPanel pada menu **Setup Node.js App**, klik tombol **Run NPM Install** (atau buka terminal cPanel lalu ketik `npm install`).
2. Jalankan seeder 25 console ke database MySQL melalui terminal cPanel:
   ```bash
   node scripts/seed.js
   ```
3. Klik tombol **Restart** pada aplikasi Node.js Anda di cPanel.
4. Buka browser dan akses: **`https://gameportal.dunianaya.com`**!

---

## 💻 Menjalankan di Komputer Lokal (Development)

Aplikasi telah dilengkapi database SQLite bawaan untuk mode offline sehingga dapat langsung dijalankan tanpa perlu instalasi database terpisah:

### Cara Praktis (Batch Script):
Klik 2x file **`start.bat`** di folder `gameportal/`. File ini akan otomatis membuka terminal backend (port 5001) dan frontend Vite (port 5173).

### Cara Manual via Terminal:

```powershell
# 1. Masuk ke folder backend & pasang dependensi
cd gameportal/backend
npm.cmd install

# 2. Input data 25 console game ke database
node scripts/seed.js

# 3. Jalankan server backend
node server.js
# Backend aktif di: http://localhost:5001

# 4. Di terminal kedua, jalankan frontend
cd gameportal/frontend
npm.cmd install
npm.cmd run dev
# Frontend aktif di: http://localhost:5173
```

---

## 📂 Struktur Direktori Proyek

```
gameportal/
├── backend/
│   ├── data/                 # Penyimpanan SQLite lokal offline (otomatis)
│   ├── public/               # Hasil build web frontend siap saji
│   ├── scripts/
│   │   ├── deploy.js         # Skrip otomatis upload FTP ke Rumahweb cPanel
│   │   └── seed.js           # Seeder 25 console game ke MySQL / SQLite
│   ├── src/
│   │   ├── config/db.js      # Koneksi database Sequelize (MySQL + SQLite fallback)
│   │   ├── controllers/      # Logika API console, link game, & waktu shalat
│   │   ├── models/           # Skema tabel Consoles & GameLinks
│   │   ├── routes/           # Endpoint API RESTful
│   │   └── app.js            # Inisialisasi Express & routing
│   ├── server.js             # Entrypoint server HTTP port 5001
│   ├── package.json
│   ├── .env
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ThreeCanvas.jsx         # 3D Viewport Three.js (25 Kartu 3D, Cahaya, Grid)
│   │   │   ├── ConsoleCardGrid.jsx     # Tampilan Grid 2D dengan pencarian & filter brand
│   │   │   ├── FloatingPrayerClock.jsx # Floating HUD jam & countdown waktu shalat
│   │   │   ├── GameIframeModal.jsx     # Popup Fullscreen Iframe Game Emulator
│   │   │   ├── AdzanAlertModal.jsx     # Alert modal pengingat adzan waktu shalat
│   │   │   └── ManageLinksModal.jsx    # Modal input & kelola link game di MySQL
│   │   ├── utils/prayerTimes.js        # Algoritma astronomis waktu shalat & audio chime
│   │   ├── services/api.js             # Axios client terkonfigurasi
│   │   ├── App.jsx                     # Komponen utama & state management
│   │   ├── index.css                   # Cyberpunk aesthetics & glow styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── deploy.bat                # 1-Klik deploy ke cPanel Rumahweb
├── start.bat                 # 1-Klik jalan lokal
└── README.md                 # Dokumentasi lengkap
```

