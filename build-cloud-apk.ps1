#!/usr/bin/env pwsh

# REVIT Mobile App - Cloud APK Build Script
# Builds APK using Expo Cloud Build (requires internet and Expo account)

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  REVIT Mobile App - APK Cloud Builder  " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check internet connection
Write-Host "Checking internet connection..." -ForegroundColor Yellow
try {
    $null = Test-Connection 8.8.8.8 -Count 1 -ErrorAction Stop
    Write-Host "✓ Internet connection OK" -ForegroundColor Green
} catch {
    Write-Host "✗ No internet connection. Cloud build requires internet." -ForegroundColor Red
    exit 1
}

$ProjectPath = "c:\Users\User\Desktop\app"

# Step 1: Check Expo CLI
Write-Host ""
Write-Host "[STEP 1] Verifying Expo CLI..." -ForegroundColor Yellow

try {
    $null = npx expo --version 2>&1 | Select-Object -First 1
    Write-Host "✓ Expo CLI available" -ForegroundColor Green
} catch {
    Write-Host "✗ Installing Expo CLI..." -ForegroundColor Yellow
    npm install -g expo-cli
}

# Step 2: Check login status
Write-Host ""
Write-Host "[STEP 2] Checking Expo account login..." -ForegroundColor Yellow

$ExpoTokens = @(
    "$env:USERPROFILE\.expo\credentials.json",
    "$env:USERPROFILE\.eas\credentials.json"
)

$IsLoggedIn = $false
foreach ($tokenFile in $ExpoTokens) {
    if (Test-Path $tokenFile) {
        Write-Host "✓ Expo credentials found" -ForegroundColor Green
        $IsLoggedIn = $true
        break
    }
}

if (-not $IsLoggedIn) {
    Write-Host "⚠ Not logged into Expo. Starting login process..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "You need an Expo account to build APKs." -ForegroundColor Cyan
    Write-Host "Visit: https://expo.dev to create an account if needed" -ForegroundColor Cyan
    Write-Host ""
    
    cd $ProjectPath
    
    # Try to login
    Write-Host "Running: npx eas build --platform android" -ForegroundColor Gray
    Write-Host "This will prompt you to login if needed..." -ForegroundColor Gray
    Write-Host ""
    
} else {
    Write-Host ""
    Write-Host "[STEP 3] Starting cloud build..." -ForegroundColor Yellow
    cd $ProjectPath
}

# Step 3: Run the build
Write-Host ""
Write-Host "Building Android APK on Expo servers..." -ForegroundColor Cyan
Write-Host "This will take 5-15 minutes. Please wait..." -ForegroundColor Cyan
Write-Host ""

npx eas build --platform android

Write-Host ""
if ($LASTEXITCODE -eq 0) {
    Write-Host "✓✓✓ BUILD SUCCESSFUL! ✓✓✓" -ForegroundColor Green
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host "Your APK is ready to download!" -ForegroundColor Green
    Write-Host "=========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "📱 NEXT STEPS:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Find the download link in the output above"
    Write-Host "   OR go to: https://expo.dev/dashboard"
    Write-Host ""
    Write-Host "2. Download the APK file to your computer"
    Write-Host ""
    Write-Host "3. Transfer APK to your phone using ONE of these methods:"
    Write-Host "   📧 Email it to yourself"
    Write-Host "   ☁️  Google Drive / OneDrive / Dropbox"
    Write-Host "   📱 USB cable (copy to phone storage)"
    Write-Host "   🌐 Telegram / WhatsApp to yourself"
    Write-Host ""
    Write-Host "4. On your phone:"
    Write-Host "   - Open File Manager"
    Write-Host "   - Go to Downloads (or where you saved it)"
    Write-Host "   - Tap the APK file"
    Write-Host "   - If prompted, allow 'Installation from Unknown Sources'"
    Write-Host "   - Tap 'Install'"
    Write-Host ""
    Write-Host "5. Done! Open the app from your home screen"
    Write-Host ""
    Write-Host "=========================================" -ForegroundColor Green
    
} else {
    Write-Host "❌ BUILD FAILED" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common issues:" -ForegroundColor Yellow
    Write-Host "- Not logged into Expo account"
    Write-Host "- Invalid app.json configuration"
    Write-Host "- Internet connection issues"
    Write-Host "- Missing or invalid Firebase configuration"
    Write-Host ""
    Write-Host "Try these:" -ForegroundColor Cyan
    Write-Host "npx eas logout"
    Write-Host "npx eas login  # Login again"
    Write-Host "npx eas build --platform android --wait"
    Write-Host ""
}

Write-Host ""
