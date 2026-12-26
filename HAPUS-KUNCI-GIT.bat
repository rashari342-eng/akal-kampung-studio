@echo off
cd /d "%~dp0"
title Hapus kunci Git - Akal Kampung Studio
echo.
echo Hanya menghapus kunci tertinggal ^(aman jika tidak ada Git yang sedang jalan^).
echo Tutup dulu GitHub Desktop / VS Code jika bisa.
echo.
pause
if exist ".git\index.lock" (
  del /f /q ".git\index.lock"
  echo OK: index.lock dihapus.
) else (
  echo Tidak ada index.lock.
)
git rebase --abort >nul 2>&1
echo Selesai. Jalankan SELESAIKAN-GITHUB.bat
pause