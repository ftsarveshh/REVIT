import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Circle, Path, Text as SvgText, Line } from 'react-native-svg';
import { ChartPressEvent } from '@/types';

interface PieChartData {
  label: string;
  value: number;
  color: string;
  percentage: number;
}

interface ExpensesPieChartProps {
  data: PieChartData[];
  size?: number;
  theme: any;
  title?: string;
  currencySymbol?: string;
  onCategoryPress?: (category: string) => void;
}

const ExpensesPieChart: React.FC<ExpensesPieChartProps> = ({
  data,
  size = 220,
  theme,
  title = 'Expense Breakdown',
  currencySymbol = '₹',
  onCategoryPress,
}) => {
  const svgRef = useRef<View>(null);
  const radius = size / 2;
  const center = radius;
  const externalLabelRadius = radius * 1.15; // Distance for external labels
  const lineEndRadius = radius * 0.85; // Where the line connects to slice

  // Check if single slice (100% scenario)
  const isSingleSlice = data.length === 1;

  // Calculate pie slices
  let currentAngle = -Math.PI / 2; // Start from top
  const slices = data.map((item, index) => {
    const sliceAngle = (item.percentage / 100) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const largeArc = sliceAngle > Math.PI ? 1 : 0;

    const path = `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;

    // Calculate label position
    const labelAngle = startAngle + sliceAngle / 2;
    const labelRadius = radius * 0.65;
    const labelX = center + labelRadius * Math.cos(labelAngle);
    const labelY = center + labelRadius * Math.sin(labelAngle);

    // External label position (for small slices)
    const externalLabelX = center + externalLabelRadius * Math.cos(labelAngle);
    const externalLabelY = center + externalLabelRadius * Math.sin(labelAngle);

    // Line end position
    const lineEndX = center + lineEndRadius * Math.cos(labelAngle);
    const lineEndY = center + lineEndRadius * Math.sin(labelAngle);

    currentAngle = endAngle;

    return {
      path,
      color: item.color,
      label: item.label,
      value: item.value,
      percentage: item.percentage,
      labelX,
      labelY,
      externalLabelX,
      externalLabelY,
      lineEndX,
      lineEndY,
      index,
      startAngle,
      endAngle,
    };
  });

  // Function to determine which slice was clicked
  const handleChartPress = (event: ChartPressEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    
    // Calculate offset from center (accounting for SVG viewBox offset)
    const offsetX = locationX - (size + 60) / 2;
    const offsetY = locationY - (size + 60) / 2;
    
    // Calculate angle and radius from tap point
    const angle = Math.atan2(offsetY, offsetX);
    const distance = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
    
    // Check if tap is within the pie chart area
    const innerRadius = radius * 0.35; // Donut hole size
    if (distance < innerRadius || distance > radius + 10) {
      return; // Outside pie area
    }
    
    // Find which slice was clicked
    for (const slice of slices) {
      let sliceStart = slice.startAngle;
      let sliceEnd = slice.endAngle;
      
      // Normalize angles to 0-2π range for comparison
      let normalizedAngle = angle;
      if (normalizedAngle < -Math.PI) normalizedAngle += 2 * Math.PI;
      if (normalizedAngle > Math.PI) normalizedAngle -= 2 * Math.PI;
      
      // Check if angle falls within this slice
      let normalizedStart = sliceStart;
      let normalizedEnd = sliceEnd;
      
      if (normalizedStart < -Math.PI) normalizedStart += 2 * Math.PI;
      if (normalizedEnd < -Math.PI) normalizedEnd += 2 * Math.PI;
      
      if (normalizedStart > Math.PI) normalizedStart -= 2 * Math.PI;
      if (normalizedEnd > Math.PI) normalizedEnd -= 2 * Math.PI;
      
      // Handle wraparound case (slice crosses -π/π boundary)
      if (normalizedStart > normalizedEnd) {
        if (normalizedAngle >= normalizedStart || normalizedAngle <= normalizedEnd) {
          onCategoryPress?.(slice.label);
          return;
        }
      } else {
        if (normalizedAngle >= normalizedStart && normalizedAngle <= normalizedEnd) {
          onCategoryPress?.(slice.label);
          return;
        }
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>

      {data && data.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.secondaryText }]}>
            Add expenses to see breakdown
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.secondaryText }]} >
            Start tracking your spending
          </Text>
        </View>
      ) : data && data.length > 0 && (
        <View style={styles.chartContainer}>
          <TouchableOpacity 
            style={styles.svgWrapper}
            ref={svgRef}
            onPress={handleChartPress}
            activeOpacity={1}
          >
            <Svg width={size + 60} height={size + 60} viewBox={`-30 -30 ${size + 60} ${size + 60}`} pointerEvents="none">
              {/* Background circle for single slice - full colored ring */}
              {isSingleSlice && slices.length > 0 && (
                <Circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill={slices[0].color}
                  opacity="1"
                />
              )}

              {/* Pie slices */}
              {slices.map((slice) => (
                <Path
                  key={slice.index}
                  d={slice.path}
                  fill={slice.color}
                  stroke={isSingleSlice ? "none" : theme.secondaryBackground}
                  strokeWidth={isSingleSlice ? "0" : "1.5"}
                  opacity="1"
                />
              ))}

              {/* Labels: Inside for large slices, Outside with line for small slices */}
              {slices.map((slice) => {
                // For single slice, always show inside regardless of size
                const isSmallSlice = !isSingleSlice && slice.percentage < 10;
                const showLabel = true; // Show all labels now

                if (!showLabel) return null;

                if (isSmallSlice) {
                  // Small slice: show label outside with connecting line
                  return (
                    <React.Fragment key={`text-${slice.index}`}>
                      {/* Connecting line from slice to label */}
                      <Line
                        x1={slice.lineEndX}
                        y1={slice.lineEndY}
                        x2={slice.externalLabelX}
                        y2={slice.externalLabelY}
                        stroke={slice.color}
                        strokeWidth="1.5"
                        opacity="0.7"
                      />
                      {/* External label background - removed rx attribute as it's not valid for Path */}
                      <Path
                        d={`M ${slice.externalLabelX - 28} ${slice.externalLabelY - 14} L ${slice.externalLabelX + 28} ${slice.externalLabelY - 14} L ${slice.externalLabelX + 28} ${slice.externalLabelY + 14} L ${slice.externalLabelX - 28} ${slice.externalLabelY + 14} Z`}
                        fill={slice.color}
                        opacity="0.85"
                      />
                      {/* Label text */}
                      <SvgText
                        x={slice.externalLabelX}
                        y={slice.externalLabelY - 2}
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFFFFF"
                        textAnchor="middle"
                      >
                        {slice.label}
                      </SvgText>
                      <SvgText
                        x={slice.externalLabelX}
                        y={slice.externalLabelY + 10}
                        fontSize="9"
                        fontWeight="600"
                        fill="#FFFFFF"
                        textAnchor="middle"
                      >
                        {slice.percentage.toFixed(0)}%
                      </SvgText>
                    </React.Fragment>
                  );
                } else {
                  // Large slice or single slice: show label inside
                  return (
                    <React.Fragment key={`text-${slice.index}`}>
                      <SvgText
                        x={slice.labelX}
                        y={slice.labelY - 6}
                        fontSize={isSingleSlice ? "16" : "12"}
                        fontWeight="700"
                        fill="#FFFFFF"
                        textAnchor="middle"
                      >
                        {slice.label}
                      </SvgText>
                      <SvgText
                        x={slice.labelX}
                        y={slice.labelY + 8}
                        fontSize={isSingleSlice ? "14" : "12"}
                        fontWeight="700"
                        fill="#FFFFFF"
                        textAnchor="middle"
                      >
                        {slice.percentage.toFixed(0)}%
                      </SvgText>
                    </React.Fragment>
                  );
                }
              })}
            </Svg>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 0,
    padding: 0,
    marginBottom: 0,
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  chartContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  svgWrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 6,
  },
});

export default ExpensesPieChart;
