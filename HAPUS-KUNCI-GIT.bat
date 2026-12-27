@echo off
cd /d "%~dp0"
title Hapus kunci Git saja (tanpa ganti file proyek)
echo.
echo Folder: %CD%
echo Hanya menghapus index.lock dan folder rebase tertinggal.
echo TIDAK checkout main — file proyek tidak disentuh.
echo Tutup GitHub Desktop / VS Code jika bisa.
echo.
pause
if exist ".git\index.lock" (
  del /f /q ".git\index.lock"
  echo OK: index.lock dihapus.
) else echo Tidak ada index.lock.
git rebase --abort >nul 2>&1
if exist ".git\rebase-merge" (
  rmdir /s /q ".git\rebase-merge"
  echo OK: rebase-merge dihapus.
)
if exist ".git\rebase-apply" rmdir /s /q ".git\rebase-apply"
echo.
echo Selesai. Jalankan PERBAIKI-PUSH.bat atau SELESAIKAN-GITHUB.bat
pause