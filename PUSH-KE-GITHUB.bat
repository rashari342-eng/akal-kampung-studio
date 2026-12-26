@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Push Akal Kampung Studio ke GitHub

set REPO=haisyraabdullah-hub/akal-kampung-studio

where git >nul 2>&1
if errorlevel 1 (
  echo Git belum terpasang. Pasang Git for Windows lalu jalankan lagi.
  pause
  exit /b 1
)

if not exist .git (
  git init -b main
)

git add -A
git diff --cached --quiet
if errorlevel 1 (
  git -c user.name="haisyraabdullah-hub" -c user.email="r.ashari341@gmail.com" commit -m "Akal Kampung Studio — update dari PC"
) else (
  echo Tidak ada perubahan baru untuk di-commit.
)

where gh >nul 2>&1
if not errorlevel 1 (
  gh auth status >nul 2>&1
  if not errorlevel 1 (
    gh repo view %REPO% >nul 2>&1
    if errorlevel 1 (
      echo Membuat repo publik %REPO% ...
      gh repo create %REPO% --public --source=. --remote=origin --push
    ) else (
      git remote get-url origin >nul 2>&1
      if errorlevel 1 git remote add origin https://github.com/%REPO%.git
      git push -u origin main
    )
    if not errorlevel 1 (
      echo.
      echo Selesai: https://github.com/%REPO%
      pause
      exit /b 0
    )
  )
)

echo.
echo GitHub CLI ^(gh^) tidak login atau tidak ada. Push manual:
echo   1. Buat repo kosong di browser: https://github.com/new
echo      Nama: akal-kampung-studio  ^|  Public  ^|  tanpa README
echo   2. Jalankan:
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo      git remote add origin https://github.com/%REPO%.git
)
echo      git push -u origin main
echo.
git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git
git push -u origin main
pause