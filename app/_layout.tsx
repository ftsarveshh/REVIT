import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AppProvider, useApp } from "@/providers/AppProvider";
import { AlertProvider } from "@/providers/AlertProvider";
import RevitSplashScreen from "@/components/SplashScreen";
import '../global.css';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootContent() {
  const { theme } = useApp();
  
  return (
    <AlertProvider theme={theme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <RootLayoutNav />
      </GestureHandlerRootView>
    </AlertProvider>
  );
}

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    const prepare = async () => {
      try {
        await SplashScreen.hideAsync();
        await new Promise(resolve => setTimeout(resolve, 100));
        setAppReady(true);
      } catch (e) {
        console.warn(e);
      }
    };

    prepare();
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (!appReady || showSplash) {
    return <RevitSplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <RootContent />
      </AppProvider>
    </QueryClientProvider>
  );
}
