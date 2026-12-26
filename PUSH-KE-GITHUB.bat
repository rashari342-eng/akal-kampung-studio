@echo off
cd /d "%~dp0"
title Push Akal Kampung Studio ke GitHub

set REPO=rashari342-eng/akal-kampung-studio

where git >nul 2>&1
if errorlevel 1 goto NOGIT

if not exist .git git init -b main

git add -A
git diff --cached --quiet
if errorlevel 1 (
  git -c user.name=rashari342-eng -c user.email=r.ashari341@gmail.com commit -m "Akal Kampung Studio update dari PC"
) else (
  echo Tidak ada perubahan baru untuk di-commit.
)

where gh >nul 2>&1
if errorlevel 1 goto PUSHPLAIN

gh auth status >nul 2>&1
if errorlevel 1 goto PUSHPLAIN

git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git

git push -u origin main
if not errorlevel 1 goto OK

:PUSHPLAIN
echo.
echo Push dengan Git saja ^(login browser kalau diminta^):
git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git
git push -u origin main
if errorlevel 1 goto FAIL
goto OK

:NOGIT
echo.
echo Git belum terpasang atau tidak ada di PATH.
echo.
echo 1. Unduh: https://git-scm.com/download/win
echo 2. Pasang, centang: "Git from the command line and also from 3rd-party software"
echo 3. Tutup CMD ini, buka baru, jalankan bat lagi.
echo.
echo Baca juga: PASANG-GIT.md
pause
exit /b 1

:FAIL
echo.
echo Push gagal. Kalau ada teks "denied to raufashari" = akun GitHub salah.
echo Jalankan dulu: GANTI-AKUN-GITHUB.bat lalu bat ini lagi.
echo Atau manual di CMD folder ini:
echo   git push -u origin main
pause
exit /b 1

:OK
echo.
echo Selesai: https://github.com/%REPO%
pause
exit /b 0