#!/usr/bin/env pwsh

# REVIT Mobile App - Quick Launch with Expo Go

Write-Host ""
Write-Host "╔════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║ REVIT - Launch on Phone with Expo Go ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$ProjectPath = "c:\Users\User\Desktop\app"

Write-Host "[1/4] Checking project..." -ForegroundColor Yellow
if (Test-Path "$ProjectPath\package.json") {
    Write-Host "✓ Project found" -ForegroundColor Green
} else {
    Write-Host "✗ Project not found at $ProjectPath" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[2/4] Installing dependencies..." -ForegroundColor Yellow
cd $ProjectPath
npm install expo --save 2>&1 | Select-Object -Last 3

Write-Host ""
Write-Host "[3/4] Preparing to launch..." -ForegroundColor Yellow
Write-Host "Make sure:" -ForegroundColor Cyan
Write-Host "  1. Phone is on same WiFi network" -ForegroundColor Cyan
Write-Host "  2. Expo Go app is installed from Play Store" -ForegroundColor Cyan
Write-Host ""

Write-Host "[4/4] Launching Expo development server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "When you see the QR code:" -ForegroundColor Green
Write-Host "  1. Open Expo Go on your phone" -ForegroundColor Green
Write-Host "  2. Tap 'Scan QR code'" -ForegroundColor Green
Write-Host "  3. Point camera at terminal" -ForegroundColor Green
Write-Host "  4. App loads instantly!" -ForegroundColor Green
Write-Host ""
Write-Host "════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

npx expo start
