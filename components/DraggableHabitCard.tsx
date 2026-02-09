import React, { useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { MaterialIcons } from '@expo/vector-icons';
import { THEME_CONFIG, Habit } from '@/providers/AppProvider';

interface DraggableHabitCardProps {
  habit: Habit;
  index: number;
  totalHabits: number;
  isDragging: boolean;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  theme: typeof THEME_CONFIG['dark'];
}

const CARD_HEIGHT = 95;

const DraggableHabitCard = React.memo(function DraggableHabitCard({
  habit,
  index,
  totalHabits,
  isDragging,
  onMoveUp,
  onMoveDown,
  theme,
}: DraggableHabitCardProps) {
  // Simple press animations
  const upButtonScale = useRef(new Animated.Value(1)).current;
  const downButtonScale = useRef(new Animated.Value(1)).current;

  // Check if buttons should be disabled
  const canMoveUp = index > 0;
  const canMoveDown = index < totalHabits - 1;

  // Handle move up with haptic feedback
  const handleMoveUp = useCallback(() => {
    if (canMoveUp && onMoveUp) {
      // Button press animation
      Animated.sequence([
        Animated.timing(upButtonScale, {
          toValue: 0.85,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(upButtonScale, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start();

      // Haptic feedback for button press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Call parent to move habit
      onMoveUp(index);
    }
  }, [index, canMoveUp, onMoveUp, upButtonScale]);

  // Handle move down with haptic feedback
  const handleMoveDown = useCallback(() => {
    if (canMoveDown && onMoveDown) {
      // Button press animation
      Animated.sequence([
        Animated.timing(downButtonScale, {
          toValue: 0.85,
          duration: 80,
          useNativeDriver: true,
        }),
        Animated.timing(downButtonScale, {
          toValue: 1,
          duration: 80,
          useNativeDriver: true,
        }),
      ]).start();

      // Haptic feedback for button press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Call parent to move habit
      onMoveDown(index);
    }
  }, [index, canMoveDown, onMoveDown, downButtonScale]);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: isDragging ? theme.card + 'F8' : theme.card,
            borderColor: theme.border,
            borderWidth: 1,
            borderRadius: 14,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 4,
          },
        ]}
      >
        {/* Handle Area */}
        <View style={[styles.handleContainer, { opacity: 0.6 }]}>
          <MaterialIcons
            name="drag-handle"
            size={20}
            color={theme.secondaryText}
          />
        </View>

        {/* Color Badge */}
        <View
          style={[
            styles.colorBadge,
            {
              backgroundColor: habit.color,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 3,
            },
          ]}
        />

        {/* Content Section */}
        <View style={styles.content}>
          {/* Priority Number Badge */}
          <View
            style={[
              styles.priorityBadge,
              {
                backgroundColor: habit.color + '20',
                borderColor: habit.color,
                borderWidth: 1,
              },
            ]}
          >
            <Text
              style={[
                styles.priorityNumber,
                {
                  color: habit.color,
                  fontWeight: '700',
                  fontSize: 12,
                },
              ]}
            >
              #{index + 1}
            </Text>
          </View>
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
                fontWeight: '600',
                fontSize: 15,
              },
            ]}
            numberOfLines={1}
          >
            {habit.title}
          </Text>
        </View>

        {/* Icon Badge */}
        {habit.icon && (
          <View
            style={[
              styles.iconBadge,
              {
                backgroundColor: habit.color + '20',
                borderColor: habit.color + '40',
                borderWidth: 1.5,
              },
            ]}
          >
            <MaterialIcons
              name={habit.icon as any}
              size={16}
              color={habit.color}
            />
          </View>
        )}

        {/* UP/DOWN Arrow Buttons */}
        <View style={styles.buttonContainer}>
          {/* UP Arrow Button */}
          <Animated.View
            style={[
              styles.arrowButton,
              {
                transform: [{ scale: upButtonScale }],
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleMoveUp}
              disabled={!canMoveUp}
              activeOpacity={0.7}
              style={[
                styles.arrowButtonTouchable,
                {
                  backgroundColor: canMoveUp ? theme.accent + '20' : theme.border + '30',
                },
              ]}
            >
              <MaterialIcons
                name="expand-less"
                size={18}
                color={canMoveUp ? theme.accent : theme.secondaryText}
              />
            </TouchableOpacity>
          </Animated.View>

          {/* DOWN Arrow Button */}
          <Animated.View
            style={[
              styles.arrowButton,
              {
                transform: [{ scale: downButtonScale }],
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleMoveDown}
              disabled={!canMoveDown}
              activeOpacity={0.7}
              style={[
                styles.arrowButtonTouchable,
                {
                  backgroundColor: canMoveDown ? theme.accent + '20' : theme.border + '30',
                },
              ]}
            >
              <MaterialIcons
                name="expand-more"
                size={18}
                color={canMoveDown ? theme.accent : theme.secondaryText}
              />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}, (prevProps, nextProps) => {
  // Custom memo comparison for performance
  return (
    prevProps.habit.id === nextProps.habit.id &&
    prevProps.index === nextProps.index &&
    prevProps.totalHabits === nextProps.totalHabits
  );
});

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 14,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  dragIndicator: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 14,
  },
  handleContainer: {
    width: 32,
    height: 95,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -4,
  },
  colorBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  priorityNumber: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  buttonContainer: {
    flexDirection: 'column',
    gap: 4,
    marginLeft: 4,
  },
  arrowButton: {
    width: 32,
    height: 32,
  },
  arrowButtonTouchable: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default DraggableHabitCard;
