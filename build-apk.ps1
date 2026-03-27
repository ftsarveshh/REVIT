#!/usr/bin/env pwsh

# REVIT Mobile App - APK Build Script
# This script builds an Android APK for direct mobile installation

Write-Host "================================" -ForegroundColor Cyan
Write-Host "REVIT Mobile App - APK Builder" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$ProjectPath = "c:\Users\User\Desktop\app"
$IsLoggedIn = $false

# Check if already logged into Expo
Write-Host "[1/3] Checking Expo login status..." -ForegroundColor Yellow
$ExpoDirs = @("$env:USERPROFILE\.expo", "$env:USERPROFILE\.eas")
foreach ($dir in $ExpoDirs) {
    if (Test-Path $dir) {
        $IsLoggedIn = $true
        break
    }
}

if ($IsLoggedIn) {
    Write-Host "✓ Already logged into Expo" -ForegroundColor Green
} else {
    Write-Host "✗ Not logged into Expo - logging in now..." -ForegroundColor Red
    Write-Host ""
    Write-Host "You'll need to authenticate with Expo:"
    Write-Host "  Email: sarveshshinde1717 (or your email)"
    Write-Host ""
    
    cd $ProjectPath
    npx expo login
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Login failed. Please try again or check your internet connection." -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "[2/3] Building APK using Expo Cloud Build..." -ForegroundColor Yellow
Write-Host "This will take 5-15 minutes. Please wait..." -ForegroundColor Cyan
Write-Host ""

cd $ProjectPath

# Build APK with Expo
npx eas build --platform android --wait

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "================================" -ForegroundColor Green
    Write-Host "✓ BUILD SUCCESSFUL!" -ForegroundColor Green
    Write-Host "================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "[3/3] Your APK is ready!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Download the APK from the link above"
    Write-Host "2. Transfer to your phone (email, USB, cloud storage)"
    Write-Host "3. Open Downloads on your phone"
    Write-Host "4. Tap the APK file to install"
    Write-Host "5. Allow installation from 'Unknown Sources' if prompted"
    Write-Host ""
    Write-Host "✓ Build complete! Check your Expo dashboard for download link." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ BUILD FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Yellow
    Write-Host "1. Check internet connection"
    Write-Host "2. Verify Expo account is valid"
    Write-Host "3. Check app.json for valid configuration"
    Write-Host "4. See BUILD_APK.md for more details"
    Write-Host ""
    exit 1
}
