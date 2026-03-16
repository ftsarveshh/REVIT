import React, { useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import {
  MapPin,
  Apple,
  Home,
  Wallet,
  CheckSquare,
  User,
  ArrowLeft,
  Navigation,
  Flag,
  Compass,
  Settings,
  Camera,
  BarChart3,
  PieChart,
  CreditCard,
  TrendingDown,
  Target,
  Zap,
  Lightbulb,
  Trophy,
  Moon,
  FileText,
} from 'lucide-react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTerritoryAnimation } from '@/src/providers/TerritoryAnimationProvider';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface TabItem {
  name: string;
  label: string;
  icon: any;
}

// Territory is always fixed at position 0 - never animates or changes
const TERRITORY_TAB: TabItem = { name: 'territory', label: 'Territory', icon: MapPin };

// Calories is always fixed at position 1 - never animates or changes (except when Territory expands)
const CALORIES_TAB: TabItem = { name: 'calories', label: 'Calories', icon: Apple };

// These 3 items are in the middle (positions 2-4) when collapsed - they animate out when any menu expands
const COLLAPSED_MIDDLE_ITEMS: TabItem[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'money', label: 'Money', icon: Wallet },
  { name: 'habits', label: 'Habits', icon: CheckSquare },
];

// When Territory expands: Territory stays fixed at 0, Calories hides/animates out, positions 1-5 show Territory menu
const TERRITORY_EXPANDED_ITEMS: TabItem[] = [
  { name: 'terr-nav', label: 'Navigation', icon: Navigation },
  { name: 'terr-terr', label: 'Territories', icon: Flag },
  { name: 'terr-comp', label: 'Compass', icon: Compass },
  { name: 'terr-sett', label: 'Settings', icon: Settings },
  { name: 'terr-back', label: 'Back', icon: ArrowLeft },
];

// When Calories expands: Territory animates out/replaced by AI Camera, Calories stays at position 1 (fixed but with toggle), positions 2-5 show Calories menu
// This array has 5 items: AI Camera takes position 0, then Option3-5 at 2-4, Back at 5
const CALORIES_EXPANDED_ITEMS: TabItem[] = [
  { name: 'cal-ai', label: 'AI Camera', icon: Camera },
  { name: 'cal-opt3', label: 'Option 3', icon: Flag },
  { name: 'cal-opt4', label: 'Option 4', icon: Compass },
  { name: 'cal-opt5', label: 'Option 5', icon: Wallet },
  { name: 'cal-back', label: 'Back', icon: ArrowLeft },
];

// When Money expands: Everything hides except Money menu
// Money is at position 3 when collapsed: Analysis (0), Budget (1), Transactions (2), Money (3 - fixed), Spendings (4), Back (5)
const MONEY_EXPANDED_ITEMS: TabItem[] = [
  { name: 'money-analysis', label: 'Analysis', icon: BarChart3 },
  { name: 'money-budget', label: 'Budget', icon: PieChart },
  { name: 'money-trans', label: 'Transactions', icon: CreditCard },
  { name: 'money-spend', label: 'Spendings', icon: TrendingDown },
  { name: 'money-back', label: 'Back', icon: ArrowLeft },
];

// When Habits expands: Everything hides except Habits menu
// Habits is at position 4 when collapsed: Option1 (0), Option2 (1), Option3 (2), Option4 (3), Habits (4 - fixed), Back (5)
const HABITS_EXPANDED_ITEMS: TabItem[] = [
  { name: 'habits-opt1', label: 'Option 1', icon: Target },
  { name: 'habits-opt2', label: 'Option 2', icon: Zap },
  { name: 'habits-opt3', label: 'Option 3', icon: Lightbulb },
  { name: 'habits-opt4', label: 'Option 4', icon: Trophy },
  { name: 'habits-back', label: 'Back', icon: ArrowLeft },
];

// When Home expands: Everything hides except Home menu
// Home is at position 2 when collapsed: Profile (0), Dashboard (1), Home (2 - fixed), Sleep Tracker (3), Notes (4), Back (5)
const HOME_EXPANDED_ITEMS: TabItem[] = [
  { name: 'home-profile', label: 'Profile', icon: User },
  { name: 'home-dashboard', label: 'Dashboard', icon: BarChart3 },
  { name: 'home-sleep', label: 'Sleep Tracker', icon: Moon },
  { name: 'home-notes', label: 'Notes', icon: FileText },
  { name: 'home-back', label: 'Back', icon: ArrowLeft },
];

type AnimationType = 'territory' | 'calories' | 'index' | 'money' | 'habits' | 'profile';

