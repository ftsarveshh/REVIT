# Deployment Guide

Complete guide for building and deploying REVIT to App Stores.

---

## ✅ Pre-Deployment Checklist

Before deploying, ensure all of these are complete:

### Code Quality
- [ ] No TypeScript errors: `npm run lint`
- [ ] No console warnings or errors
- [ ] All tests passing (when tests are implemented)
- [ ] Code reviewed and approved
- [ ] No hardcoded secrets or API keys

### Testing
- [ ] Tested on iOS device (real device or simulator)
- [ ] Tested on Android device (real device or emulator)
- [ ] Tested on multiple screen sizes (SE, regular, Max)
- [ ] All features working:
  - [ ] All tabs accessible
  - [ ] Navigation working
  - [ ] Data persists on device
  - [ ] Theme switching works
  - [ ] Settings apply correctly

### App Configuration
- [ ] Version updated in `app.json`
- [ ] App name correct in `app.json`
- [ ] App icon added to `assets/images/`
- [ ] Splash screen image added
- [ ] App description finalized
- [ ] Build number incremented

### Documentation
- [ ] README.md updated
- [ ] Screenshots prepared (for App Store)
- [ ] Release notes written
- [ ] Privacy policy ready (URL or text)
- [ ] Terms of Service ready (if applicable)

### Infrastructure
- [ ] Sentry/error tracking configured (optional but recommended)
- [ ] Analytics configured (optional)
- [ ] Backend API ready (if applicable)
- [ ] Production API endpoints configured

---

## 🏗️ Build Setup

### 1. Install EAS CLI

EAS (Expo Application Services) handles building and deploying:

```bash
# Install EAS CLI (one-time setup)
npm install -g eas-cli

# Verify installation
eas --version

# Log in to Expo account
eas login
```

### 2. Configure Your Project

Initialize EAS in your project:

```bash
# This creates eas.json with build configuration
eas build:configure

# You'll be prompted to choose platforms
# Select both iOS and Android
```

### 3. Update app.json

Ensure all required fields are set:

```json
{
  "expo": {
    "name": "REVIT",
    "slug": "revit-app",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/app-icon.png",
    "splash": {
      "image": "./assets/images/splash-icon.png",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "bundleIdentifier": "com.yourcompany.revit",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourcompany.revit",
      "versionCode": 1
    }
  }
}
```

---

## 📱 Native Configuration

### iOS Configuration

