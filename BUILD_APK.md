# Build APK for Direct Mobile Installation

## Quickest Method: Expo Cloud Build (Recommended)

### Step 1: Login to Expo Account
```powershell
cd c:\Users\User\Desktop\app
npx expo login
```
- Email: sarveshshinde1717 (or use your email)
- Password: (enter your password)

### Step 2: Build APK
```powershell
npx eas build --platform android --wait
```
- This creates an APK file in Expo's cloud
- Download link will be provided after build completes (~5-10 minutes)
- You'll get a `.apk` file ready to install on your phone

### Step 3: Install on Phone
1. Download the APK file to your phone
2. Open File Manager
3. Navigate to Downloads folder
4. Tap the APK file
5. Allow installation from unknown sources if prompted
6. Tap "Install"

---

## Alternative: Local Build (if Cloud Build doesn't work)

### Prerequisites
- Node.js installed
- Android SDK installed (you have it at `C:\Users\User\AppData\Local\Android\Sdk`)
- Java JDK installed

### Steps
```powershell
cd c:\Users\User\Desktop\app

# Clean install
npm install --legacy-peer-deps
npm install expo-cli -g

# Build APK locally
npx expo build:android -t apk --no-publish
```

The APK will be ready in ~30-45 minutes and will be downloaded automatically.

---

## Step-by-Step for Cloud Build

1. **Sign Up/Login to Expo**
   - Go to https://expo.dev (create account if needed)
   - Or use: `npx expo login`

2. **Build Command**
   ```powershell
   npx eas build --platform android --wait
   ```

3. **Monitor Progress**
   - Build will run on Expo servers
   - Status shown in terminal
   - Takes 5-15 minutes typically

4. **Download APK**
   - Copy download link from terminal when complete
   - Or check: https://expo.dev/dashboard

5. **Transfer to Phone**
   - Email yourself the link
   - Use cloud storage (Google Drive, OneDrive, etc.)
   - Transfer via USB cable using file explorer

6. **Install on Phone**
   - Tap downloaded APK
   - Confirm unknown source installation
   - Done!

---

## Troubleshooting

**Issue: "expo" not found**
```powershell
npm install expo -g
```

**Issue: Build fails**
- Check phone storage (need ~200MB free)
- Ensure internet connection is stable
- Clear app cache: Settings → Apps → YourApp → Storage → Clear Cache

**Issue: Installation fails**
- Settings → Security → Allow installation from unknown sources
- Uninstall previous version first
- Try different file transfer method
