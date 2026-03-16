# Setup Guide - Local Development

This guide walks you through setting up REVIT for local development.

---

## ✅ Prerequisites

Before starting, ensure you have:

### Required Software
- **Node.js** 18.0 or higher ([download](https://nodejs.org/))
- **npm** 9.0 or higher (comes with Node.js)
- **Git** ([download](https://git-scm.com/))
- **Expo CLI** (installed via npm, see below)

### For iOS Development (macOS only)
- **Xcode** 14.0 or higher
- **CocoaPods** (Ruby 2.7+)
- **iOS Simulator** (included with Xcode)

### For Android Development
- **Android Studio** with Android SDK
- **Android Emulator** or device with USB debugging enabled
- **Java Development Kit (JDK)** 11+

### For Web Development
- Any modern web browser (Chrome, Firefox, Safari, Edge)

---

## 📥 Installation

### 1. Clone the Repository
```bash
# Clone from remote
git clone https://github.com/yourusername/revit.git

# Navigate to project
cd REVIT
```

### 2. Install Expo CLI (Global)
```bash
# Install Expo CLI globally
npm install -g expo-cli

# Verify installation
expo --version
```

### 3. Install Project Dependencies
```bash
# Install all npm packages
npm install

# Verify installation
npm list --depth=0
```

### 4. Verify Environment
```bash
# Check Node version (should be 18+)
node --version

# Check npm version (should be 9+)
npm --version

# Check Expo version
expo --version

# Check TypeScript
npx tsc --version
```

---

## 🚀 Starting Development

### Development Server
```bash
# Start Expo development server
npm start

# This will open the Expo interface in terminal
# You'll see:
# ┌─────────────────────────────────────┐
# │ Expo DevTools                       │
# │ ┌─────────────────────────────────┐ │
# │ │ URL: exp://localhost:8081      │ │
# │ └─────────────────────────────────┘ │
# │ Press 's' to switch to development  │
# └─────────────────────────────────────┘
```

### Run on Different Platforms

#### iOS Simulator (macOS)
```bash
# Prerequisites:
# - Xcode installed
# - iOS Simulator available

npm run ios

# Or from dev server:
# Press 'i' when you see the Expo menu
```

#### Android Emulator
```bash
# Prerequisites:
# - Android Studio installed
# - Emulator configured and running

npm run android

# Or from dev server:
# Press 'a' when you see the Expo menu
```

#### Web Browser
```bash
npm run start-web

# Or from dev server:
# Press 'w' when you see the Expo menu

# Site will open at http://localhost:19006
```

#### Physical Device
```bash
# Prerequisites:
# - Expo Go app installed on your phone
# - Phone on same WiFi as computer

npm start

# Scan QR code with device camera (iOS)
# Or open Expo Go and scan QR code (both platforms)
```

---

## 🛠️ Development Commands

### Common Commands
```bash
# Start dev server (default - uses tunnel for external access)
npm start

# Start dev server for web only
npm run start-web

# Run on iOS simulator
npm run ios

# Run on Android emulator/device
npm run android

# Lint code (check for errors)
npm run lint

# Build for web (static files)
npm run build:web
```

### Environment Variables
Create `.env.local` file in project root:
```bash
# Optional: Configure custom API endpoints
EXPO_PUBLIC_API_URL=https://your-api.com
EXPO_PUBLIC_ENV=development
```

---

## 🔧 Environment Setup

### TypeScript
Already configured with strict mode:
```bash
# Check for TypeScript errors
npx tsc --noEmit

# In VS Code: Install "TypeScript" extension
```

### Code Formatting
```bash
# Using ESLint (included)
npm run lint -- --fix

# Format specific files
npm run lint src/components/HabitGrid.tsx -- --fix
```

### VS Code Setup (Recommended)

**Recommended Extensions:**
- **ES7+ React/Redux/React-Native snippets**
- **TypeScript** (built-in, enable it)
- **Prettier** (optional, for formatting)
- **Thunder Client** or **REST Client** (for API testing)

**Recommended Settings** (.vscode/settings.json):
```json
{
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

## 🐛 Troubleshooting

### "Cannot find module" Error
```bash
# Clear node_modules and reinstall
rm -rf node_modules
rm package-lock.json
npm install

# If still fails:
npm cache clean --force
npm install
```

### Port Already in Use
```bash
# Dev server runs on multiple ports (8081, 8082, etc)
# If stuck, kill existing process:

# On macOS/Linux:
lsof -ti:8081 | xargs kill -9

# On Windows (PowerShell):
Get-Process -Id (Get-NetTCPConnection -LocalPort 8081).OwningProcess | Stop-Process -Force
```

### TypeScript Errors in IDE
```bash
# Re-open VS Code or run:
npx tsc --noEmit

# If using VS Code, restart TypeScript server:
# Cmd+Shift+P (Mac) or Ctrl+Shift+P (Windows)
# Type: "TypeScript: Restart TS Server"
```

### Hot Reload Not Working
```bash
# Press 'r' in terminal to manual reload

# Full restart:
# 1. Press Ctrl+C in terminal
# 2. npm start
# 3. Wait for dev server to start
```

### Emulator Won't Start
```bash
# For Android:
# Open Android Studio > AVD Manager > Create/Start emulator

# For iOS:
# Open Xcode > Preferences > Locations
# Ensure Command Line Tools selected
# Then: xcode-select --install
```

---

## 📱 Device Testing

### iOS Physical Device
1. Install **Expo Go** from App Store
2. Ensure phone on same WiFi as computer
3. Run `npm start`
4. Open phone camera → Scan QR code → Open in Expo Go

### Android Physical Device
1. Enable Developer Mode: Settings > About > Tap Build Number 7x
2. Enable USB Debugging: Settings > Developer Options > USB Debugging
3. Connect via USB
4. Run `npm run android`
5. App should install and open automatically

---

## 🔍 Verification Checklist

After setup, verify everything works:

- [ ] `npm start` launches dev server without errors
- [ ] App opens in simulator/emulator/device
- [ ] Home tab displays correctly
- [ ] All 6 tabs accessible
- [ ] Habit grid renders
- [ ] No console errors (check terminal)
- [ ] No warnings in yellow box (top of app)
- [ ] Theme switching works (Settings tab)
- [ ] Navigation works (tap tabs, open menus)

---

## 📚 Next Steps

1. **Read the documentation:**
   - [Architecture Overview](../ARCHITECTURE.md)
   - [Project Structure](../FILE_INDEX.md)

2. **Explore the code:**
   - Start with `app/(tabs)/index.tsx` (Home screen)
   - Check `providers/AppProvider.tsx` (State management)

3. **Try making changes:**
   - Modify a component and see hot reload
   - Add a console.log to verify code path

4. **Read Contributing Guide:**
   - [Contributing](../../CONTRIBUTING.md)

---

## 🆘 Getting Help

### Debug Logs
```typescript
// In your code:
console.log('Value:', variable);
console.warn('Warning:', message);
console.error('Error details:', error);

// View in terminal where npm start is running
```

### Common Issues Docs
See [Debugging Guide](DEBUGGING.md) for more troubleshooting.

### Ask for Help
- Check [CONTRIBUTING.md](../../CONTRIBUTING.md)
- Open an issue on GitHub
- Ask in pull request comments

---

## 🎉 Ready to Code!

You're all set. Now:
1. Pick an issue or feature to work on
2. Create a feature branch (see [Contributing](../../CONTRIBUTING.md))
3. Write some code!
4. Test thoroughly
5. Submit a pull request

Happy coding! 🚀
