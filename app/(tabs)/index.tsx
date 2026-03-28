import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { CheckSquare, DollarSign, Moon, Apple, Footprints, Clock, Activity, Award, Edit2, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import StatCard from '@/components/StatCard';
import YearProgressCard from '@/components/YearProgressCard';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import {
  getMonthlyIncome,
  getMonthlyExpense,
  getMonthlyNetSavings,
  getMonthlyDistance,
  getMonthlySteps,
} from '@/utilities/monthlyIndicatorUtils';

export default function HomeScreen() {
  const router = useRouter();
  const {
    habits,
    transactions,
    getTotalTerritory,
    getTotalSteps,
    getTotalDistance,
    getWeekHabitData,
    getWeekCalorieData,
    getWeekSpendingData,
    getTodayFoodLogs,
    runSessions,
    sleepSessions,
    removeSleepSession,
    theme,
    getTodayCompletedHabitsCount,
    currencySymbol,
    distanceUnit,
    userProfile,
  } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  const completedHabitsData = getTodayCompletedHabitsCount();
  const completedHabits = completedHabitsData.completed;
  const totalHabits = completedHabitsData.total;
  const todayFoods = getTodayFoodLogs();
  const todayCalories = todayFoods.reduce((sum, f) => sum + f.calories, 0);

  // Calculate today's date for sleep and other daily metrics
  const today = new Date().toISOString().split('T')[0];

  // Use monthly indicator utilities for accurate monthly calculations
  const monthlyIncome = getMonthlyIncome(transactions);
  const monthlyExpense = getMonthlyExpense(transactions);
  const monthlyNetSavings = getMonthlyNetSavings(transactions);
  
  const territoryKm = getTotalTerritory();
  const totalSteps = getTotalSteps();
  const distanceKm = getMonthlyDistance(runSessions);

  // Get today's sleep data
  const todaySleep = sleepSessions.find(s => s.date === today);
  const todaySleepHours = todaySleep ? (todaySleep.duration / 60).toFixed(1) : '0.0';

  const avgTerritoryPerDay = (territoryKm / 7).toFixed(1);
  const habitCompletionPercent = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  // Navigation handlers for quick links
  const handleHabitsPress = () => router.push('/(tabs)/habits');
  const handleCaloriesPress = () => router.push('/(tabs)/calories');
  const handleSpentPress = () => router.push('/(tabs)/money');
  const handleSleepPress = () => router.push('/(tabs)/sleep'); // Navigate to Sleep Tracker screen
  const handleStepsPress = () => router.push('/(tabs)/territory'); // Territory/Running for steps
  const handleDistancePress = () => router.push('/(tabs)/territory'); // Territory/Running for distance

  // Sleep quality color and label helper functions
  const getQualityColor = (quality: number) => {
    if (quality >= 4) return '#22C55E';
    if (quality === 3) return '#F59E0B';
    return '#EF4444';
  };

  const getQualityLabel = (quality: number) => {
    const labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
    return labels[quality - 1] || 'Unknown';
  };

  // Handler to edit today's sleep
  const handleEditTodaysSleep = () => {
    // Navigate to sleep tracker which will show today's data
    handleSleepPress();
  };

  return (
    <>
    <ScrollView style={[styles.container, { backgroundColor: currentTheme.background }]} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: currentTheme.text }]}>Welcome back {userProfile.name}</Text>
          <Text style={[styles.slogan, { color: currentTheme.secondaryText }]}>BELIEVE IT, REV IT, ACHIEVE IT</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <StatCard
              icon={CheckSquare}
              value={`${completedHabits}/${totalHabits}`}
              label="Habits Today"
              iconColor="#FF5722"
              onPress={handleHabitsPress}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon={Apple}
              value={todayCalories}
              label="Calories"
              iconColor="#22C55E"
              onPress={handleCaloriesPress}
            />
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <StatCard
              icon={DollarSign}
              value={`${currencySymbol}${monthlyExpense.toFixed(0)}`}
              label="Spent"
              iconColor="#EF4444"
              onPress={handleSpentPress}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon={Moon}
              value={`${todaySleepHours}h`}
              label="Sleep"
              iconColor="#8B5CF6"
              onPress={handleSleepPress}
            />
          </View>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <StatCard
              icon={Footprints}
              value={totalSteps.toLocaleString()}
              label="Total Steps"
              iconColor="#F59E0B"
              onPress={handleStepsPress}
            />
          </View>
          <View style={styles.statItem}>
            <StatCard
              icon={Footprints}
              value={`${distanceKm.toFixed(1)} km`}
              label="Distance"
              iconColor="#06B6D4"
              onPress={handleDistancePress}
            />
          </View>
        </View>
      </View>



      <View style={styles.performanceSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Performance Metrics</Text>
        <View style={styles.metricsRow}>
          <TouchableOpacity 
            style={[styles.metricCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
            onPress={() => router.push('/(tabs)/territory?view=territories')}
            activeOpacity={0.7}
          >
            <Text style={[styles.metricValue, { color: currentTheme.accent }]}>{avgTerritoryPerDay} km²</Text>
            <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>Avg Territory / Day</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.metricCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
            onPress={() => router.push('/(tabs)/habits')}
            activeOpacity={0.7}
          >
            <Text style={[styles.metricValue, { color: currentTheme.accent }]}>{habitCompletionPercent}%</Text>
            <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>Habit Completion</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Today's Sleep Section */}
      {todaySleep ? (
        <View style={[styles.todaysSleepCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Today's Sleep</Text>
          
          <View style={styles.todaysSleepSessionDetails}>
            {/* Bed Time */}
            <View style={[styles.todaysSleepDetailRow, { backgroundColor: 'rgba(139, 92, 246, 0.05)' }]}>
              <View style={styles.todaysSleepDetailLeft}>
                <Clock size={20} color="#8B5CF6" />
                <Text style={[styles.todaysSleepDetailLabel, { color: currentTheme.secondaryText }]}>Bed Time</Text>
              </View>
              <Text style={[styles.todaysSleepDetailValue, { color: currentTheme.text }]}>
                {todaySleep.bedTime}
              </Text>
            </View>

            {/* Wake Time */}
            <View style={[styles.todaysSleepDetailRow, { backgroundColor: 'rgba(139, 92, 246, 0.05)' }]}>
              <View style={styles.todaysSleepDetailLeft}>
                <Moon size={20} color="#F59E0B" />
                <Text style={[styles.todaysSleepDetailLabel, { color: currentTheme.secondaryText }]}>Wake Time</Text>
              </View>
              <Text style={[styles.todaysSleepDetailValue, { color: currentTheme.text }]}>
                {todaySleep.wakeTime}
              </Text>
            </View>

            {/* Duration */}
            <View style={[styles.todaysSleepDetailRow, { backgroundColor: 'rgba(139, 92, 246, 0.05)' }]}>
              <View style={styles.todaysSleepDetailLeft}>
                <Activity size={20} color="#22C55E" />
                <Text style={[styles.todaysSleepDetailLabel, { color: currentTheme.secondaryText }]}>Duration</Text>
              </View>
              <Text style={[styles.todaysSleepDetailValue, { color: currentTheme.text }]}>
                {(todaySleep.duration / 60).toFixed(1)}h
              </Text>
            </View>

            {/* Quality */}
            <View 
              style={[
                styles.todaysSleepDetailRow,
                { backgroundColor: getQualityColor(todaySleep.quality) + '15', paddingVertical: 12 },
              ]}
            >
              <View style={styles.todaysSleepDetailLeft}>
                <Award size={20} color={getQualityColor(todaySleep.quality)} />
                <Text style={[styles.todaysSleepDetailLabel, { color: currentTheme.secondaryText }]}>Quality</Text>
              </View>
              <Text style={[styles.todaysSleepDetailValue, { color: getQualityColor(todaySleep.quality), fontWeight: '700' }]}>
                {getQualityLabel(todaySleep.quality)}
              </Text>
            </View>

            {/* Notes */}
            {todaySleep.notes && (
              <View style={[styles.todaysSleepNotesSection, { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border }]}>
                <Text style={[styles.todaysSleepNotesLabel, { color: currentTheme.secondaryText }]}>Notes</Text>
                <Text style={[styles.todaysSleepNotesValue, { color: currentTheme.text }]}>{todaySleep.notes}</Text>
              </View>
            )}
          </View>

          {/* Edit and Delete Actions */}
          <View style={styles.todaysSleepActions}>
            <TouchableOpacity
              style={[styles.todaysSleepEditButton, { backgroundColor: '#8B5CF6' }]}
              onPress={handleEditTodaysSleep}
            >
              <Edit2 size={18} color="#FFF" style={{ marginRight: 4 }} />
              <Text style={styles.todaysSleepEditButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.todaysSleepDeleteButton, { borderColor: '#EF4444' }]}
              onPress={() => {
                Alert.alert(
                  'Delete Sleep Record',
                  'Are you sure you want to delete this sleep record?',
                  [
                    { text: 'Cancel', onPress: () => {}, style: 'cancel' },
                    {
                      text: 'Delete',
                      onPress: async () => {
                        try {
                          if (removeSleepSession) {
                            await removeSleepSession(todaySleep.id);
                          }
                        } catch (error) {
                          console.error('Error deleting sleep:', error);
                        }
                      },
                      style: 'destructive',
                    },
                  ],
                  { cancelable: false }
                );
              }}
            >
              <X size={24} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Empty State - No Sleep Data */
        <View style={[styles.todaysSleepCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <View style={styles.todaysSleepEmptyState}>
            <Moon size={48} color={currentTheme.secondaryText} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyStateTitleHome, { color: currentTheme.text }]}>
              No sleep data for today
            </Text>
            <Text style={[styles.emptyStateSubtitleHome, { color: currentTheme.secondaryText }]}>
              Log your sleep to track your rest
            </Text>
            <TouchableOpacity 
              style={[styles.logSleepButton, { backgroundColor: '#8B5CF6' }]}
              onPress={handleEditTodaysSleep}
            >
              <Moon size={18} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.logSleepButtonText}>Log Sleep</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <YearProgressCard year={new Date().getFullYear()} />

      <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
        <View style={[styles.summaryRow, { borderTopColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Monthly Income</Text>
          <Text style={[styles.summaryValue, styles.incomeText]}>+{currencySymbol}{monthlyIncome}</Text>
        </View>
        <View style={[styles.summaryRow, { borderTopColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Monthly Expense</Text>
          <Text style={[styles.summaryValue, styles.expenseText]}>-{currencySymbol}{monthlyExpense}</Text>
        </View>
        <View style={[styles.summaryRow, styles.summaryRowTotal, { borderTopColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabelBold, { color: currentTheme.text }]}>Net Savings</Text>
          <Text style={[styles.summaryValueBold, monthlyNetSavings > 0 ? styles.incomeText : styles.expenseText]}>
            {currencySymbol}{monthlyNetSavings}
          </Text>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    marginBottom: 24,
    paddingTop: 12,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  slogan: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statsGrid: {
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  statItem: {
    flex: 1,
  },
  performanceSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  quickActionsSection: {
    marginBottom: 12,
  },
  actionButton: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  summaryCard: {
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  summaryRowTotal: {
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 12,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryLabelBold: {
    fontSize: 15,
    fontWeight: '700',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  summaryValueBold: {
    fontSize: 18,
    fontWeight: '700',
  },
  incomeText: {
    color: '#22C55E',
  },
  expenseText: {
    color: '#EF4444',
  },
  bottomPadding: {
    height: 20,
  },
  habitGridSection: {
    marginBottom: 12,
  },
  habitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  habitGridCell: {
    width: 46,
    height: 46,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  habitGridCell1: {
    backgroundColor: '#FEE2E2',
  },
  habitGridCell2: {
    backgroundColor: '#FCA5A5',
  },
  habitGridCell3: {
    backgroundColor: '#FF5722',
  },
  habitGridDay: {
    fontSize: 11,
    fontWeight: '600',
  },
  habitGridLegend: {
    fontSize: 12,
    textAlign: 'center',
  },
  sleepSection: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
  },
  sleepContent: {
    gap: 12,
  },
  sleepGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  sleepItem: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sleepValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#E2E8F0',
    marginBottom: 2,
  },
  sleepLabel: {
    fontSize: 11,
    color: '#94A3B8',
    textAlign: 'center',
  },
  todaysSleepCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  todaysSleepSessionDetails: {
    gap: 12,
    marginVertical: 12,
  },
  todaysSleepDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 12,
  },
  todaysSleepDetailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  todaysSleepDetailLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  todaysSleepDetailValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  todaysSleepNotesSection: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  todaysSleepNotesLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  todaysSleepNotesValue: {
    fontSize: 13,
    lineHeight: 18,
  },
  todaysSleepActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  todaysSleepEditButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 12,
  },
  todaysSleepEditButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  todaysSleepDeleteButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  todaysSleepEmptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyStateTitleHome: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptyStateSubtitleHome: {
    fontSize: 13,
    marginBottom: 8,
  },
  logSleepButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
});
