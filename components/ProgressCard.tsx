import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface ProgressData {
  metric: 'weight' | 'bmi';
  currentValue: number;
  previousValue: number;
  unit: string;
  goal?: 'lose' | 'gain' | 'maintain';
}

interface ProgressCardProps {
  title: string;
  data: ProgressData[];
  description?: string;
}

export default function ProgressCard({ title, data, description }: ProgressCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  // Safe number formatting
  const safeNumber = (value: any, fallback: number = 0, decimals: number = 1): string => {
    try {
      const num = typeof value === 'number' ? value : parseFloat(value);
      return isNaN(num) ? fallback.toFixed(decimals) : num.toFixed(decimals);
    } catch {
      return fallback.toFixed(decimals);
    }
  };

  const getProgressIndicator = (metric: ProgressData) => {
    const diff = metric.currentValue - metric.previousValue;
    const isWeightMetric = metric.metric === 'weight';
    const isGoalLoss = metric.goal === 'lose';

    // Determine if progress is positive (good)
    let isPositive = false;
    if (isWeightMetric) {
      isPositive = isGoalLoss ? diff < 0 : diff > 0; // Loss: negative is good, Gain: positive is good
    } else {
      isPositive = isGoalLoss ? diff < 0 : diff > 0; // BMI: Loss goal means lower is good
    }

    const absDiff = Math.abs(diff);
    const percentChange = (absDiff / metric.previousValue) * 100;

    const icon = diff === 0 
      ? <Minus size={20} color="#8B5CF6" />
      : isPositive 
        ? <TrendingUp size={20} color="#22C55E" />
        : <TrendingDown size={20} color="#EF4444" />;

    const color = diff === 0 ? '#8B5CF6' : isPositive ? '#22C55E' : '#EF4444';
    const label = diff === 0 ? 'No Change' : isPositive ? 'Good Progress' : 'Reverse Progress';

    return {
      icon,
      color,
      label,
      diff: isPositive ? -absDiff : absDiff, // Display as negative for weight loss
      percentChange: isPositive ? -percentChange : percentChange,
    };
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      <Text style={[styles.title, { color: currentTheme.text }]}>{title}</Text>
      {description && (
        <Text style={[styles.description, { color: currentTheme.secondaryText }]}>{description}</Text>
      )}

      <View style={styles.metricsContainer}>
        {data.map((metric, index) => {
          const progress = getProgressIndicator(metric);
          const metricLabel = metric.metric === 'weight' ? 'Weight' : 'BMI';

          return (
            <View key={index} style={[styles.metricRow, { borderBottomColor: currentTheme.border, borderBottomWidth: index < data.length - 1 ? 1 : 0 }]}>
              <View style={styles.metricInfo}>
                <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>{metricLabel}</Text>
                <View style={styles.valuesRow}>
                  <Text style={[styles.currentValue, { color: currentTheme.text }]}>
                    {safeNumber(metric.currentValue, 0, 1)} {metric.unit}
                  </Text>
                  <Text style={[styles.previousValue, { color: currentTheme.secondaryText }]}>
                    (was {safeNumber(metric.previousValue, 0, 1)})
                  </Text>
                </View>
              </View>

              <View style={[styles.progressIndicator, { backgroundColor: progress.color + '15' }]}>
                <View style={styles.iconContainer}>
                  {progress.icon}
                </View>
                <View style={styles.progressText}>
                  <Text style={[styles.progressValue, { color: progress.color }]}>
                    {progress.diff < 0 ? '-' : '+'}{safeNumber(Math.abs(progress.diff), 0, 1)}
                  </Text>
                  <Text style={[styles.progressPercentage, { color: progress.color, fontSize: 11 }]}>
                    {safeNumber(Math.abs(progress.percentChange), 0, 1)}%
                  </Text>
                  <Text style={[styles.progressLabel, { color: progress.color, fontSize: 9 }]}>
                    {progress.label}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {data.length === 0 && (
        <Text style={[styles.emptyText, { color: currentTheme.secondaryText }]}>
          No progress data available. Start tracking your measurements!
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    marginBottom: 14,
    lineHeight: 18,
  },
  metricsContainer: {
    marginTop: 12,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  metricInfo: {
    flex: 1,
    paddingRight: 12,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  valuesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currentValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  previousValue: {
    fontSize: 12,
  },
  progressIndicator: {
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    minWidth: 70,
  },
  iconContainer: {
    marginBottom: 4,
  },
  progressText: {
    alignItems: 'center',
  },
  progressValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  progressPercentage: {
    fontWeight: '600',
    marginTop: 2,
  },
  progressLabel: {
    fontWeight: '500',
    marginTop: 1,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
    fontStyle: 'italic',
  },
});
