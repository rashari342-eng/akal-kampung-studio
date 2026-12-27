@echo off
setlocal
cd /d "%~dp0"
title Selesaikan GitHub - Akal Kampung (aman v5)
set REPO=rashari342-eng/akal-kampung-studio
set LOG=%~dp0github-upload-terakhir.log

if /i not "%~1"=="internal" (
  cmd /k "%~f0" internal
  exit /b
)

echo Log: %LOG%
echo === %DATE% %TIME% === > "%LOG%"

if not exist ".git" (
  echo Folder ini belum repo Git.
  echo Clone: https://github.com/%REPO%
  pause
  exit /b 1
)

echo.
echo ========================================
echo   SELESAIKAN GITHUB (aman v5)
echo   Folder: %CD%
echo ========================================
echo.

where git >> "%LOG%" 2>&1
if errorlevel 1 (
  echo Git belum terpasang. Baca PASANG-GIT.md
  pause
  exit /b 1
)

git remote get-url origin >> "%LOG%" 2>&1
if errorlevel 1 git remote add origin https://github.com/%REPO%.git

echo [0/5] Lepas kunci rebase (tanpa mengubah file proyek)...
if exist ".git\index.lock" del /f /q ".git\index.lock"
git rebase --abort >> "%LOG%" 2>&1
if exist ".git\rebase-merge" rmdir /s /q ".git\rebase-merge"
if exist ".git\rebase-apply" rmdir /s /q ".git\rebase-apply"

echo [1/5] Rapikan file salah tempat di root (aman)...
if exist "akal-kampung-studio-git.zip" del /q "akal-kampung-studio-git.zip"
if exist "b\v3-kampung-3d\app.js" if exist "app.js" del /q "app.js"
if exist "b\v3-kampung-3d\kampung-gl.js" if exist "kampung-gl.js" del /q "kampung-gl.js"
if exist "b\v3-kampung-3d\pustaka.js" if exist "pustaka.js" del /q "pustaka.js"

echo [2/5] Pindahkan commit ke cabang main ^(hindari detached HEAD^)...
git symbolic-ref -q HEAD >> "%LOG%" 2>&1
if errorlevel 1 (
  echo   - HEAD terlepas: main dipindah ke commit ini
  git branch -f main HEAD >> "%LOG%" 2>&1
  git checkout main >> "%LOG%" 2>&1
) else (
  git branch -f main HEAD >> "%LOG%" 2>&1
  git checkout main >> "%LOG%" 2>&1
)

echo [3/5] Simpan perubahan di PC ^(commit otomatis^)...
git add -A >> "%LOG%" 2>&1
git diff --cached --quiet
if errorlevel 1 (
  git -c user.name=rashari342-eng -c user.email=r.ashari341@gmail.com commit -m "Akal Kampung Studio update dari PC" >> "%LOG%" 2>&1
  if errorlevel 1 (
    echo Commit gagal — tutup GitHub Desktop/VS Code, jalankan HAPUS-KUNCI-GIT.bat, coba lagi.
    pause
    exit /b 1
  )
  git branch -f main HEAD >> "%LOG%" 2>&1
) else (
  echo Tidak ada file baru untuk di-commit, lanjut...
)

echo [4/5] Ambil ^& gabung dengan GitHub ^(merge, bukan rebase^)...
git fetch origin main >> "%LOG%" 2>&1
if errorlevel 1 (
  echo Gagal fetch. Cek internet / login GitHub.
  pause
  exit /b 1
)
git pull origin main --no-rebase --no-edit >> "%LOG%" 2>&1
if errorlevel 1 (
  echo.
  echo Gabung gagal atau ada konflik.
  echo Perbaiki file konflik, lalu di jendela ini:
  echo   git add .
  echo   git commit -m "Selesaikan konflik"
  echo   git push -u origin main
  echo Log: github-upload-terakhir.log
  pause
  exit /b 1
)

echo [5/5] Upload ke GitHub...
git push -u origin main >> "%LOG%" 2>&1
if errorlevel 1 (
  echo.
  echo Push ditolak ^(non-fast-forward^)? Jalankan PERBAIKI-PUSH.bat lalu bat ini lagi.
  echo Akun salah? GANTI-AKUN-GITHUB.bat
  echo Log: github-upload-terakhir.log
  pause
  exit /b 1
)

echo.
echo BERHASIL. Repo GitHub mutakhir.
echo   https://github.com/%REPO%
echo Berikutnya: double-click BUKA-CANVAS-UNTUK-SALIN.bat (lihat LANGKAH-GEMINI-SAJA.md)
echo Situs live: https://rashari342-eng.github.io/akal-kampung-studio/
echo.
pause
exit /b 0