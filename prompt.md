# Referensi Konfigurasi & Perbaikan Subpath Apache (`mtv`)

Dokumen ini mencatat perubahan yang dilakukan agar projek **`mtv`** dapat berjalan di subpath **`http://160.19.19.246:2524/mtv`** berdampingan dengan aplikasi lain di XAMPP Apache tanpa bentrok port maupun mengganggu aplikasi utama (`ISP`).

---

## 1. Ringkasan Perubahan pada Projek `mtv`

### A. Port Khusus (`backend/.env`)
- Port diubah dari `5000` (yang sudah dipakai backend `ISP`) menjadi **`PORT=5002`** agar tidak terjadi `EADDRINUSE: address already in use :::5000`.

### B. Perbaikan Redirect Trailing Slash (`backend/src/app.js`)
- **Masalah**: `app.get('/mtv', ...)` di Express 4 ikut mencocokkan `/mtv/` sehingga berpotensi redirect berulang.
- **Perbaikan**: Menggunakan middleware yang memeriksa `pathname` secara persis:
  ```js
  app.use('/mtv', (req, res, next) => {
    const [pathname, search] = req.originalUrl.split('?');
    if (pathname === '/mtv') {
      return res.redirect(301, `/mtv/${search ? `?${search}` : ''}`);
    }
    next();
  });
  ```

### C. Prefix `/mtv` untuk Stream Proxy & M3U8 Rewrite
- **Masalah**: Data channel dan rewrite playlist `.m3u8` menghasilkan URL `/api/stream/proxy?url=...` dan `/api/stream/detik-embed?...`. Saat diakses dari `/mtv/`, request tersebut jatuh ke `/api/...` milik `ISP` (port 5000).
- **Perbaikan**:
  - [backend/src/controllers/streamController.js](file:///C:/xampp/htdocs/mtv/backend/src/controllers/streamController.js): mendeteksi `req.originalUrl.startsWith('/mtv')` dan menambahkan prefix `/mtv` pada setiap URI segment/key `.m3u8` yang di-rewrite.
  - [frontend/src/services/api.js](file:///C:/xampp/htdocs/mtv/frontend/src/services/api.js): menambahkan helper `resolveApiUrl` dan memperbarui `getProxiedStreamUrl` agar URL `/api/...` otomatis diprefix `/mtv` saat `apiBaseURL === '/mtv/api'`.
  - [frontend/src/components/VideoPlayer.jsx](file:///C:/xampp/htdocs/mtv/frontend/src/components/VideoPlayer.jsx): membungkus `currentSource?.url` dengan `resolveApiUrl(...)` untuk pemutar HLS maupun iframe embed.
  - Build ulang `frontend/` dan salin hasil `dist/` ke `backend/public/`.

### D. Proxy Apache (`C:\xampp\apache\conf\apps\mtv.conf`)
- Mengarahkan `/mtv` ke port `5002`:
  ```apache
  ProxyPass /mtv http://127.0.0.1:5002/mtv
  ProxyPassReverse /mtv http://127.0.0.1:5002/mtv
  ```

### E. Isolasi Proses & AutoStart (`scripts/start-server.bat` & `Mtv-AutoStart.vbs`)
- Mode `--bg` menjalankan full path `node "%BACKEND_DIR%\server.js"`.
- Filter `Stop-Process` memakai `*mtv*server.js*` agar hanya me-restart proses `mtv` tanpa mengganggu projek lain.
- Default `APP_PORT` diset ke `5002`.

---

## 2. Daftar Port Terpakai di Server (Jangan Bentrok!)
| Projek | Path URL | Port | Database |
| :--- | :--- | :--- | :--- |
| `ISP` (Jangan diubah) | `/` | `3000` (Frontend), `5000` (Backend) | `isp_management` |
| `subangjobspace` | `/subangjobspace` | `5001` | `subangjobspace_db` (MySQL) |
| `mtv` | `/mtv` | `5002` | JSON (`channels.json`) |
| `rtkas` | `/rtkas` | `5003` | `rtkas_db` (MySQL) |
| **Projek Baru Berikutnya** | `/<nama-app>` | **`5004+`** | `<nama_app>_db` (MySQL) |

---

## 3. Template Prompt untuk Membuat Projek Baru di Subpath Apache

Gunakan prompt di bawah ini saat membuat projek baru agar langsung kompatibel dengan `http://160.19.19.246:2524/<nama-app>` tanpa mengutak-atik projek lain:

```text
Buatkan projek web fullstack (Node.js/Express + React Vite) di folder C:\xampp\htdocs\<nama-app> yang siap diakses di subpath Apache XAMPP: http://160.19.19.246:2524/<nama-app>.
Aturan wajib agar tidak bentrok dengan projek yang sudah ada (ISP di port 3000/5000, subangjobspace di 5001, mtv di 5002, rtkas di 5003):
1. Gunakan port backend unik (misal PORT=5004) di backend/.env, jangan gunakan port 5000.
2. Gunakan MySQL XAMPP (mysql2 + Sequelize/driver JS murni, hindari sqlite3 native binding di Node v24), buat database <nama_app>_db dan seeder otomatis.
3. Di frontend Vite:
   - Set `base: './'` di vite.config.js dan build ke `backend/public/`.
   - Di `services/api.js`, deteksi subpath: `window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/api' : '/api'`.
   - Semua URL relatif ke backend (/api/..., /storage/..., /uploads/..., /stream/...) wajib diprefix `/<nama-app>` saat diakses melalui subpath (termasuk URL yang di-rewrite di backend).
   - Jika memakai Socket.IO: gunakan `path: window.location.pathname.startsWith('/<nama-app>') ? '/<nama-app>/socket.io' : '/socket.io'` di frontend, dan di backend izinkan `cors: { origin: true, credentials: true }`.
4. Di backend Express (`src/app.js`):
   - Mount API di `/api` dan `/<nama-app>/api`.
   - Untuk redirect trailing slash tanpa infinite loop di Express 4, gunakan:
     app.use('/<nama-app>', (req, res, next) => {
       const [pathname, search] = req.originalUrl.split('?');
       if (pathname === '/<nama-app>') return res.redirect(301, `/<nama-app>/${search ? `?${search}` : ''}`);
       next();
     });
   - Mount static `express.static(publicPath)` di `/<nama-app>` dan `/`.
5. Di `scripts/start-server.bat`:
   - Mode `--bg` jalankan `node "%BACKEND_DIR%\server.js"` (full path) dan saat restart hanya stop proses `*<nama-app>*server.js*` agar tidak mematikan server projek lain.
   - Generate `C:\xampp\apache\conf\apps\<nama-app>.conf` (`ProxyPass /<nama-app> http://127.0.0.1:<PORT>/<nama-app>` dan `ProxyPassReverse`).
   - Pasang VBS AutoStart di folder Startup Windows dan restart service `Apache2.4`. Jangan ubah file projek lain atau httpd-vhosts.conf.
```



git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/dunianaya/gameportal.git
git push -u origin main