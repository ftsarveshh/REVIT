# Contributing to REVIT

Thank you for your interest in contributing to REVIT! This document provides guidelines for getting started with development.

---

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Development Setup](#development-setup)
3. [Code Style](#code-style)
4. [Component Guidelines](#component-guidelines)
5. [Testing](#testing)
6. [Git Workflow](#git-workflow)
7. [Submitting Changes](#submitting-changes)

---

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Git
- Basic React/React Native knowledge

### Understanding the Project
1. Read [README.md](README.md) for overview
2. Review [SYSTEM_OVERVIEW_ARCHITECTURE.md](SYSTEM_OVERVIEW_ARCHITECTURE.md) for architecture
3. Check [FILE_INDEX.md](FILE_INDEX.md) for project structure

---

## Development Setup

### 1. Clone & Install
```bash
git clone <repo>
cd REVIT
npm install
```

### 2. Start Development Server
```bash
npm start
```

### 3. Run on Device
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run start-web
```

### 4. Lint & Format
```bash
# Check code quality
npm run lint

# Format code (ESLint)
npm run lint -- --fix
```

---

## Code Style

### TypeScript
- ✅ Use strict mode (enabled by default)
- ✅ Add proper type annotations
- ✅ Avoid `any` types
- ✅ Use interfaces for component props

### Example
```typescript
interface HabitCardProps {
  habit: Habit;
  onPress: (habitId: string) => void;
  isSelected?: boolean;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  onPress,
  isSelected = false,
}) => {
  return (
    // Component JSX
  );
};
```

### Naming Conventions
- **Components**: PascalCase (`HabitCard.tsx`)
- **Functions**: camelCase (`calculateStreak()`)
- **Constants**: UPPER_SNAKE_CASE (`HABIT_COLORS`)
- **Files**: PascalCase for components, camelCase for utilities

### Styling
- Use NativeWind (Tailwind for React Native)
- Prefer utility classes over inline styles
- Use theme colors from `THEME_CONFIG` in AppProvider

```typescript
export const HabitCard = () => (
  <View className="bg-card rounded-lg p-4 shadow-sm">
    <Text className="text-text text-base font-semibold">
      Habit Name
    </Text>
  </View>
);
```

---

## Component Guidelines

### Structure
```typescript
// 1. Imports
import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

// 2. Type definitions
interface ComponentProps {
  prop1: string;
  prop2?: number;
  onPress: () => void;
}

// 3. Component declaration
export const MyComponent: React.FC<ComponentProps> = ({
  prop1,
  prop2,
  onPress,
}) => {
  // 4. Hooks
  const [state, setState] = useState('');

  // 5. Callbacks
  const handlePress = useCallback(() => {
    onPress();
  }, [onPress]);

  // 6. Render
  return (
    <TouchableOpacity onPress={handlePress}>
      <Text>{prop1}</Text>
    </TouchableOpacity>
  );
};
```

### Best Practices
- ✅ Use functional components with hooks
- ✅ Memoize components that accept callbacks: `React.memo(Component)`
- ✅ Use `useCallback` for event handlers
- ✅ Use `useMemo` for expensive calculations
- ✅ Extract complex logic to custom hooks
- ❌ Don't use inline arrow functions in render
- ❌ Don't create objects/arrays in render

---

## Testing

**Current Status:** No tests implemented yet.

### Planned Testing Strategy
1. **Unit Tests** - Component logic, utilities
2. **Integration Tests** - Component interactions
3. **E2E Tests** - User flows on real devices

**Contributing tests is highly encouraged!**

---

## Git Workflow

### Branch Naming
```
feature/description-of-feature
bugfix/description-of-bug
docs/description-of-docs
refactor/description-of-refactor
```

### Commit Messages
```
type: short description

Longer explanation if needed.
- Bullet point 1
- Bullet point 2

Fixes #issue-number
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`

### Example
```
feat: add note filtering by date range

- Implement dateRange parameter in getNotesByDateRange()
- Add filter UI in NotesViewModal
- Update tests

Fixes #42
```

### Pull Request Process
1. Create feature branch from `main`
2. Make changes with clear commits
3. Push to origin
4. Create PR with description
5. Address review feedback
6. Merge when approved

---

## Submitting Changes

### Before Submitting
- [ ] Code is formatted (`npm run lint -- --fix`)
- [ ] No TypeScript errors (`npm run lint`)
- [ ] Tested on iOS and Android
- [ ] Updated documentation if applicable
- [ ] Commits are clean and descriptive

### PR Description Template
```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Describe how you tested this change.

## Screenshots (if applicable)
Add screenshots or screen recordings.

## Related Issues
Fixes #issue-number

## Checklist
- [ ] Code follows project style guide
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No new warnings generated
```

---

## Development Tips

### Debugging
```bash
# Use React Native Debugger
# Download: https://github.com/jhen0409/react-native-debugger

# Or use console in terminal
console.log('Debug info:', variable);
```

### Hot Reload
- Changes auto-reload in development
- If not, press `r` in terminal to reload
- Full restart: `Ctrl+C` and `npm start` again

### Common Issues

**"Cannot find module"**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Type errors**
```bash
# Check TypeScript errors
npx tsc --noEmit
```

---

## Questions?

- 📖 Check [docs/](docs/) folder
- 💬 Ask in pull request comments
- 🐛 Open an issue with details

---

## Code of Conduct

- Be respectful and inclusive
- Focus on the code, not the person
- Help others learn
- Report issues constructively

---

**Thank you for contributing to REVIT! 🎉**
