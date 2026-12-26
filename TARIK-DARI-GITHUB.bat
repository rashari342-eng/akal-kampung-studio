@echo off
cd /d "%~dp0"
title Tarik dari GitHub (aman sebelum push)

where git >nul 2>&1
if errorlevel 1 (
  echo Pasang Git dulu: https://git-scm.com/download/win
  pause
  exit /b 1
)

git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/rashari342-eng/akal-kampung-studio.git

echo Mengambil commit terbaru dari GitHub...
git fetch origin main
git pull --rebase origin main
if errorlevel 1 (
  echo.
  echo Gagal. Kalau ada bentrok file, salin folder dulu lalu:
  echo   git reset --hard origin/main
  echo ^(hati-hati: file lokal yang belum di-commit hilang^)
) else (
  echo.
  echo OK. Folder ini sudah sama dengan GitHub. Sekarang boleh PUSH-KE-GITHUB.bat.
)
pause