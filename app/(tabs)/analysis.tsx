import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { TrendingUp, TrendingDown, Calendar, Filter, ArrowUpRight, ArrowDownLeft } from 'lucide-react-native';
import ExpensesPieChart from '@/components/ExpensesPieChart';
import { getMonthName, getCurrentMonthYear } from '@/utilities/dateUtils';

type TimePeriod = 'month' | '3months' | '6months' | '12months';
type SortBy = 'amount-desc' | 'amount-asc' | 'name-asc';

export default function AnalysisScreen() {
  const { transactions, budgets, theme, currencySymbol, getBudgetForCategory, getSpentForCategory } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const currentMonthYear = getCurrentMonthYear();

  const [timePeriod, setTimePeriod] = useState<TimePeriod>('month');
  const [sortBy, setSortBy] = useState<SortBy>('amount-desc');
  const [scaleAnims] = useState(Array(12).fill(null).map(() => new Animated.Value(0)));

  // Get date range based on selected period
  const getDateRange = () => {
    const today = new Date();
    const endDate = today;
    let startDate = new Date();

    switch (timePeriod) {
      case 'month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      case '3months':
        startDate = new Date(today.getFullYear(), today.getMonth() - 2, 1);
        break;
      case '6months':
        startDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
        break;
      case '12months':
        startDate = new Date(today.getFullYear() - 1, today.getMonth(), 1);
        break;
    }

    return { startDate, endDate };
  };

  // Filter transactions by period
  const getFilteredTransactions = () => {
    const { startDate, endDate } = getDateRange();
    return transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate >= startDate && txDate <= endDate;
    });
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate category performance
  const getCategoryPerformance = () => {
    const categoryData: Record<string, { income: number; expense: number; budget?: number }> = {};

    filteredTransactions.forEach(tx => {
      if (!categoryData[tx.category]) {
        categoryData[tx.category] = { income: 0, expense: 0 };
      }
      if (tx.type === 'income') {
        categoryData[tx.category].income += tx.amount;
      } else {
        categoryData[tx.category].expense += tx.amount;
      }
    });

    // Add budget information for current month
    if (timePeriod === 'month') {
      budgets.forEach(budget => {
        if (budget.month === currentMonthYear.month && budget.year === currentMonthYear.year) {
          if (!categoryData[budget.category]) {
            categoryData[budget.category] = { income: 0, expense: 0 };
          }
          categoryData[budget.category].budget = budget.limit;
        }
      });
    }

    return categoryData;
  };

  const categoryPerformance = getCategoryPerformance();

  // Get top spending categories
  const getTopCategories = () => {
    return Object.entries(categoryPerformance)
      .map(([category, data]) => ({
        category,
        expense: data.expense,
        income: data.income,
        budget: data.budget,
      }))
      .sort((a, b) => b.expense - a.expense)
      .slice(0, 5);
  };

  // Calculate monthly trends
  const getMonthlyTrends = () => {
    const today = new Date();
    const months = [];
    const monthData: Record<string, { income: number; expense: number }> = {};

    const monthCount = timePeriod === '12months' || timePeriod === '6months' || timePeriod === '3months' ? parseInt(timePeriod) : 1;

    for (let i = monthCount - 1; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = getMonthName(date.getMonth());

      months.push({ name: monthName.substring(0, 3), key: monthKey, fullDate: date });
      monthData[monthKey] = { income: 0, expense: 0 };
    }

    filteredTransactions.forEach(tx => {
      const txDate = new Date(tx.date);
      const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
      if (monthData[monthKey]) {
        if (tx.type === 'income') {
          monthData[monthKey].income += tx.amount;
        } else {
          monthData[monthKey].expense += tx.amount;
        }
      }
    });

    return { months, monthData };
  };

  const { months, monthData } = getMonthlyTrends();

  // Get expense pie chart data
  const getPieChartData = () => {
    const expensesByCategory: Record<string, number> = {};

    filteredTransactions
      .filter(tx => tx.type === 'expense')
      .forEach(tx => {
        expensesByCategory[tx.category] = (expensesByCategory[tx.category] || 0) + tx.amount;
      });

    const totalExpense = Object.values(expensesByCategory).reduce((sum, v) => sum + v, 0);

    return {
      data: Object.entries(expensesByCategory)
        .map(([category, amount]) => ({
          label: category,
          value: amount,
          color: getColorForCategory(category),
          percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
        }))
        .sort((a, b) => b.value - a.value),
      total: totalExpense,
    };
  };

  const getColorForCategory = (category: string): string => {
    const colors: Record<string, string> = {
      'Food': '#FF2D2D', 'Entertainment': '#FF1E7E', 'Transportation': '#0052FF',
      'Shopping': '#00E000', 'Bills': '#0052FF', 'Health': '#FF3333', 'Education': '#0052FF',
      'Sport': '#00C853', 'Home': '#FF7A00', 'Beauty': '#FF5C3F', 'Telephone': '#76FF03',
      'Car': '#8B3FFF', 'Milk': '#00C853', 'Petrol': '#FF2D2D', 'Clothing': '#9D4FFF', 'Saving': '#00C851',
    };
    return colors[category] || '#6B7280';
  };

  const pieChartInfo = getPieChartData();

  // Calculate summaries
  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const totalBudget = Object.values(categoryPerformance).reduce((sum, cat) => sum + (cat.budget || 0), 0);
  const budgetRemaining = totalBudget - totalExpense;

  // Animate rows on load
  useEffect(() => {
    months.forEach((_, index) => {
      Animated.spring(scaleAnims[index], {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    });
  }, [timePeriod]);

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Analysis</Text>
        <Text style={[styles.subtitle, { color: currentTheme.secondaryText }]}>
          Financial Insights & Metrics
        </Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Time Period Filter */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterLabel, { color: currentTheme.text }]}>Period</Text>
          <View style={styles.filterButtonsRow}>
            {[
              { label: 'This Month', value: 'month' as TimePeriod },
              { label: '3 Months', value: '3months' as TimePeriod },
              { label: '6 Months', value: '6months' as TimePeriod },
              { label: '12 Months', value: '12months' as TimePeriod },
            ].map(period => (
              <TouchableOpacity
                key={period.value}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: timePeriod === period.value ? currentTheme.accent : currentTheme.card,
                    borderColor: currentTheme.border,
                  },
                ]}
                onPress={() => setTimePeriod(period.value)}
              >
                <Text style={[styles.filterButtonText, { color: timePeriod === period.value ? '#FFFFFF' : currentTheme.text }]}>
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryCardsRow}>
          <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.summaryCardHeader}>
              <ArrowDownLeft size={20} color="#22C55E" />
              <Text style={[styles.summaryCardLabel, { color: currentTheme.secondaryText }]}>Income</Text>
            </View>
            <Text style={[styles.summaryCardValue, { color: '#22C55E' }]}>
              {currencySymbol}{totalIncome.toFixed(0)}
            </Text>
          </View>

          <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.summaryCardHeader}>
              <ArrowUpRight size={20} color="#EF4444" />
              <Text style={[styles.summaryCardLabel, { color: currentTheme.secondaryText }]}>Expense</Text>
            </View>
            <Text style={[styles.summaryCardValue, { color: '#EF4444' }]}>
              {currencySymbol}{totalExpense.toFixed(0)}
            </Text>
          </View>

          {timePeriod === 'month' && totalBudget > 0 && (
            <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <View style={styles.summaryCardHeader}>
                <TrendingUp size={20} color={budgetRemaining >= 0 ? '#10B981' : '#EF4444'} />
                <Text style={[styles.summaryCardLabel, { color: currentTheme.secondaryText }]}>Remaining</Text>
              </View>
              <Text style={[styles.summaryCardValue, { color: budgetRemaining >= 0 ? '#10B981' : '#EF4444' }]}>
                {currencySymbol}{Math.abs(budgetRemaining).toFixed(0)}
              </Text>
            </View>
          )}
        </View>

        {/* Expense Pie Chart */}
        {pieChartInfo.total > 0 ? (
          <View style={[styles.chartWrapper, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <ExpensesPieChart
              data={pieChartInfo.data}
              theme={currentTheme}
              title={`Breakdown - ${currencySymbol}${pieChartInfo.total.toFixed(0)}`}
              currencySymbol={currencySymbol}
            />
          </View>
        ) : (
          <View style={[styles.emptyCard, { backgroundColor: currentTheme.card }]}>
            <Text style={[styles.emptyText, { color: currentTheme.secondaryText }]}>No expenses in this period</Text>
          </View>
        )}

        {/* Top Spending Categories */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Top Categories</Text>
          <View style={[styles.categoriesCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            {getTopCategories().length > 0 ? (
              getTopCategories().map((cat, idx) => (
                <View key={idx} style={[styles.categoryRow, { borderBottomColor: currentTheme.border, borderBottomWidth: idx < getTopCategories().length - 1 ? 1 : 0 }]}>
                  <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryName, { color: currentTheme.text }]}>{cat.category}</Text>
                    {cat.budget && (
                      <Text style={[styles.categoryBudget, { color: currentTheme.secondaryText }]}>
                        Budget: {currencySymbol}{cat.budget.toFixed(0)}
                      </Text>
                    )}
                  </View>
                  <View style={styles.categoryValues}>
                    <Text style={[styles.expenseAmount, { color: '#EF4444' }]}>
                      {currencySymbol}{cat.expense.toFixed(0)}
                    </Text>
                    {cat.budget && (
                      <Text style={[styles.budgetStatus, { color: cat.expense > cat.budget ? '#EF4444' : '#22C55E' }]}>
                        {cat.expense > cat.budget ? '⚠️' : '✓'} {((cat.expense / cat.budget) * 100).toFixed(0)}%
                      </Text>
                    )}
                  </View>
                </View>
              ))
            ) : (
              <Text style={[styles.emptyText, { color: currentTheme.secondaryText }]}>No spending data</Text>
            )}
          </View>
        </View>

        {/* Monthly Trend Table */}
        {timePeriod !== 'month' && (
          <View style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Monthly Trends</Text>
            <View style={[styles.trendTableWrapper, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              {/* Table Header */}
              <View style={[styles.trendTableRow, styles.trendTableHeader, { borderBottomColor: currentTheme.border }]}>
                <Text style={[styles.trendTableCell, styles.trendTableHeaderText, { color: currentTheme.text, flex: 1 }]}>Month</Text>
                <Text style={[styles.trendTableCell, styles.trendTableHeaderText, { color: '#22C55E', flex: 1 }]}>Income</Text>
                <Text style={[styles.trendTableCell, styles.trendTableHeaderText, { color: '#EF4444', flex: 1 }]}>Expense</Text>
                <Text style={[styles.trendTableCell, styles.trendTableHeaderText, { color: currentTheme.accent, flex: 1 }]}>Net</Text>
              </View>

              {/* Table Rows */}
              {months.map((month, idx) => {
                const data = monthData[month.key];
                const net = data.income - data.expense;
                return (
                  <Animated.View
                    key={month.key}
                    style={[
                      styles.trendTableRow,
                      { borderBottomColor: currentTheme.border, transform: [{ scale: scaleAnims[idx] }] },
                      idx < months.length - 1 && { borderBottomWidth: 1 },
                    ]}
                  >
                    <Text style={[styles.trendTableCell, { color: currentTheme.text, flex: 1 }]}>{month.name}</Text>
                    <Text style={[styles.trendTableCell, { color: '#22C55E', flex: 1 }]}>+{currencySymbol}{data.income.toFixed(0)}</Text>
                    <Text style={[styles.trendTableCell, { color: '#EF4444', flex: 1 }]}>-{currencySymbol}{data.expense.toFixed(0)}</Text>
                    <Text style={[styles.trendTableCell, { color: net >= 0 ? '#22C55E' : '#EF4444', flex: 1 }]}>
                      {net >= 0 ? '+' : ''}{currencySymbol}{net.toFixed(0)}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  scrollView: {
  },
  scrollContent: {
    paddingBottom: 30,
    paddingTop: 2,
  },
  filterSection: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 6,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  filterButtonsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1.2,
    flex: 1,
    alignItems: 'center',
    minWidth: '22%',
  },
  filterButtonText: {
    fontSize: 11,
    fontWeight: '700',
  },
  summaryCardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 10,
    marginTop: 4,
    justifyContent: 'space-between',
  },
  summaryCard: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.2,
  },
  summaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  summaryCardLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryCardValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  chartWrapper: {
    marginHorizontal: 16,
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.2,
    marginBottom: 12,
  },
  emptyCard: {
    marginHorizontal: 16,
    paddingVertical: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionContainer: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  categoriesCard: {
    borderRadius: 12,
    borderWidth: 1.2,
    overflow: 'hidden',
  },
  categoryRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  categoryBudget: {
    fontSize: 12,
    fontWeight: '500',
  },
  categoryValues: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  budgetStatus: {
    fontSize: 12,
    fontWeight: '700',
  },
  trendTableWrapper: {
    borderRadius: 12,
    borderWidth: 1.2,
    overflow: 'hidden',
    marginBottom: 2,
  },
  trendTableRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  trendTableHeader: {
    backgroundColor: 'transparent',
  },
  trendTableHeaderText: {
    fontWeight: '800',
    fontSize: 12,
  },
  trendTableCell: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  bottomPadding: {
    height: 20,
  },
});
