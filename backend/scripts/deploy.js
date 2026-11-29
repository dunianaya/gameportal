require('dotenv').config();
const ftp = require('basic-ftp');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

async function deploy() {
  console.log('\n======================================================');
  console.log('🚀 GAMEPORTAL AUTO-DEPLOY KE RUMAHWEB / CPANEL');
  console.log('🌐 Subdomain: gameportal.dunianaya.com');
  console.log('======================================================\n');

  const host = process.env.FTP_HOST || 'dunianaya.com';
  const user = process.env.FTP_USER || 'adminrt@rt.dunianaya.com';
  const password = process.env.FTP_PASS || process.env.FTP_PASSWORD;
  const remoteDir = process.env.FTP_REMOTE_DIR || '/gameportal';

  if (!password) {
    console.error('❌ ERROR: Password FTP belum diset di file backend/.env!');
    console.error('👉 Tambahkan baris berikut di backend/.env:');
    console.error('   FTP_PASS=password_cpanel_anda\n');
    process.exit(1);
  }

  // 1. Build frontend jika ada perubahan (default: selalu build)
  const skipBuild = process.argv.includes('--no-build');
  const includeModules = process.argv.includes('--with-modules') || process.argv.includes('--modules') || process.argv.includes('-m');
  const frontendDir = path.join(__dirname, '../../frontend');
  const distDir = path.join(frontendDir, 'dist');
  const publicDir = path.join(__dirname, '../public');

  if (!skipBuild) {
    console.log('📦 Melakukan build frontend React + Three.js + Tailwind...');
    try {
      const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
      execSync(`${npmCmd} run build`, { cwd: frontendDir, stdio: 'inherit', shell: true });
      console.log('📋 Menyalin hasil build ke backend/public...');
      if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
      fs.cpSync(distDir, publicDir, { recursive: true, force: true });
      console.log('✅ Build frontend selesai!\n');
    } catch (err) {
      console.error('❌ Gagal build frontend:', err.message);
      process.exit(1);
    }
  }

  // 2. Koneksi ke server FTP
  const client = new ftp.Client();
  client.ftp.verbose = false;

  try {
    console.log(`🔌 Menghubungkan ke FTP ${host} (User: ${user})...`);
    await client.access({
      host,
      user,
      password,
      secure: false, // Standard FTP cPanel
      port: 21,
    });
    console.log('✅ Terhubung ke FTP Server!\n');

    // 3. Pastikan remote directory ada
    console.log(`📁 Menuju folder remote cPanel: ${remoteDir}...`);
    await client.ensureDir(remoteDir);

    // 4. Upload backend/server.js
    console.log('⬆️  Mengunggah server.js...');
    await client.uploadFrom(path.join(__dirname, '../server.js'), `${remoteDir}/server.js`);

    // 5. Upload backend/package.json
    console.log('⬆️  Mengunggah package.json...');
    await client.uploadFrom(path.join(__dirname, '../package.json'), `${remoteDir}/package.json`);

    // 5b. Upload backend/.env (Koneksi database MySQL & Secret)
    const envPath = path.join(__dirname, '../.env');
    if (fs.existsSync(envPath)) {
      console.log('⬆️  Mengunggah .env (Koneksi Database MySQL)...');
      await client.uploadFrom(envPath, `${remoteDir}/.env`);
    }

    // 6. Upload backend/src/
    console.log('⬆️  Mensinkronkan folder src/ (logic backend & database)...');
    await client.uploadFromDir(path.join(__dirname, '../src'), `${remoteDir}/src`);

    // 7. Upload backend/scripts/ (seeder)
    const scriptsDir = path.join(__dirname, '../scripts');
    if (fs.existsSync(scriptsDir)) {
      console.log('⬆️  Mensinkronkan folder scripts/ (seeder database)...');
      await client.uploadFromDir(scriptsDir, `${remoteDir}/scripts`);
    }

    // 8. Upload backend/public/ (web frontend)
    if (fs.existsSync(publicDir)) {
      console.log('⬆️  Mensinkronkan folder public/ (tampilan web Three.js frontend)...');
      await client.uploadFromDir(publicDir, `${remoteDir}/public`);
    }

    // 9. Upload node_modules.zip (jika mode --with-modules aktif)
    if (includeModules) {
      console.log('\n📦 Menyiapkan paket node_modules.zip...');
      const zipPath = path.join(__dirname, '../node_modules.zip');
      if (!fs.existsSync(zipPath)) {
        console.log('⏳ Mengompres node_modules lokal ke zip...');
        execSync('tar.exe -a -c -f node_modules.zip node_modules', { cwd: path.join(__dirname, '..') });
      }

      console.log('⬆️  Mengunggah node_modules.zip ke folder cPanel (12 MB)...');
      await client.uploadFrom(zipPath, `${remoteDir}/node_modules.zip`);

      // Upload helper ekstraksi otomatis via PHP
      const unzipPhp = `<?php
$zip = new ZipArchive;
if ($zip->open(__DIR__ . '/node_modules.zip') === TRUE) {
    $zip->extractTo(__DIR__ . '/');
    $zip->close();
    @unlink(__DIR__ . '/node_modules.zip');
    @unlink(__FILE__);
    echo "SUCCESS_UNZIP_COMPLETED";
} else {
    echo "MANUAL_EXTRACT_REQUIRED";
}
`;
      const tempPhp = path.join(__dirname, '../temp_unzip.php');
      fs.writeFileSync(tempPhp, unzipPhp);
      await client.uploadFrom(tempPhp, `${remoteDir}/unzip_modules.php`);
      try { fs.unlinkSync(tempPhp); } catch (e) {}

      // Trigger ekstraksi otomatis
      try {
        const https = require('https');
        https.get('https://gameportal.dunianaya.com/unzip_modules.php', () => {});
      } catch (e) {}

      console.log('✅ node_modules.zip berhasil diunggah ke cPanel!');
    }

    console.log('\n======================================================');
    console.log('🎉 DEPLOY BERHASIL!');
    console.log(`🌐 Website siap di: https://gameportal.dunianaya.com`);
    if (includeModules) {
      console.log('💡 node_modules sudah diunggah:');
      console.log('   - Di File Manager cPanel, jika masih ada file node_modules.zip, cukup klik kanan -> Extract.');
      console.log('   - Lalu di Setup Node.js App, klik tombol RESTART!');
    } else {
      console.log('💡 Tips: Jika ada perubahan, klik RESTART pada Node.js App di cPanel.');
    }
    console.log('======================================================\n');
  } catch (err) {
    console.error('❌ Gagal upload FTP:', err.message);
    process.exit(1);
  } finally {
    client.close();
  }
}

deploy();
