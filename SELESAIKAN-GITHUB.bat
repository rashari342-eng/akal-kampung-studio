@echo off
setlocal
cd /d "%~dp0"
title Selesaikan upload GitHub - Akal Kampung Studio

set REPO=rashari342-eng/akal-kampung-studio

if not exist ".git" (
  echo Folder ini belum repo Git.
  echo Clone dulu isinya ke sini dari:
  echo   https://github.com/%REPO%
  pause
  exit /b 1
)

echo.
echo ========================================
echo   SELESAIKAN GITHUB (satu klik)
echo   Akun: rashari342-eng
echo ========================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo Git belum terpasang. Baca PASANG-GIT.md lalu jalankan lagi file ini.
  pause
  exit /b 1
)

git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git

echo [0/5] Lepas kunci Git ^(rebase/CMD tertinggal^)...
if exist ".git\index.lock" (
  del /f /q ".git\index.lock"
  echo   - file .git\index.lock dihapus
)
git rebase --abort >nul 2>&1
if exist ".git\index.lock" del /f /q ".git\index.lock"
timeout /t 1 /nobreak >nul

echo [1/5] Membersihkan file salah tempat di root repo (aman)...
if exist "akal-kampung-studio-git.zip" del /q "akal-kampung-studio-git.zip"
if exist "b\v3-kampung-3d\app.js" if exist "app.js" del /q "app.js"
if exist "b\v3-kampung-3d\kampung-gl.js" if exist "kampung-gl.js" del /q "kampung-gl.js"
if exist "b\v3-kampung-3d\pustaka.js" if exist "pustaka.js" del /q "pustaka.js"

echo [2/5] Simpan perubahan di PC ^(commit otomatis^)...
git add -A
git diff --cached --quiet
if errorlevel 1 (
  git -c user.name=rashari342-eng -c user.email=r.ashari341@gmail.com commit -m "Akal Kampung Studio update dari PC"
  if errorlevel 1 (
    echo.
    echo Commit gagal.
    echo - Tutup GitHub Desktop, VS Code, dan jendela CMD Git lain di folder ini.
    echo - Jalankan lagi SELESAIKAN-GITHUB.bat
    echo - Masih error? Double-click HAPUS-KUNCI-GIT.bat lalu bat ini lagi.
    pause
    exit /b 1
  )
) else (
  echo Tidak ada file baru untuk di-commit, lanjut...
)

echo [3/5] Ambil riwayat terbaru dari GitHub...
git fetch origin main
if errorlevel 1 (
  echo Gagal fetch. Cek internet / login GitHub di browser lalu coba lagi.
  pause
  exit /b 1
)

echo [4/5] Gabung dengan commit di GitHub ^(rebase^)...
git pull --rebase origin main
if errorlevel 1 (
  echo.
  echo ADA KONFLIK antara PC dan GitHub.
  echo Buka file yang bermasalah, hapus baris ^^^^&lt;&lt;&lt;&lt;&lt;&lt;&lt; sampai ^^^^&gt;&gt;&gt;&gt;&gt;&gt;&gt;, simpan, lalu di CMD folder ini:
  echo   git add .
  echo   git rebase --continue
  echo   git push -u origin main
  echo Atau batalkan: git rebase --abort
  pause
  exit /b 1
)

echo [5/5] Upload ke GitHub...
git push -u origin main
if errorlevel 1 (
  echo.
  echo Push gagal. Login browser jika diminta.
  echo Kalau "denied to raufashari" = akun salah: jalankan GANTI-AKUN-GITHUB.bat lalu bat ini lagi.
  pause
  exit /b 1
)

echo.
echo BERHASIL. Repo di GitHub sudah mutakhir.
echo   https://github.com/%REPO%
echo Berikutnya: Cloudflare Pages - baca LAKUKAN-INI-SAJA.md
echo.
pause