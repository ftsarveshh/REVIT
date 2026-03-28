import React from 'react';
import { View, StyleSheet } from 'react-native';

// Helper function to convert hex color to rgba
const hexToRgba = (hex: string, alpha: number): string => {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  // Parse hex to RGB
  const r = parseInt(cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

interface CompletionCellProps {
  completed: boolean;
  isToday?: boolean;
  size?: number;
  color?: string;
  style?: any;
  shape?: 'rounded_square' | 'circle';
}

const CompletionCell = React.memo(({ completed, isToday, size = 10, color = '#FF9800', style, shape = 'rounded_square' }: CompletionCellProps) => {
CompletionCell.displayName = 'CompletionCell';
  const borderRadius = shape === 'circle' ? size / 2 : Math.round(size / 3);
  
  return (
    <View
      style={[
        styles.cell,
        {
          width: size,
          height: size,
          borderRadius: borderRadius,
          backgroundColor: completed ? color : hexToRgba(color, 0.25),
          borderWidth: isToday ? 1.2 : 0.4,
          borderColor: isToday ? color : hexToRgba(color, 0.35),
          opacity: 1,
        },
        style,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  cell: {
    margin: 1.5,  // No default margin; explicit margin passed via style prop
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default CompletionCell;
