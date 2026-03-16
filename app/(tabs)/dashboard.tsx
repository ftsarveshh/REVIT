import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { BarChart3 } from 'lucide-react-native';
import ChartCard from '@/components/ChartCard';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

export default function DashboardScreen() {
  const {
    theme,
    getWeekHabitData,
    getWeekCalorieData,
    getWeekSpendingData,
    sleepSessions,
  } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  const habitChartData = getWeekHabitData();
  const calorieChartData = getWeekCalorieData();
  const spendingChartData = getWeekSpendingData();

  // Calculate 7-day sleep data in ChartCard format
  const sleepChartData = useMemo(() => {
    const today = new Date();
    const data = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const session = sleepSessions.find(s => s.date === dateStr);

      data.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 1),
        value: session ? parseFloat((session.duration / 60).toFixed(1)) : 0,
      });
    }

    return data;
  }, [sleepSessions]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: currentTheme.border }]}>
        <View style={styles.headerContent}>
          <BarChart3 color={currentTheme.accent} size={28} strokeWidth={2} />
          <Text style={[styles.headerTitle, { color: currentTheme.text }]}>Dashboard</Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Habit Streak Chart */}
        <View style={styles.chartSection}>
          <ChartCard
            title="7-Day Habit Streak"
            data={habitChartData}
            maxValue={Math.max(...habitChartData.map(d => d.value), 10)}
            color="#FF5722"
          />
        </View>

        {/* Calorie Intake Chart */}
        <View style={styles.chartSection}>
          <ChartCard
            title="7-Day Calorie Intake"
            data={calorieChartData}
            maxValue={Math.max(...calorieChartData.map(d => d.value), 2500)}
            color="#22C55E"
          />
        </View>

        {/* Spending Chart */}
        <View style={styles.chartSection}>
          <ChartCard
            title="7-Day Spending"
            data={spendingChartData}
            maxValue={Math.max(...spendingChartData.map(d => d.value), 1500)}
            color="#EF4444"
          />
        </View>

        {/* Sleep Hours Chart */}
        <View style={styles.chartSection}>
          <ChartCard
            title="7-Day Sleep Hours"
            data={sleepChartData}
            maxValue={Math.max(...sleepChartData.map(d => d.value), 10)}
            color="#8B5CF6"
          />
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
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
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 60,
  },
  chartSection: {
    marginBottom: 16,
  },
  bottomPadding: {
    height: 20,
  },
});
