@echo off
cd /d "%~dp0"
title Ganti login GitHub ke rashari342-eng

echo.
echo ERROR 403 "denied to raufashari" = Windows masih pakai akun GitHub LAMA.
echo Repo ini harus dipush dengan akun: rashari342-eng
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo Git belum di PATH. Baca PASANG-GIT.md
  pause
  exit /b 1
)

echo [1/3] Menghapus kredensial github.com dari penyimpanan Windows...
echo.

REM Git Credential Manager (umum di Git for Windows 2.39+)
where git-credential-manager >nul 2>&1
if not errorlevel 1 (
  (echo protocol=https& echo host=github.com& echo.)| git-credential-manager erase
)

where git-credential-manager.exe >nul 2>&1
if not errorlevel 1 (
  (echo protocol=https& echo host=github.com& echo.)| git-credential-manager.exe erase
)

REM Target klasik di Credential Manager
cmdkey /delete:git:https://github.com >nul 2>&1
cmdkey /delete:LegacyGeneric:target=git:https://github.com >nul 2>&1

where gh >nul 2>&1
if not errorlevel 1 (
  echo [2/3] GitHub CLI terdeteksi — logout akun lama...
  gh auth logout -h github.com -u raufashari 2>nul
  gh auth logout -h github.com 2>nul
  echo.
  echo Jalankan sekarang di CMD folder ini:
  echo   gh auth login
  echo Pilih: GitHub.com - HTTPS - Login browser - akun rashari342-eng
  echo.
) else (
  echo [2/3] Tanpa gh CLI: push nanti akan buka browser untuk login.
  echo Pastikan Anda masuk ke rashari342-eng, BUKAN raufashari.
  echo.
)

echo [3/3] Remote tetap ke repo rashari342-eng...
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  git remote add origin https://github.com/rashari342-eng/akal-kampung-studio.git
) else (
  git remote set-url origin https://github.com/rashari342-eng/akal-kampung-studio.git
)

echo.
echo Selesai hapus kredensial. Dobel-klik PUSH-KE-GITHUB.bat lagi.
echo Kalau masih 403: buka https://github.com/settings/applications — revoke akses akun lama, login ulang.
echo.
pause