**1. Apple Developer Account**
- Sign up at [developer.apple.com](https://developer.apple.com)
- Pay annual membership ($99)
- Create App ID and provisioning profiles

**2. Configure Bundle ID**
```json
// In app.json
"ios": {
  "bundleIdentifier": "com.yourcompany.revit"
}
```

**3. Launch Screen & Icons**
- App Icon: 1024×1024px (all iOS sizes derived from this)
- Launch Screen: See Expo documentation

### Android Configuration

**1. Google Play Account**
- Sign up at [play.google.com](https://play.google.com)
- One-time setup fee ($25)
- Create app listing

**2. Configure Package Name**
```json
// In app.json
"android": {
  "package": "com.yourcompany.revit"
}
```

**3. Generate Upload Key**
```bash
# Create a keystore for signing APK
keytool -genkey -v -keystore ~/revit-upload-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias revit-key

# Store this securely - you'll need it for every update!
```

---

## 🔨 Building

### Build for Both Platforms

```bash
# Build for iOS and Android simultaneously
eas build --platform all

# Build for specific platform:
eas build --platform ios
eas build --platform android

# Monitor build progress
# Status shown in terminal
# Completed builds available at https://expo.dev
```

Build time: ~15 minutes per platform

### Preview Builds (Testing)

```bash
# Create a testable build without publishing
eas build --platform all --profile preview

# This creates an APK (Android) or IPA (iOS)
# that can be tested before submission
```

### Production Builds

```bash
# Create production builds for App Store submission
eas build --platform ios --profile production
eas build --platform android --profile production
```

---

## 📤 Publishing to App Stores

### iOS App Store

**1. Create App Store Connect Record**
- Go to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
- Create new app
- Fill in app details (name, description, categories)

**2. Build Requirements**
- TestFlight build needed first
- Fill in app information on App Store Connect
- Add privacy policy (required)
- Add screenshots (5-6 per screen size)
- Add preview video (optional but recommended)

**3. Submit Build**
```bash
# Build for App Store
eas build --platform ios --profile production

# Your build automatically uploads to TestFlight
# Monitor at appstoreconnect.apple.com

# Test the TestFlight version thoroughly
# Then submit to App Review from App Store Connect
```

**4. App Review**
- typically takes 24-48 hours
- Apple reviews for compliance
- If rejected, fix issues and resubmit

### Android Play Store

**1. Create Play Console Entry**
- Go to [play.google.com/console](https://play.google.com/console)
- Create app listing
- Fill in app details

**2. Build Requirements**
- Play Store requires signed APK
- Add privacy policy (required)
- Add screenshots (4-6 required)
- Add app description and features

**3. Internal Testing**
```bash
# Build APK for testing
eas build --platform android --profile preview

# Test the APK on real Android device
# Verify all features work
```

**4. Closed Testing**
```bash
# Upload to internal testing track
eas submit --platform android --latest

# Test with small group of users
# Gather feedback
```

**5. Production Release**
```bash
# Build production version
eas build --platform android --profile production

# Submit to Play Store
eas submit --platform android --latest

# Gradual rollout (optional):
# Start with 10%, then 50%, then 100%
# Monitor crash reports and feedback
```

**6. App Review**
- Usually approved in 2-4 hours (much faster than iOS)
- Can start serving users immediately upon approval

---

## 🚀 Automated Deployment

### Using GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to App Stores

on:
  release:
    types: [published]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build
        run: |
          npm install
          eas build --platform all --profile production
      
      - name: Submit
        run: |
          eas submit --platform all
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
```

---

## 📊 Post-Deployment

### Monitor Performance
```bash
# View analytics for your app
eas analytics

# Monitor crash reports and performance
# (Requires Sentry or similar integration)
```

### Update App

When you've made changes:

```bash
# Update version in app.json
# Commit changes
# Create new build

npm version patch  # or minor/major

eas build --platform all --profile production

eas submit --platform all
```

### Tracking Updates
- **iOS**: Updates available ~hours after approval
- **Android**: Updates available immediately for gradual rollout

---

## 🔒 Security Considerations

### Before Production Launch
- [ ] Remove all console.logs
- [ ] Remove hardcoded test data
- [ ] Ensure no API keys in code (use environment variables)
- [ ] Implement error reporting (Sentry, Bugsnag)
- [ ] Add user privacy controls
- [ ] Comply with GDPR/CCPA if applicable
- [ ] Implement data encryption for sensitive info
- [ ] Add app signing/certificate pinning
- [ ] Test on physical devices (not just emulators)

### Credentials Management
```bash
# NEVER commit secrets
# Use environment variables:

export EXPO_TOKEN="your-token"

# Or use .env file (add to .gitignore):
EXPO_TOKEN=your-token
APPLE_DEVELOPER_USERNAME=you@company.com
APPLE_DEVELOPER_PASSWORD=secret
```

---

## 📋 Troubleshooting

### Build Fails
```bash
# Check logs
eas build --platform ios --logs

# Clear build cache
eas build:cache --clear

# Retry build
eas build --platform ios
```

### App Rejected from App Store
- **Common reasons:**
  - Missing privacy policy
  - Crashes on devices
  - Requires health/fitness disclosure
  - Incomplete app information

- **Solution:**
  - Fix issues
  - Update version in app.json
  - Rebuild
  - Resubmit

### Wrong Version Deployed
```bash
# Check app.json version
cat app.json | grep version

# Update version
# Rebuild
# Redeploy
```

---

## 📚 References

- [Expo Build Documentation](https://docs.expo.dev/build/introduction/)
- [Expo Submit Documentation](https://docs.expo.dev/submit/introduction/)
- [Apple App Store Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Store Console Help](https://support.google.com/googleplay/android-developer/)

---

## 🎉 Deployment Checklist (Final)

Before hitting "Submit":

- [ ] All tests passing
- [ ] Tested on real devices
- [ ] App doesn't crash
- [ ] All features working
- [ ] No console errors
- [ ] Version bumped
- [ ] Release notes written
- [ ] Screenshots added
- [ ] Privacy policy added
- [ ] Build successful
- [ ] TestFlight testing complete (iOS)
- [ ] Ready for launch!

---

**Congratulations on deploying REVIT! 🎉**

Monitor your app's performance and user feedback. Be ready to:
- Fix bugs quickly
- Respond to user feedback
- Roll out updates regularly
- Monitor crash reports
