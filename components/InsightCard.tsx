import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Brain } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface InsightCardProps {
  insight: string;
}

export default function InsightCard({ insight }: InsightCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const accentLight = '#FFF7ED';
  const accentBorderLight = '#FFEDD5';
  
  return (
    <View style={[styles.card, { 
      backgroundColor: theme === 'dark' ? currentTheme.tertiaryBackground : accentLight,
      borderColor: theme === 'dark' ? currentTheme.border : accentBorderLight 
    }]}>
      <View style={styles.header}>
        <Brain size={20} color={currentTheme.accent} />
        <Text style={[styles.title, { color: currentTheme.accent }]}>Master Brain Insight</Text>
      </View>
      <Text style={[styles.insight, { color: currentTheme.text }]}>{insight}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  insight: {
    fontSize: 14,
    lineHeight: 20,
  },
});
