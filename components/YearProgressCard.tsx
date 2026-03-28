import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { getTodayDate } from '@/utilities/dateUtils';

interface YearProgressCardProps {
  year: number;
}

export default function YearProgressCard({ year }: YearProgressCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  // Calculate days in the year (accounting for leap years)
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const totalDaysInYear = isLeapYear ? 366 : 365;

  // Calculate completed days (from Jan 1 to today)
  const today = new Date();
  const startOfYear = new Date(year, 0, 1);
  const completedDays = Math.floor((today.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  // Calculate percentage
  const percentageComplete = Math.round((completedDays / totalDaysInYear) * 100);

  // Calculate progress bar width
  const progressWidth = (completedDays / totalDaysInYear) * 100;

  // Calculate remaining days
  const remainingDays = totalDaysInYear - completedDays;

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Year Progress {year}</Text>
        <Text style={[styles.percentage, { color: currentTheme.accent }]}>{percentageComplete}%</Text>
      </View>

      {/* Progress Bar */}
      <View style={[styles.progressBarContainer, { backgroundColor: currentTheme.border }]}>
        <View
          style={[
            styles.progressBar,
            {
              width: `${progressWidth}%`,
              backgroundColor: currentTheme.accent,
            },
          ]}
        />
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: currentTheme.accent }]}>{completedDays}</Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Days Completed</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#8B5CF6' }]}>{remainingDays}</Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Days Remaining</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: currentTheme.text }]}>{totalDaysInYear}</Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Total Days</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  percentage: {
    fontSize: 24,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
});
