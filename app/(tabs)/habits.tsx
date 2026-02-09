import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Plus } from 'lucide-react-native';
import { MaterialIcons } from '@expo/vector-icons';
import HabitGrid from '@/components/HabitGrid';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

export default function HabitsScreen() {
  const { habits, theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const habitGridRef = useRef<any>(null);

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Habit</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => habitGridRef.current?.toggleReorderMode()}
          >
            <MaterialIcons name="sort" size={28} color={currentTheme.accent} />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton}
            onPress={() => habitGridRef.current?.openAddModal()}
          >
            <Plus size={28} color={currentTheme.accent} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>
      </View>

      <HabitGrid ref={habitGridRef} habits={habits} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  iconButton: {
    padding: 8,
  },
});
