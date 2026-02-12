import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { CheckSquare, DollarSign, Moon, Apple, Footprints } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import StatCard from '@/components/StatCard';
import ChartCard from '@/components/ChartCard';
import InsightCard from '@/components/InsightCard';
import SleepTrackerCard from '@/components/SleepTrackerCard';
import YearProgressCard from '@/components/YearProgressCard';
import NotesSection from '@/components/NotesSection';
import NotesViewModal from '@/components/NotesViewModal';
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
  const sleepTrackerRef = useRef<any>(null);
  const notesSectionRef = useRef<ScrollView>(null);
  const [showSleepModal, setShowSleepModal] = React.useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [editingNoteFromHistory, setEditingNoteFromHistory] = useState<{ id: string; note: any } | null>(null);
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
    userProfile,
    theme,
    addSleepSession,
    updateSleepSession,
    removeSleepSession,
    getTodayCompletedHabitsCount,
  } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  // Get currency symbol from user profile, default to ₹
  const currencySymbol = userProfile?.currencySymbol || '₹';

  // Debug: Log sleep sessions when they change
  useEffect(() => {
    // console.log('Sleep sessions updated:', sleepSessions);
  }, [sleepSessions]);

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

  const habitChartData = getWeekHabitData();
  const calorieChartData = getWeekCalorieData();
  const spendingChartData = getWeekSpendingData();

  const avgTerritoryPerDay = (territoryKm / 7).toFixed(1);
  const habitCompletionPercent = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  // Navigation handlers for quick links
  const handleHabitsPress = () => router.push('/(tabs)/habits');
  const handleCaloriesPress = () => router.push('/(tabs)/calories');
  const handleSpentPress = () => router.push('/(tabs)/money');
  const handleSleepPress = () => setShowSleepModal(true); // Open sleep modal
  const handleStepsPress = () => router.push('/(tabs)/territory'); // Territory/Running for steps
  const handleDistancePress = () => router.push('/(tabs)/territory'); // Territory/Running for distance

  const handleEditNoteFromHistory = (noteId: string, note: any) => {
    // Close the notes history modal
    setShowNotesModal(false);
    
    // Set the note to be edited
    setEditingNoteFromHistory({ id: noteId, note });
    
    // Scroll to notes section
    setTimeout(() => {
      notesSectionRef.current?.scrollTo({ y: 0, animated: true });
    }, 100);
  };

  const generateInsight = () => {
    const insights: string[] = [];

    if (habitCompletionPercent < 50) {
      insights.push('Low habit completion detected. Focus on your morning routine to build momentum.');
    }

    const recentExpenses = transactions
      .filter(t => t.type === 'expense')
      .slice(0, 5);
    const foodDeliveryCount = recentExpenses.filter(t => t.category === 'Swiggy/Zomato').length;

    if (foodDeliveryCount >= 3) {
      insights.push('High food delivery spending detected. Consider meal prep to save money.');
    }

    if (totalSteps < 3000) {
      insights.push('Steps are low this week. Territory runs can help boost your activity level.');
    }

    if (todayCalories > 2500) {
      insights.push('Calorie intake is higher than usual today. Stay mindful of portion sizes.');
    }

    // Missed run + high calories rule
    const todayStr = new Date().toISOString().split('T')[0];
    const ranToday = runSessions.some(r => r.date.split('T')[0] === todayStr);
    if (!ranToday && todayCalories > 1800) {
      insights.push('Missed running + high food calories today — consider a short Territory run.');
    }

    if (insights.length === 0) {
      return 'Great progress! You\'re maintaining consistent habits and balanced spending. Keep it up!';
    }

    return insights[0];
  };

  return (
    <>
    <ScrollView ref={notesSectionRef} style={[styles.container, { backgroundColor: currentTheme.background }]} contentContainerStyle={styles.contentContainer}>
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

      <SleepTrackerCard
        sleepSessions={sleepSessions}
        onAddSleep={addSleepSession}
        onEditSleep={updateSleepSession}
        onDeleteSleep={removeSleepSession}
        showModal={showSleepModal}
        onModalVisibilityChange={setShowSleepModal}
      />

      <YearProgressCard year={new Date().getFullYear()} />

      <NotesSection 
        onViewNotesPress={() => setShowNotesModal(true)}
        editingNoteFromHistory={editingNoteFromHistory}
        onEditModeEntered={() => setEditingNoteFromHistory(null)}
      />

      <ChartCard
        title="7-Day Habit Streak"
        data={habitChartData}
        maxValue={Math.max(...habitChartData.map(d => d.value), 10)}
        color="#FF5722"
      />

      <ChartCard
        title="7-Day Calorie Intake"
        data={calorieChartData}
        maxValue={Math.max(...calorieChartData.map(d => d.value), 2500)}
        color="#22C55E"
      />

      <ChartCard
        title="7-Day Spending"
        data={spendingChartData}
        maxValue={Math.max(...spendingChartData.map(d => d.value), 1500)}
        color="#EF4444"
      />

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

      <InsightCard insight={generateInsight()} />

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

      <NotesViewModal 
        visible={showNotesModal} 
        onClose={() => setShowNotesModal(false)}
        onEditNote={handleEditNoteFromHistory}
      />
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
});
