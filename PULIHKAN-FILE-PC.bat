@echo off
cd /d "%~dp0"
title Pulihkan file dari cadangan Git (AMAN)
color 0E
echo.
echo ========================================
echo   PULIHKAN FILE AKAL KAMPUNG (v1)
echo   TIDAK menghapus folder — hanya restore
echo ========================================
echo.
echo Folder: %CD%
echo.
echo Tutup GitHub Desktop / VS Code di folder ini.
echo.
pause

if not exist ".git" (
  echo ERROR: Bukan repo Git. Buka folder akal-kampung-studio yang ada .git nya.
  goto SELESAI
)

echo [1/3] Lepas rebase / kunci tertinggal...
if exist ".git\index.lock" del /f /q ".git\index.lock"
git rebase --abort >nul 2>&1
if exist ".git\rebase-merge" rmdir /s /q ".git\rebase-merge"
if exist ".git\rebase-apply" rmdir /s /q ".git\rebase-apply"

echo [2/3] Kembalikan file dari commit cadangan di PC...
git reset --hard 4c7ba115fef131a4809b4f1570e22df30d200cb0
if errorlevel 1 (
  echo   - commit pertama gagal, coba cadangan kedua...
  git reset --hard b9df8d2c24a05b27cd654d0554798ce99c4f8aa8
)

echo [3/3] Cek hasil...
if exist "b\v3-kampung-3d\app.js" (
  echo.
  echo BERHASIL: b\v3-kampung-3d\ ada lagi.
) else (
  echo.
  echo PERINGATAN: v3 belum terlihat. Kirim foto isi folder ke chat.
)
if exist "SELESAIKAN-GITHUB.bat" (
  echo File SELESAIKAN-GITHUB.bat juga sudah kembali.
)

:SELESAI
echo.
echo Langkah berikutnya: jalankan SELESAIKAN-GITHUB.bat (versi baru, aman).
echo.
pause