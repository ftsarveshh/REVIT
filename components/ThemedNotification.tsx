import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { CheckCircle, AlertCircle, Info } from 'lucide-react-native';

export type NotificationType = 'success' | 'error' | 'info';

interface ThemedNotificationProps {
  visible: boolean;
  message: string;
  type: NotificationType;
  duration?: number;
  backgroundColor?: string;
  textColor?: string;
  onHide?: () => void;
}

export default function ThemedNotification({
  visible,
  message,
  type,
  duration = 3000,
  backgroundColor,
  textColor = '#FFFFFF',
  onHide,
}: ThemedNotificationProps) {
  const [slideAnim] = useState(new Animated.Value(-100));
  const [opacity] = useState(new Animated.Value(0));

  // Default colors based on type
  const defaultBackgroundColor = 
    type === 'success' ? '#22C55E' : 
    type === 'error' ? '#EF4444' : 
    '#3B82F6';

  const bgColor = backgroundColor || defaultBackgroundColor;

  useEffect(() => {
    if (visible) {
      // Slide and fade in
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        hideNotification();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, slideAnim, opacity]);

  const hideNotification = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide?.();
    });
  };

  if (!visible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={24} color={textColor} />;
      case 'error':
        return <AlertCircle size={24} color={textColor} />;
      case 'info':
      default:
        return <Info size={24} color={textColor} />;
    }
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideAnim }],
          opacity,
          backgroundColor: bgColor,
        },
      ]}
    >
      <View style={styles.content}>
        {getIcon()}
        <Text style={[styles.message, { color: textColor }]}>{message}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 16,
    zIndex: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
});
