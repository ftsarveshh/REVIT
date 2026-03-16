# REVIT Documentation

**Welcome to the REVIT documentation!**

This folder contains comprehensive guides for understanding, developing, and deploying the REVIT mobile application.

---

## 📚 Getting Started

### For New Developers
1. **[Setup Guide](guides/SETUP.md)** - How to set up your development environment
2. **[Architecture](ARCHITECTURE.md)** - System design and how everything connects
3. **[File Index](FILE_INDEX.md)** - Complete file structure and references

### For Feature Implementation
1. **[Features](FEATURES.md)** - What features are implemented and how they work
2. **[Contributing](../CONTRIBUTING.md)** - Development guidelines and standards

### For Deployment
1. **[Deployment Guide](guides/DEPLOY.md)** - How to build and publish the app
2. **[Performance Guide](PERFORMANCE.md)** - Optimization and performance tips

---

## 📖 Documentation Structure

### Root Level Docs
- **[Architecture](ARCHITECTURE.md)** - Complete system architecture and design patterns
- **[Features](FEATURES.md)** - Detailed feature descriptions and implementations
- **[File Index](FILE_INDEX.md)** - Project structure and file layout
- **[Performance](PERFORMANCE.md)** - Performance considerations and optimizations

### Guides (`/guides/`)
- **[Setup Guide](guides/SETUP.md)** - Development environment setup
- **[Deployment Guide](guides/DEPLOY.md)** - Production deployment process
- **[Debugging Guide](guides/DEBUGGING.md)** - Troubleshooting and debugging tips

### Archived Documentation (`/archived/`)
Previous iteration documentation kept for reference. Most content superseded by current implementation.

---

## 🎯 Find What You Need

### "How do I...?"

**...set up the development environment?**  
→ [Setup Guide](guides/SETUP.md)

**...understand the code structure?**  
→ [File Index](FILE_INDEX.md)

**...add a new feature?**  
→ [Contributing](../CONTRIBUTING.md) + [Architecture](ARCHITECTURE.md)

**...deploy to App Stores?**  
→ [Deployment Guide](guides/DEPLOY.md)

**...fix a bug or debug an issue?**  
→ [Debugging Guide](guides/DEBUGGING.md)

**...understand how a feature works?**  
→ [Features](FEATURES.md)

**...optimize component performance?**  
→ [Performance Guide](PERFORMANCE.md)

---

## 🔑 Key Concepts

### State Management
The app uses a centralized `AppProvider` context that manages all state:
- Habits, habit logs, and streaks
- Transactions, budgets, and financial data
- Food logs and calorie tracking
- Sleep sessions and sleep tracking
- Notes and daily journals
- User profile and settings

See [Architecture](ARCHITECTURE.md) for detailed data flow.

### Component Architecture
```
Components are organized in two locations:
- /components/         → Root-level reusable components
- /src/components/     → App-specific UI components

All follow React best practices with hooks, memoization, and proper typing.
```

### Data Storage
Currently uses AsyncStorage (device-local JSON). Ready for WatermelonDB migration.

---

## 🚀 Quick Links

| Task | Document |
|------|----------|
| First time setup | [Setup Guide](guides/SETUP.md) |
| Understand architecture | [Architecture](ARCHITECTURE.md) |
| See project structure | [File Index](FILE_INDEX.md) |
| Learn features | [Features](FEATURES.md) |
| Deploy app | [Deployment Guide](guides/DEPLOY.md) |
| Debug issues | [Debugging Guide](guides/DEBUGGING.md) |
| Improve performance | [Performance Guide](PERFORMANCE.md) |
| Contribute code | [Contributing](../CONTRIBUTING.md) |

---

## 📊 Project Stats

- **Total Components**: 19
- **Total Repositories**: 8
- **Total Utilities**: 7
- **TypeScript Coverage**: 100%
- **Lines of Code**: ~3,500 (production code)

---

## 💡 Tips

- **Code is the best documentation** - Many implementations are self-explanatory
- **Check comments** - Complex logic has inline comments
- **Search for examples** - Look at existing components for patterns
- **Ask questions** - See [Contributing](../CONTRIBUTING.md) for support

---

## 🔄 Documentation Updates

This documentation is maintained alongside the code. If you find:
- ❌ **Outdated information** - Please report it
- 🤔 **Unclear sections** - Please ask for clarification
- ✨ **Missing information** - Please contribute!

See [Contributing](../CONTRIBUTING.md) for how to improve documentation.

---

## 📝 Document Versions

| Document | Last Updated | Status |
|----------|-------------|--------|
| Architecture | March 2026 | Current |
| Features | March 2026 | Current |
| Setup Guide | March 2026 | Current |
| Deployment Guide | March 2026 | Current |
| File Index | March 2026 | Current |
| Performance Guide | March 2026 | Current |

---

**Happy coding! 🎉**

For the latest information, check the main [README.md](../README.md).
