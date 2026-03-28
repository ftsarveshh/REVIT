import '@testing-library/jest-native/extend-expect';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  multiSet: jest.fn(() => Promise.resolve()),
  multiGet: jest.fn(() => Promise.resolve([])),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  clear: jest.fn(() => Promise.resolve()),
}));

// Mock Expo modules
jest.mock('expo-linking', () => ({
  useURL: () => null,
  addEventListener: () => ({ remove: () => {} }),
  getInitialURL: () => null,
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    navigate: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  }),
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
  useLocalSearchParams: () => ({}),
  Stack: { Screen: () => null },
}));

// Mock Expo Vector Icons
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: () => null,
  MaterialCommunityIcons: () => null,
  FontAwesome: () => null,
  FontAwesome5: () => null,
  Feather: () => null,
  AntDesign: () => null,
  Ionicons: () => null,
}));

// Mock nkzw create-context-hook
jest.mock('@nkzw/create-context-hook', () => ({}));

// Suppress console errors for tests
global.console = {
  ...console,
  error: jest.fn(),
  warn: jest.fn(),
};
