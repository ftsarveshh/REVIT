import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface ChartCardProps {
  title: string;
  data: { day: string; value: number }[];
  maxValue: number;
  color: string;
}

export default function ChartCard({ title, data, maxValue, color }: ChartCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const gridLines = [0, 25, 50, 75, 100];
  const yAxisValues = gridLines.map(percent => Math.round((percent / 100) * maxValue));
  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      <Text style={[styles.title, { color: currentTheme.text }]}>{title}</Text>
      <View style={styles.chartWrapper}>
        <View style={styles.yAxis}>
          {yAxisValues.reverse().map((value, index) => (
            <Text key={index} style={[styles.yAxisLabel, { color: currentTheme.secondaryText }]}>{value}</Text>
          ))}
        </View>
        <View style={styles.chartArea}>
          <View style={styles.gridLinesContainer}>
            {gridLines.map((_, index) => (
              <View key={index} style={[styles.gridLine, { backgroundColor: currentTheme.border }]} />
            ))}
          </View>
          <View style={styles.chartContainer}>
            {data.map((item, index) => {
              const height = (item.value / maxValue) * 100;
              return (
                <View key={index} style={styles.barWrapper}>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${height}%`,
                          backgroundColor: color,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.daysLabelRow}>
            {dayLabels.map((label, index) => (
              <View key={index} style={styles.dayLabelWrapper}>
                <Text style={[styles.dayLabel, { color: currentTheme.text }]}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  chartWrapper: {
    flexDirection: 'row',
    height: 100,
  },
  yAxis: {
    width: 35,
    justifyContent: 'space-between',
    paddingRight: 8,
    paddingVertical: 0,
  },
  yAxisLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  chartArea: {
    flex: 1,
    position: 'relative',
  },
  gridLinesContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  gridLine: {
    height: 1,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: '100%',
    paddingBottom: 0,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    width: '80%',
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 2,
  },
  daysLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 20,
    alignItems: 'center',
  },
  dayLabelWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
