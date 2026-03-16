import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import { DollarSign, TrendingUp, TrendingDown } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { getMonthName, getCurrentMonthYear } from '@/utilities/dateUtils';

export default function SpendingScreen() {
  const {
    transactions,
    theme,
    currencySymbol,
  } = useApp();

  const currentTheme = THEME_CONFIG[theme];

  const [scaleAnims] = useState(Array(12).fill(null).map(() => new Animated.Value(0)));

  // Get 12-month spending data
  const getMonthlySpendingData = () => {
    const today = new Date();
    const months = [];
    const monthData = {
      income: {} as Record<string, number>,
      expense: {} as Record<string, number>,
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];

    // Get data for past 12 months (including current month)
    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthName = monthNames[month];

      months.push({ 
        name: monthName.substring(0, 3), 
        fullName: monthName, 
        year, 
        month: month + 1,
        key: monthKey 
      });

      monthData.income[monthKey] = 0;
      monthData.expense[monthKey] = 0;
    }

    // Aggregate transactions by month
    transactions.forEach(tx => {
      const txDate = new Date(tx.date);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();
      const monthKey = `${txYear}-${String(txMonth + 1).padStart(2, '0')}`;

      if (monthData.income.hasOwnProperty(monthKey)) {
        if (tx.type === 'income') {
          monthData.income[monthKey] += tx.amount;
        } else {
          monthData.expense[monthKey] += tx.amount;
        }
      }
    });

    return { months, monthData };
  };

  const { months: monthsList, monthData: monthlyData } = getMonthlySpendingData();

  // Animate rows on load
  useEffect(() => {
    monthsList.reverse().forEach((_, index) => {
      Animated.spring(scaleAnims[index], {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    });
  }, [transactions]);

  // Calculate totals
  const totalIncome = Object.values(monthlyData.income).reduce((a, b) => a + b, 0);
  const totalExpense = Object.values(monthlyData.expense).reduce((a, b) => a + b, 0);
  const totalNet = totalIncome - totalExpense;

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Spending</Text>
        <Text style={[styles.subtitle, { color: currentTheme.secondaryText }]}>
          12-Month Overview
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Statistics */}
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: '#22C55E' + '20' }]}>
                <TrendingUp size={24} color="#22C55E" />
              </View>
              <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Total Income</Text>
              <Text style={[styles.summaryValue, { color: '#22C55E' }]}>
                {currencySymbol}{(totalIncome / 1000).toFixed(1)}k
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: '#EF4444' + '20' }]}>
                <TrendingDown size={24} color="#EF4444" />
              </View>
              <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Total Expense</Text>
              <Text style={[styles.summaryValue, { color: '#EF4444' }]}>
                {currencySymbol}{(totalExpense / 1000).toFixed(1)}k
              </Text>
            </View>

            <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />

            <View style={styles.summaryItem}>
              <View style={[styles.summaryIcon, { backgroundColor: (totalNet >= 0 ? '#22C55E' : '#EF4444') + '20' }]}>
                <DollarSign size={24} color={totalNet >= 0 ? '#22C55E' : '#EF4444'} />
              </View>
              <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Net Balance</Text>
              <Text style={[styles.summaryValue, { color: totalNet >= 0 ? '#22C55E' : '#EF4444' }]}>
                {totalNet >= 0 ? '+' : ''}{currencySymbol}{(totalNet / 1000).toFixed(1)}k
              </Text>
            </View>
          </View>
        </View>

        {/* Spending Table */}
        <View style={styles.tableSection}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Monthly Breakdown</Text>
          
          <View style={[styles.tableWrapper, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            {/* Header Row */}
            <View style={[styles.tableRow, styles.tableHeaderRow, { backgroundColor: currentTheme.tertiaryBackground, borderBottomColor: currentTheme.border }]}>
              <View style={styles.monthCellHeader}>
                <Text style={[styles.headerCellText, { color: currentTheme.text }]}>Month</Text>
              </View>
              <View style={styles.valueCellHeader}>
                <Text style={[styles.headerCellText, { color: '#22C55E', fontWeight: '700' }]}>Income</Text>
              </View>
              <View style={styles.valueCellHeader}>
                <Text style={[styles.headerCellText, { color: '#EF4444', fontWeight: '700' }]}>Expense</Text>
              </View>
              <View style={styles.valueCellHeader}>
                <Text style={[styles.headerCellText, { color: currentTheme.text, fontWeight: '700' }]}>Net</Text>
              </View>
            </View>

            {/* Data Rows */}
            {[...monthsList].reverse().map((month, idx) => {
              const monthKey = month.key;
              const monthIncome = monthlyData.income[monthKey] || 0;
              const monthExpense = monthlyData.expense[monthKey] || 0;
              const monthNet = monthIncome - monthExpense;
              const isPositive = monthNet >= 0;

              return (
                <Animated.View
                  key={monthKey}
                  style={[
                    styles.tableRowWrapper,
                    {
                      transform: [{ scale: scaleAnims[idx] || 1 }],
                      opacity: scaleAnims[idx] || 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.tableRow,
                      { 
                        backgroundColor: currentTheme.card,
                        borderBottomColor: currentTheme.border
                      }
                    ]}
                  >
                    <View style={styles.monthCell}>
                      <Text style={[styles.monthName, { color: currentTheme.text }]}>
                        {month.fullName}
                      </Text>
                      <Text style={[styles.monthYear, { color: currentTheme.secondaryText }]}>
                        {month.year}
                      </Text>
                    </View>
                    <View style={styles.valueCell}>
                      <Text style={[styles.cellValue, { color: '#22C55E' }]}>
                        {monthIncome > 0 ? currencySymbol + (monthIncome / 1000).toFixed(1) + 'k' : '—'}
                      </Text>
                    </View>
                    <View style={styles.valueCell}>
                      <Text style={[styles.cellValue, { color: '#EF4444' }]}>
                        {monthExpense > 0 ? currencySymbol + (monthExpense / 1000).toFixed(1) + 'k' : '—'}
                      </Text>
                    </View>
                    <View style={styles.valueCell}>
                      <Text style={[styles.cellValue, { color: isPositive ? '#22C55E' : '#EF4444' }]}>
                        {isPositive ? '+' : ''}{currencySymbol}{(monthNet / 1000).toFixed(1)}k
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              );
            })}
          </View>
        </View>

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
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  summaryCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 60,
    marginHorizontal: 8,
  },
  tableSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  tableWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tableRowWrapper: {
    borderBottomWidth: 1,
  },
  tableHeaderRow: {
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  monthCellHeader: {
    flex: 1.2,
    justifyContent: 'center',
  },
  valueCellHeader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 8,
  },
  monthCell: {
    flex: 1.2,
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
  },
  valueCell: {
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 12,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  monthName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  monthYear: {
    fontSize: 12,
    fontWeight: '400',
  },
  headerCellText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cellValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  bottomPadding: {
    height: 40,
  },
});
