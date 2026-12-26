@echo off
cd /d "%~dp0"
title Push git push origin main

where git >nul 2>&1
if errorlevel 1 (
  echo Pasang Git for Windows dulu: https://git-scm.com/download/win
  pause
  exit /b 1
)

git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/rashari342-eng/akal-kampung-studio.git

git branch -M main 2>nul
git push -u origin main
pause