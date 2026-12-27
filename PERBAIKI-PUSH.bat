@echo off
cd /d "%~dp0"
title Perbaiki push non-fast-forward / detached HEAD
set LOG=%~dp0github-upload-terakhir.log

if /i not "%~1"=="internal" (
  cmd /k "%~f0" internal
  exit /b
)

echo.
echo ========================================
echo   PERBAIKI PUSH (sekali jalan)
echo   Folder: %CD%
echo ========================================
echo.
echo Memperbaiki: HEAD terlepas + main tertinggal dari GitHub.
echo.
pause

if not exist ".git" (
  echo Bukan folder repo Git.
  echo Buka folder: E:\A1STUDIRILIS\akal-kampung-studio
  pause
  exit /b 1
)

if exist ".git\index.lock" del /f /q ".git\index.lock"
git rebase --abort >nul 2>&1
if exist ".git\rebase-merge" rmdir /s /q ".git\rebase-merge"

echo [1/4] Cabang main = commit yang sedang kamu kerjakan...
git branch -f main HEAD >> "%LOG%" 2>&1
git checkout main >> "%LOG%" 2>&1
if errorlevel 1 (
  echo checkout gagal. Lihat github-upload-terakhir.log
  pause
  exit /b 1
)
echo   OK — tidak lagi detached HEAD.

echo [2/4] Fetch dari GitHub...
git fetch origin main
if errorlevel 1 (
  echo Gagal fetch.
  pause
  exit /b 1
)

echo [3/4] Gabung ^(merge^) commit GitHub ke main...
git pull origin main --no-rebase --no-edit >> "%LOG%" 2>&1
if errorlevel 1 (
  echo Konflik — selesaikan file, lalu: git add . ^&^& git commit ^&^& git push -u origin main
  pause
  exit /b 1
)

echo [4/4] Push...
git push -u origin main
if errorlevel 1 (
  echo Push masih gagal — screenshot jendela ini ke chat.
  pause
  exit /b 1
)

echo.
echo BERHASIL push ke https://github.com/rashari342-eng/akal-kampung-studio
echo.
pause