import { Tabs } from "expo-router";
import { MapPin, Apple, Home, Wallet, CheckSquare, Settings } from "lucide-react-native";
import React from "react";
import { useApp, THEME_CONFIG } from "@/providers/AppProvider";
import { TerritoryAnimationProvider } from "@/src/providers/TerritoryAnimationProvider";
import { AnimatedTabBar } from "@/src/components/AnimatedTabBar";

export default function TabLayout() {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  return (
    <TerritoryAnimationProvider>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: currentTheme.accent,
          tabBarInactiveTintColor: currentTheme.secondaryText,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: currentTheme.secondaryBackground,
            borderTopColor: currentTheme.border,
            borderTopWidth: 1,
            height: 65,
            paddingBottom: 10,
            paddingTop: 10,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
            marginTop: 4,
          },
        }}
        tabBar={(props) => <AnimatedTabBar {...props} />}
      >
      <Tabs.Screen
        name="territory"
        options={{
          title: "Territory",
          tabBarIcon: ({ color }) => <MapPin size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="calories"
        options={{
          title: "Calories",
          tabBarIcon: ({ color }) => <Apple size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="money"
        options={{
          title: "Money",
          tabBarIcon: ({ color }) => <Wallet size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="habits"
        options={{
          title: "Habits",
          tabBarIcon: ({ color }) => <CheckSquare size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <Settings size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          href: null,
        }}
      />
      <Tabs.Screen
        name="budget"
        options={{
          title: "Budget",
          href: null,
        }}
      />
      <Tabs.Screen
        name="spending"
        options={{
          title: "Spending",
          href: null,
        }}
      />
      <Tabs.Screen
        name="analysis"
        options={{
          title: "Analysis",
          href: null,
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: "Transactions",
          href: null,
        }}
      />
      <Tabs.Screen
        name="sleep"
        options={{
          title: "Sleep",
          href: null,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: "Notes",
          href: null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          href: null,
        }}
      />
      </Tabs>
    </TerritoryAnimationProvider>
  );
}
