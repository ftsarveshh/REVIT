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

// These 4 items are in the middle (positions 2-5) when collapsed - they animate out when any menu expands
const COLLAPSED_MIDDLE_ITEMS: TabItem[] = [
  { name: 'index', label: 'Home', icon: Home },
  { name: 'money', label: 'Money', icon: Wallet },
  { name: 'habits', label: 'Habits', icon: CheckSquare },
  { name: 'profile', label: 'Profile', icon: User },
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

type AnimationType = 'territory' | 'calories' | 'index' | 'money' | 'habits' | 'profile';

export function AnimatedTabBar(props: BottomTabBarProps) {
  const { state, navigation } = props;
  const { theme } = useApp();
  const { menuState, toggleTerritoryExpansion, toggleCaloriesExpansion, collapseMenu } =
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

  // Animate items when menuState changes
  useEffect(() => {
    // Stop any running animations first
    territoryExpandedOpacityValues.forEach(val => val.stopAnimation());
    territoryExpandedTranslateYValues.forEach(val => val.stopAnimation());
    middleItemOpacityValues.forEach(val => val.stopAnimation());
    middleItemTranslateYValues.forEach(val => val.stopAnimation());
    caloriesExpandedOpacityValues.forEach(val => val.stopAnimation());
    caloriesExpandedTranslateYValues.forEach(val => val.stopAnimation());
    territoryAnimOutOpacityValue.stopAnimation();
    territoryAnimOutTranslateYValue.stopAnimation();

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
      territoryAnimOutOpacityValue.setValue(0);
      territoryAnimOutTranslateYValue.setValue(40);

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
    territoryAnimOutOpacityValue,
    territoryAnimOutTranslateYValue,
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

  const isTerritoryExpanded = menuState === 'territory-expanded';
  const isCaloriesExpanded = menuState === 'calories-expanded';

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

          {/* When not Calories expanded: Territory is in position 0 */}
          {!isCaloriesExpanded && (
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

          {/* Calories button (position 1 always when not Territory expanded) */}
          {!isTerritoryExpanded && (
            <TouchableOpacity
              onPress={handleCaloriesPress}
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
                Apple,
                state.index === 1 ? currentTheme.accent : currentTheme.secondaryText
              )}
              {renderTabLabel(
                CALORIES_TAB.label,
                state.index === 1 ? currentTheme.accent : currentTheme.secondaryText
              )}
            </TouchableOpacity>
          )}

          {/* Remaining Calories menu items (Options 3-5, Back at positions 2-5) */}
          {isCaloriesExpanded && renderCaloriesRemainingItems()}

          {/* Middle items (only when both menus are collapsed) */}
          {!isTerritoryExpanded && !isCaloriesExpanded && renderMiddleItems()}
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