export function AnimatedTabBar(props: BottomTabBarProps) {
  const { state, navigation } = props;
  const { theme } = useApp();
  const { menuState, toggleTerritoryExpansion, toggleCaloriesExpansion, toggleMoneyExpansion, toggleHabitsExpansion, toggleHomeExpansion, collapseMenu } =
    useTerritoryAnimation();

  const currentTheme = THEME_CONFIG[theme];
  const isAnimating = useRef(false);

  // Animation values for Territory expanded items (5 items at positions 1-5)
  const territoryExpandedOpacityValues = useRef(
    TERRITORY_EXPANDED_ITEMS.map(() => new Animated.Value(0))
  ).current;
  const territoryExpandedTranslateYValues = useRef(
    TERRITORY_EXPANDED_ITEMS.map(() => new Animated.Value(40))
  ).current;

  // Animation values for middle items when not Territory expanded (4 items at positions 2-5 or 1-4 if collapsed)
  const middleItemOpacityValues = useRef(
    COLLAPSED_MIDDLE_ITEMS.map(() => new Animated.Value(1))
  ).current;
  const middleItemTranslateYValues = useRef(
    COLLAPSED_MIDDLE_ITEMS.map(() => new Animated.Value(0))
  ).current;

  // Animation value for Territory button when it needs to animate out (for when Calories expands)
  const territoryAnimOutOpacityValue = useRef(new Animated.Value(1)).current;
  const territoryAnimOutTranslateYValue = useRef(new Animated.Value(0)).current;

  // Animation values for Calories expanded items (5 items: AI Camera at 0, Option3-5 at 2-4, Back at 5)
  const caloriesExpandedOpacityValues = useRef(
    CALORIES_EXPANDED_ITEMS.map(() => new Animated.Value(0))
  ).current;
  const caloriesExpandedTranslateYValues = useRef(
    CALORIES_EXPANDED_ITEMS.map(() => new Animated.Value(40))
  ).current;

  // Animation values for Calories button (position 1) when it needs to animate with other siblings
  const caloriesAnimOpacityValue = useRef(new Animated.Value(1)).current;
  const caloriesAnimTranslateYValue = useRef(new Animated.Value(0)).current;

  // Animation values for Money expanded items (5 items: Analysis (0), Budget (1), Transactions (2), Spendings (3), Back (4))
  const moneyExpandedOpacityValues = useRef(
    MONEY_EXPANDED_ITEMS.map(() => new Animated.Value(0))
  ).current;
  const moneyExpandedTranslateYValues = useRef(
    MONEY_EXPANDED_ITEMS.map(() => new Animated.Value(40))
  ).current;

  // Animation values for Money button when it needs to stay/animate (position 3)
  const moneyAnimOpacityValue = useRef(new Animated.Value(1)).current;
  const moneyAnimTranslateYValue = useRef(new Animated.Value(0)).current;

  // Animation values for Habits expanded items (5 items: Option1 (0), Option2 (1), Option3 (2), Option4 (3), Back (4))
  const habitsExpandedOpacityValues = useRef(
    HABITS_EXPANDED_ITEMS.map(() => new Animated.Value(0))
  ).current;
  const habitsExpandedTranslateYValues = useRef(
    HABITS_EXPANDED_ITEMS.map(() => new Animated.Value(40))
  ).current;

  // Animation values for Habits button when it needs to stay/animate (position 4)
  const habitsAnimOpacityValue = useRef(new Animated.Value(1)).current;
  const habitsAnimTranslateYValue = useRef(new Animated.Value(0)).current;

  // Animation values for Home expanded items (5 items: Profile (0), Dashboard (1), Sleep Tracker (3), Notes (4), Back (5))
  const homeExpandedOpacityValues = useRef(
    HOME_EXPANDED_ITEMS.map(() => new Animated.Value(0))
  ).current;
  const homeExpandedTranslateYValues = useRef(
    HOME_EXPANDED_ITEMS.map(() => new Animated.Value(40))
  ).current;

  // Animation values for Home button when it needs to stay/animate (position 2)
  const homeAnimOpacityValue = useRef(new Animated.Value(1)).current;
  const homeAnimTranslateYValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Stop any running animations first
    territoryExpandedOpacityValues.forEach(val => val.stopAnimation());
    territoryExpandedTranslateYValues.forEach(val => val.stopAnimation());
    middleItemOpacityValues.forEach(val => val.stopAnimation());
    middleItemTranslateYValues.forEach(val => val.stopAnimation());
    caloriesExpandedOpacityValues.forEach(val => val.stopAnimation());
    caloriesExpandedTranslateYValues.forEach(val => val.stopAnimation());
    caloriesAnimOpacityValue.stopAnimation();
    caloriesAnimTranslateYValue.stopAnimation();
    moneyExpandedOpacityValues.forEach(val => val.stopAnimation());
    moneyExpandedTranslateYValues.forEach(val => val.stopAnimation());
    territoryAnimOutOpacityValue.stopAnimation();
    territoryAnimOutTranslateYValue.stopAnimation();
    moneyAnimOpacityValue.stopAnimation();
    moneyAnimTranslateYValue.stopAnimation();
    habitsExpandedOpacityValues.forEach(val => val.stopAnimation());
    habitsExpandedTranslateYValues.forEach(val => val.stopAnimation());
    habitsAnimOpacityValue.stopAnimation();
    habitsAnimTranslateYValue.stopAnimation();
    homeExpandedOpacityValues.forEach(val => val.stopAnimation());
    homeExpandedTranslateYValues.forEach(val => val.stopAnimation());
    homeAnimOpacityValue.stopAnimation();
    homeAnimTranslateYValue.stopAnimation();

    isAnimating.current = true;

    if (menuState === 'territory-expanded') {
      // Territory is expanding: Territory stays fixed at position 0, positions 1-5 show Territory menu
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(1);
        middleItemTranslateYValues[index].setValue(0);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(0);
        territoryExpandedTranslateYValues[index].setValue(40);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(0);
        caloriesExpandedTranslateYValues[index].setValue(40);
      });
      territoryAnimOutOpacityValue.setValue(1);
      territoryAnimOutTranslateYValue.setValue(0);

      // Animate OUT middle items (including Calories which is at position 1)
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate OUT Calories button (at position 1)
      Animated.parallel([
        Animated.timing(caloriesAnimOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(caloriesAnimTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN Territory expanded items
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(territoryExpandedOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(territoryExpandedTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    } else if (menuState === 'calories-expanded') {
      // Calories is expanding: Territory animates out, Calories stays at position 1, positions 0 and 2-5 show Calories menu
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(1);
        middleItemTranslateYValues[index].setValue(0);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(0);
        territoryExpandedTranslateYValues[index].setValue(40);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(0);
        caloriesExpandedTranslateYValues[index].setValue(40);
      });
      territoryAnimOutOpacityValue.setValue(1);
      territoryAnimOutTranslateYValue.setValue(0);

      // Animate OUT Territory button (at position 0)
      Animated.parallel([
        Animated.timing(territoryAnimOutOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(territoryAnimOutTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT middle items except the first one (Home, Money, Habits, Profile) but also skip index 0 which becomes Option3
      // Actually animate out ALL middle items since positions 2-5 will be filled by Option3-5+Back
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate IN Calories expanded items (AI Camera at 0, Option3-5 at 2-4, Back at 5)
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(caloriesExpandedOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(caloriesExpandedTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    } else if (menuState === 'money-expanded') {
      // Money is expanding: All items hide except Money menu with Money button fixed at position 3
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(1);
        middleItemTranslateYValues[index].setValue(0);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(0);
        territoryExpandedTranslateYValues[index].setValue(40);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(0);
        caloriesExpandedTranslateYValues[index].setValue(40);
      });
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        moneyExpandedOpacityValues[index].setValue(0);
        moneyExpandedTranslateYValues[index].setValue(40);
      });
      territoryAnimOutOpacityValue.setValue(1);
      territoryAnimOutTranslateYValue.setValue(0);
      moneyAnimOpacityValue.setValue(1);
      moneyAnimTranslateYValue.setValue(0);

      // Animate OUT Territory button
      Animated.parallel([
        Animated.timing(territoryAnimOutOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(territoryAnimOutTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT Calories button (at position 1)
      Animated.parallel([
        Animated.timing(caloriesAnimOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(caloriesAnimTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT all middle items (including Calories at position 1)
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate IN Money expanded items
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(moneyExpandedOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(moneyExpandedTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    } else if (menuState === 'habits-expanded') {
      // Habits is expanding: All items hide except Habits menu with Habits button fixed at position 4
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(1);
        middleItemTranslateYValues[index].setValue(0);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(0);
        territoryExpandedTranslateYValues[index].setValue(40);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(0);
        caloriesExpandedTranslateYValues[index].setValue(40);
      });
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        moneyExpandedOpacityValues[index].setValue(0);
        moneyExpandedTranslateYValues[index].setValue(40);
      });
      HABITS_EXPANDED_ITEMS.forEach((_, index) => {
        habitsExpandedOpacityValues[index].setValue(0);
        habitsExpandedTranslateYValues[index].setValue(40);
      });
      territoryAnimOutOpacityValue.setValue(1);
      territoryAnimOutTranslateYValue.setValue(0);
      moneyAnimOpacityValue.setValue(1);
      moneyAnimTranslateYValue.setValue(0);
      habitsAnimOpacityValue.setValue(1);
      habitsAnimTranslateYValue.setValue(0);

      // Animate OUT Territory button
      Animated.parallel([
        Animated.timing(territoryAnimOutOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(territoryAnimOutTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT Calories button (at position 1)
      Animated.parallel([
        Animated.timing(caloriesAnimOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(caloriesAnimTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT all middle items
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate IN Habits expanded items
      HABITS_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(habitsExpandedOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(habitsExpandedTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    } else if (menuState === 'home-expanded') {
      // Home is expanding: All items hide except Home menu with Home button fixed at position 2
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(1);
        middleItemTranslateYValues[index].setValue(0);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(0);
        territoryExpandedTranslateYValues[index].setValue(40);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(0);
        caloriesExpandedTranslateYValues[index].setValue(40);
      });
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        moneyExpandedOpacityValues[index].setValue(0);
        moneyExpandedTranslateYValues[index].setValue(40);
      });
      HABITS_EXPANDED_ITEMS.forEach((_, index) => {
        habitsExpandedOpacityValues[index].setValue(0);
        habitsExpandedTranslateYValues[index].setValue(40);
      });
      HOME_EXPANDED_ITEMS.forEach((_, index) => {
        homeExpandedOpacityValues[index].setValue(0);
        homeExpandedTranslateYValues[index].setValue(40);
      });
      territoryAnimOutOpacityValue.setValue(1);
      territoryAnimOutTranslateYValue.setValue(0);
      moneyAnimOpacityValue.setValue(1);
      moneyAnimTranslateYValue.setValue(0);
      habitsAnimOpacityValue.setValue(1);
      habitsAnimTranslateYValue.setValue(0);
      homeAnimOpacityValue.setValue(1);
      homeAnimTranslateYValue.setValue(0);

      // Animate OUT Territory button
      Animated.parallel([
        Animated.timing(territoryAnimOutOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(territoryAnimOutTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT Calories button (at position 1)
      Animated.parallel([
        Animated.timing(caloriesAnimOpacityValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(caloriesAnimTranslateYValue, {
          toValue: 40,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate OUT all middle items
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate IN Home expanded items
      HOME_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(homeExpandedOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(homeExpandedTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    } else {
      // Collapsed: show original layout with Territory at 0, Calories at 1, Middle items at 2-5
      // Reset all animation values
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        middleItemOpacityValues[index].setValue(0);
        middleItemTranslateYValues[index].setValue(40);
      });
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        territoryExpandedOpacityValues[index].setValue(1);
        territoryExpandedTranslateYValues[index].setValue(0);
      });
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        caloriesExpandedOpacityValues[index].setValue(1);
        caloriesExpandedTranslateYValues[index].setValue(0);
      });
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        moneyExpandedOpacityValues[index].setValue(1);
        moneyExpandedTranslateYValues[index].setValue(0);
      });
      HABITS_EXPANDED_ITEMS.forEach((_, index) => {
        habitsExpandedOpacityValues[index].setValue(1);
        habitsExpandedTranslateYValues[index].setValue(0);
      });
      HOME_EXPANDED_ITEMS.forEach((_, index) => {
        homeExpandedOpacityValues[index].setValue(1);
        homeExpandedTranslateYValues[index].setValue(0);
      });
      territoryAnimOutOpacityValue.setValue(0);
      territoryAnimOutTranslateYValue.setValue(40);
      caloriesAnimOpacityValue.setValue(0);
      caloriesAnimTranslateYValue.setValue(40);
      moneyAnimOpacityValue.setValue(0);
      moneyAnimTranslateYValue.setValue(40);
      habitsAnimOpacityValue.setValue(0);
      habitsAnimTranslateYValue.setValue(40);
      homeAnimOpacityValue.setValue(0);
      homeAnimTranslateYValue.setValue(40);

      // Animate IN Territory button
      Animated.parallel([
        Animated.timing(territoryAnimOutOpacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(territoryAnimOutTranslateYValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN Calories button
      Animated.parallel([
        Animated.timing(caloriesAnimOpacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(caloriesAnimTranslateYValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN Money button
      Animated.parallel([
        Animated.timing(moneyAnimOpacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(moneyAnimTranslateYValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN Habits button
      Animated.parallel([
        Animated.timing(habitsAnimOpacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(habitsAnimTranslateYValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN Home button
      Animated.parallel([
        Animated.timing(homeAnimOpacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.timing(homeAnimTranslateYValue, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }),
      ]).start();

      // Animate IN middle items
      COLLAPSED_MIDDLE_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(middleItemOpacityValues[index], {
            toValue: 1,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(middleItemTranslateYValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate OUT Territory expanded items
      TERRITORY_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(territoryExpandedOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(territoryExpandedTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate OUT Calories expanded items
      CALORIES_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(caloriesExpandedOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(caloriesExpandedTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });

      // Animate OUT Money expanded items
      MONEY_EXPANDED_ITEMS.forEach((_, index) => {
        Animated.parallel([
          Animated.timing(moneyExpandedOpacityValues[index], {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }),
          Animated.timing(moneyExpandedTranslateYValues[index], {
            toValue: 40,
            duration: 300,
            useNativeDriver: false,
          }),
        ]).start();
      });
    }

    const timer = setTimeout(() => {
      isAnimating.current = false;
    }, 300);

    return () => clearTimeout(timer);
  }, [
    menuState,
    territoryExpandedOpacityValues,
    territoryExpandedTranslateYValues,
    middleItemOpacityValues,
    middleItemTranslateYValues,
    caloriesExpandedOpacityValues,
    caloriesExpandedTranslateYValues,
    caloriesAnimOpacityValue,
    caloriesAnimTranslateYValue,
    moneyExpandedOpacityValues,
    moneyExpandedTranslateYValues,
    habitsExpandedOpacityValues,
    habitsExpandedTranslateYValues,
    homeExpandedOpacityValues,
    homeExpandedTranslateYValues,
    territoryAnimOutOpacityValue,
    territoryAnimOutTranslateYValue,
    moneyAnimOpacityValue,
    moneyAnimTranslateYValue,
    habitsAnimOpacityValue,
    habitsAnimTranslateYValue,
    homeAnimOpacityValue,
    homeAnimTranslateYValue,
  ]);

  const handleTerritoryPress = () => {
    if (!isAnimating.current) {
      // Always navigate to Territory screen first
      if (state.index !== 0) {
        navigation.navigate(TERRITORY_TAB.name);
      }
      // Then toggle the menu expansion animation
      toggleTerritoryExpansion();
    }
  };

  const handleCaloriesPress = () => {
    if (!isAnimating.current) {
      // Always navigate to Calories screen first
      if (state.index !== 1) {
        navigation.navigate(CALORIES_TAB.name);
      }
      // Then toggle the menu expansion animation
      toggleCaloriesExpansion();
    }
  };

  const handleMoneyPress = () => {
    if (!isAnimating.current) {
      // Always navigate to Money screen first
      if (state.index !== 3) {
        navigation.jumpTo('money');
      }
      // Then toggle the menu expansion animation
      toggleMoneyExpansion();
    }
  };

  const handleHabitsPress = () => {
    if (!isAnimating.current) {
      // Always navigate to Habits screen first
      if (state.index !== 4) {
        navigation.navigate('habits');
      }
      // Then toggle the menu expansion animation
      toggleHabitsExpansion();
    }
  };

  const handleHomePress = () => {
    if (!isAnimating.current) {
      // Always navigate to Home screen first
      if (state.index !== 2) {
        navigation.navigate('index');
      }
      // Then toggle the menu expansion animation
      toggleHomeExpansion();
    }
  };

  const handleSettingsPress = () => {
    if (!isAnimating.current) {
      // Navigate to Settings screen directly (no expansion toggle)
      navigation.navigate('settings');
      
      // Auto-close any expanded menu
      if (menuState !== 'collapsed') {
        collapseMenu();
      }
    }
  };

  const handleBackPress = () => {
    if (!isAnimating.current) {
      collapseMenu();
    }
  };

  const handleTabPress = (tabName: string, isFocused: boolean) => {
    if (isAnimating.current) return;

    const event = navigation.emit({
      type: 'tabPress',
      target: state.routes[state.index]?.key,
      canPreventDefault: true,
    } as any);

    if (!isFocused && !(event as any).defaultPrevented) {
      navigation.navigate(tabName);

      // Auto-close menu when switching tabs
      if (menuState !== 'collapsed') {
        collapseMenu();
      }
    }
  };

  const renderTabLabel = (label: string, color: string) => (
    <Text
      style={[
        styles.tabLabel,
        {
          color,
          fontSize: 11,
          fontWeight: '600',
        },
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  );

  const renderTabIcon = (IconComponent: any, color: string, size: number = 24) => {
    return <IconComponent size={size} color={color} />;
  };

  const renderMiddleItems = () => {
    return COLLAPSED_MIDDLE_ITEMS.map((tab, index) => {
      // Skip Money here - it's rendered separately with its own animation
      if (tab.name === 'money') {
        return null;
      }

      const stateIndex = index + 2; // Positions 2-5, so state indices are 2-5
      const isFocused = state.index === stateIndex;
      const color = isFocused ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: middleItemOpacityValues[index],
              transform: [{ translateY: middleItemTranslateYValues[index] }],
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => handleTabPress(tab.name as AnimationType, isFocused)}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render only Home (position 2)
  const renderHomeOnly = () => {
    const tab = COLLAPSED_MIDDLE_ITEMS[0];
    const index = 0;
    const isFocused = state.index === 2;
    const color = isFocused ? currentTheme.accent : currentTheme.secondaryText;

    return (
      <Animated.View
        key={tab.name}
        style={[
          styles.tab,
          {
            opacity: middleItemOpacityValues[index],
            transform: [{ translateY: middleItemTranslateYValues[index] }],
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => handleTabPress(tab.name as AnimationType, isFocused)}
          activeOpacity={0.7}
          style={styles.tabContent}
        >
          {renderTabIcon(tab.icon, color)}
          {renderTabLabel(tab.label, color)}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Render Habits and Profile (positions 4-5)
  const renderTerritoryExpandedItems = () => {
    return TERRITORY_EXPANDED_ITEMS.map((tab, index) => {
      const isBackButton = tab.name === 'terr-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: territoryExpandedOpacityValues[index],
              transform: [{ translateY: territoryExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'territory-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else {
                console.log(`Tapped Territory menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  const renderCaloriesExpandedItems = () => {
    return CALORIES_EXPANDED_ITEMS.map((tab, index) => {
      const isBackButton = tab.name === 'cal-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: caloriesExpandedOpacityValues[index],
              transform: [{ translateY: caloriesExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'calories-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else {
                console.log(`Tapped Calories menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  const renderMoneyExpandedItems = () => {
    return MONEY_EXPANDED_ITEMS.map((tab, index) => {
      const isBackButton = tab.name === 'money-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: moneyExpandedOpacityValues[index],
              transform: [{ translateY: moneyExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'money-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else {
                console.log(`Tapped Money menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render only first item from Calories menu (AI Camera at position 0)
  const renderCaloriesFirstItem = () => {
    const tab = CALORIES_EXPANDED_ITEMS[0];
    const index = 0;
    const color = currentTheme.secondaryText;

    return (
      <Animated.View
        key={tab.name}
        style={[
          styles.tab,
          {
            opacity: caloriesExpandedOpacityValues[index],
            transform: [{ translateY: caloriesExpandedTranslateYValues[index] }],
          },
        ]}
        pointerEvents={menuState === 'calories-expanded' ? 'auto' : 'none'}
      >
        <TouchableOpacity
          onPress={() => {
            console.log(`Tapped Calories menu: ${tab.label}`);
          }}
          activeOpacity={0.7}
          style={styles.tabContent}
        >
          {renderTabIcon(tab.icon, color)}
          {renderTabLabel(tab.label, color)}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Render remaining items from Calories menu (Options 3-5 and Back at positions 2-5)
  const renderCaloriesRemainingItems = () => {
    return CALORIES_EXPANDED_ITEMS.slice(1).map((tab, sliceIndex) => {
      const index = sliceIndex + 1; // Adjust index to account for skipped first item
      const isBackButton = tab.name === 'cal-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: caloriesExpandedOpacityValues[index],
              transform: [{ translateY: caloriesExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'calories-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else {
                console.log(`Tapped Calories menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render first 3 items from Money menu (Analysis, Budget, Transactions at positions 0-2)
  const renderMoneyFirstThreeItems = () => {
    return MONEY_EXPANDED_ITEMS.slice(0, 3).map((tab, sliceIndex) => {
      const index = sliceIndex; // These are at indices 0-2
      const color = currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: moneyExpandedOpacityValues[index],
              transform: [{ translateY: moneyExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'money-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (tab.name === 'money-analysis') {
                navigation.navigate('analysis');
                collapseMenu();
              } else if (tab.name === 'money-budget') {
                navigation.navigate('budget');
                collapseMenu();
              } else if (tab.name === 'money-trans') {
                navigation.navigate('transactions');
                collapseMenu();
              } else {
                console.log(`Tapped Money menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render last 2 items from Money menu (Spendings and Back at positions 4-5)
  const renderMoneyLastTwoItems = () => {
    return MONEY_EXPANDED_ITEMS.slice(3).map((tab, sliceIndex) => {
      const index = sliceIndex + 3; // These are at indices 3-4
      const isBackButton = tab.name === 'money-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: moneyExpandedOpacityValues[index],
              transform: [{ translateY: moneyExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'money-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else if (tab.name === 'money-spend') {
                navigation.navigate('spending');
                collapseMenu();
              } else {
                console.log(`Tapped Money menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render first 4 items from Habits menu (Option 1-4 at positions 0-3)
  const renderHabitsFirstThreeItems = () => {
    return HABITS_EXPANDED_ITEMS.slice(0, 4).map((tab, sliceIndex) => {
      const index = sliceIndex; // These are at indices 0-3
      const color = currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: habitsExpandedOpacityValues[index],
              transform: [{ translateY: habitsExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'habits-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              console.log(`Tapped Habits menu: ${tab.label}`);
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render last item from Habits menu (Back at position 5)
  const renderHabitsLastTwoItems = () => {
    return HABITS_EXPANDED_ITEMS.slice(4).map((tab, sliceIndex) => {
      const index = sliceIndex + 4; // Back button is at index 4
      const isBackButton = tab.name === 'habits-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: habitsExpandedOpacityValues[index],
              transform: [{ translateY: habitsExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'habits-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else {
                console.log(`Tapped Habits menu: ${tab.label}`);
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render first 2 items from Home menu (Profile and Dashboard at positions 0-1)
  const renderHomeFirstTwoItems = () => {
    return HOME_EXPANDED_ITEMS.slice(0, 2).map((tab, sliceIndex) => {
      const index = sliceIndex; // These are at indices 0-1
      const color = currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: homeExpandedOpacityValues[index],
              transform: [{ translateY: homeExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'home-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (tab.name === 'home-profile') {
                // Navigate to Profile screen with all features intact
                navigation.navigate('profile');
              } else if (tab.name === 'home-dashboard') {
                navigation.navigate('dashboard');
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  // Render last 3 items from Home menu (Sleep Tracker, Notes and Back at positions 3-5)
  const renderHomeLastThreeItems = () => {
    return HOME_EXPANDED_ITEMS.slice(2).map((tab, sliceIndex) => {
      const index = sliceIndex + 2; // These are at indices 2-4
      const isBackButton = tab.name === 'home-back';
      const color = isBackButton ? currentTheme.accent : currentTheme.secondaryText;

      return (
        <Animated.View
          key={tab.name}
          style={[
            styles.tab,
            {
              opacity: homeExpandedOpacityValues[index],
              transform: [{ translateY: homeExpandedTranslateYValues[index] }],
            },
          ]}
          pointerEvents={menuState === 'home-expanded' ? 'auto' : 'none'}
        >
          <TouchableOpacity
            onPress={() => {
              if (isBackButton) {
                handleBackPress();
              } else if (tab.name === 'home-sleep') {
                navigation.navigate('sleep');
              } else if (tab.name === 'home-notes') {
                navigation.navigate('notes');
              } else if (tab.name === 'home-dashboard') {
                navigation.navigate('dashboard');
              }
            }}
            activeOpacity={0.7}
            style={styles.tabContent}
          >
            {renderTabIcon(tab.icon, color)}
            {renderTabLabel(tab.label, color)}
          </TouchableOpacity>
        </Animated.View>
      );
    });
  };

  const isTerritoryExpanded = menuState === 'territory-expanded';
  const isCaloriesExpanded = menuState === 'calories-expanded';
  const isMoneyExpanded = menuState === 'money-expanded';
  const isHabitsExpanded = menuState === 'habits-expanded';
  const isHomeExpanded = menuState === 'home-expanded';

  // Render Profile only when no menu is expanded (position 5 in collapsed state)
  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: currentTheme.secondaryBackground, borderTopColor: currentTheme.border },
      ]}
      edges={['bottom']}
    >
      <View style={styles.tabBar}>
        <View style={styles.tabsContainer}>
          {/* When Calories expands: AI Camera takes position 0 */}
          {isCaloriesExpanded && renderCaloriesFirstItem()}

          {/* When Money expands: First 3 Money items (positions 0-2) */}
          {isMoneyExpanded && renderMoneyFirstThreeItems()}

          {/* When Habits expands: First 4 Habits items (positions 0-3) */}
          {isHabitsExpanded && renderHabitsFirstThreeItems()}

          {/* When Home expands: First 2 Home items (positions 0-1: Profile, Dashboard) */}
          {isHomeExpanded && renderHomeFirstTwoItems()}

          {/* When not Calories, Money, Habits or Home expanded: Territory is in position 0 */}
          {!isCaloriesExpanded && !isMoneyExpanded && !isHabitsExpanded && !isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: territoryAnimOutOpacityValue,
                  transform: [{ translateY: territoryAnimOutTranslateYValue }],
                },
              ]}
              pointerEvents={isTerritoryExpanded ? 'auto' : 'auto'}
            >
              <TouchableOpacity
                onPress={handleTerritoryPress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  MapPin,
                  state.index === 0 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  TERRITORY_TAB.label,
                  state.index === 0 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Territory expanded menu items (positions 1-5) */}
          {isTerritoryExpanded && renderTerritoryExpandedItems()}

          {/* Calories button (position 1 when not Territory, Home, Money or Habits expanded) */}
          {!isTerritoryExpanded && !isMoneyExpanded && !isHabitsExpanded && !isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: caloriesAnimOpacityValue,
                  transform: [{ translateY: caloriesAnimTranslateYValue }],
                },
              ]}
            >
              <TouchableOpacity
                onPress={handleCaloriesPress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  Apple,
                  state.index === 1 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  CALORIES_TAB.label,
                  state.index === 1 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Remaining Calories menu items (Options 3-5, Back at positions 2-5) */}
          {isCaloriesExpanded && renderCaloriesRemainingItems()}

          {/* Home button (position 2, animated when Home expands) */}
          {!isTerritoryExpanded && !isCaloriesExpanded && !isMoneyExpanded && !isHabitsExpanded && !isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: homeAnimOpacityValue,
                  transform: [{ translateY: homeAnimTranslateYValue }],
                },
              ]}
            >
              <TouchableOpacity
                onPress={handleHomePress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  Home,
                  state.index === 2 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  'Home',
                  state.index === 2 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Home button fixed when Home expands (position 2) */}
          {isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: homeAnimOpacityValue,
                  transform: [{ translateY: homeAnimTranslateYValue }],
                },
              ]}
              pointerEvents={isHomeExpanded ? 'auto' : 'auto'}
            >
              <TouchableOpacity
                onPress={handleHomePress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  Home,
                  state.index === 2 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  'Home',
                  state.index === 2 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Money button (position 3, animated when Money expands) */}
          {!isTerritoryExpanded && !isCaloriesExpanded && !isHabitsExpanded && !isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: moneyAnimOpacityValue,
                  transform: [{ translateY: moneyAnimTranslateYValue }],
                },
              ]}
              pointerEvents={isMoneyExpanded ? 'auto' : 'auto'}
            >
              <TouchableOpacity
                onPress={handleMoneyPress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  Wallet,
                  state.index === 3 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  'Money',
                  state.index === 3 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Habits button (position 4, animated when Habits expands) */}
          {!isTerritoryExpanded && !isCaloriesExpanded && !isMoneyExpanded && !isHomeExpanded && (
            <Animated.View
              style={[
                styles.tab,
                {
                  opacity: habitsAnimOpacityValue,
                  transform: [{ translateY: habitsAnimTranslateYValue }],
                },
              ]}
              pointerEvents={isHabitsExpanded ? 'auto' : 'auto'}
            >
              <TouchableOpacity
                onPress={handleHabitsPress}
                style={styles.tabContent}
                activeOpacity={0.7}
              >
                {renderTabIcon(
                  CheckSquare,
                  state.index === 4 ? currentTheme.accent : currentTheme.secondaryText
                )}
                {renderTabLabel(
                  'Habits',
                  state.index === 4 ? currentTheme.accent : currentTheme.secondaryText
                )}
              </TouchableOpacity>
            </Animated.View>
          )}

          {/* Settings button (position 5) - shortcut to Settings screen */}
          {!isTerritoryExpanded && !isCaloriesExpanded && !isMoneyExpanded && !isHabitsExpanded && !isHomeExpanded && (
            <TouchableOpacity
              onPress={handleSettingsPress}
              style={[
                styles.tab,
                {
                  opacity: 1,
                  transform: [{ translateY: 0 }],
                },
              ]}
              activeOpacity={0.7}
            >
              {renderTabIcon(
                Settings,
                state.index === 5 ? currentTheme.accent : currentTheme.secondaryText
              )}
              {renderTabLabel(
                'Settings',
                state.index === 5 ? currentTheme.accent : currentTheme.secondaryText
              )}
            </TouchableOpacity>
          )}

          {/* Last 3 Home menu items (Sleep Tracker, Notes and Back at positions 3-5) */}
          {isHomeExpanded && renderHomeLastThreeItems()}

          {/* Last 2 Money menu items (Spendings and Back at positions 4-5) */}
          {isMoneyExpanded && renderMoneyLastTwoItems()}

          {/* Last item from Habits menu (Back at position 5) */}
          {isHabitsExpanded && renderHabitsLastTwoItems()}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
  },
  tabBar: {
    height: 65,
    paddingBottom: 10,
    paddingTop: 10,
    paddingHorizontal: 4,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  tabContent: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  tabLabel: {
    marginTop: 4,
    textAlign: 'center',
  },
});
