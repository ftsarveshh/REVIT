#!/usr/bin/env pwsh
# Build Android APK using Expo Cloud Build

Write-Host ""
Write-Host "===========================" -ForegroundColor Cyan
Write-Host " REVIT - APK Cloud Builder" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Starting cloud build..." -ForegroundColor Yellow
Write-Host "This will take 5-15 minutes." -ForegroundColor Yellow
Write-Host ""

cd c:\Users\User\Desktop\app
npx eas build --platform android

Write-Host ""
Write-Host "===========================" -ForegroundColor Green
Write-Host "Build process completed!" -ForegroundColor Green
Write-Host "===========================" -ForegroundColor Green
Write-Host ""
Write-Host "Check above for your APK download link" -ForegroundColor Cyan
Write-Host "Or visit: https://expo.dev/dashboard" -ForegroundColor Cyan
Write-Host ""
