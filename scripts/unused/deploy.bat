@echo off
title GamePortal - Deploy Rumahweb / cPanel
color 0B

echo ======================================================
echo    GAMEPORTAL - DEPLOY RUMAHWEB CPANEL
echo    Subdomain: gameportal.dunianaya.com
echo ======================================================
echo.
echo Pilih mode deploy:
echo   [1] Deploy Cepat (Hanya Kode Backend, Database & Web Frontend)
echo   [2] Deploy Lengkap + node_modules (Anti-Limit cPanel)
echo.
set /p opt="Pilih opsi [1 atau 2, default 2]: "

cd /D "%~dp0backend"

echo.
echo [1/3] Memeriksa sintaks kode backend...
node -c src/app.js
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Ditemukan kesalahan sintaks kode backend. Deploy dibatalkan.
    pause
    exit /b %ERRORLEVEL%
)
echo [OK] Sintaks kode backend aman.
echo.

if "%opt%"=="1" (
    echo [2/3] Memulai Deploy Cepat...
    node scripts/deploy.js --build
) else (
    echo [2/3] Memulai Deploy Lengkap bersama node_modules.zip...
    node scripts/deploy.js --build --with-modules
)

echo.
echo ======================================================
echo    PROSES DEPLOY SELESAI!
echo    Silakan klik RESTART pada Node.js App di cPanel.
echo ======================================================
pause
