import React from 'react';
import { Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface StatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  iconColor?: string;
  onPress?: () => void;
}

export default function StatCard({ icon: Icon, value, label, iconColor = '#FF5722', onPress }: StatCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
    >
      <Icon size={18} color={iconColor} style={styles.icon} />
      <Text style={[styles.value, { color: currentTheme.text }]}>{value}</Text>
      <Text style={[styles.label, { color: currentTheme.secondaryText }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  icon: {
    marginBottom: 8,
  },
  value: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
});
