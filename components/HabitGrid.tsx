import React, { useState, useMemo, useCallback, forwardRef, useImperativeHandle, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  ScrollView,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { Plus, X } from 'lucide-react-native';
import { useApp, THEME_CONFIG, Habit } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import HabitCardList from './HabitCardList';
import HabitCardTile from './HabitCardTile';
import HabitDetailModal from './HabitDetailModal';
import DraggableHabitCard from './DraggableHabitCard';
import { MaterialIcons } from '@expo/vector-icons';

// Color presets for habit selection (exactly 15 distinct colors)
const HABIT_COLORS = [
  '#3B82F6', // Blue
  '#84CC16', // Green
  '#DC2626', // Red
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#14B8A6', // Teal
  '#F97316', // Orange
  '#FFB300', // Gold
  '#FF7043', // Deep Orange
  '#00B8D4', // Cyan
  '#FFD600', // Yellow
  '#C51162', // Magenta
  '#00C853', // Emerald
  '#A7FFEB', // Mint
];

interface HabitGridProps {
  habits: Habit[];
}

// ==================== REORDERABLE HABIT ITEM ====================
interface ReorderableHabitItemProps {
  habit: Habit;
  index: number;
  isSelected: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  theme: typeof THEME_CONFIG['dark'];
}

const ReorderableHabitItem = React.memo(function ReorderableHabitItem({
  habit,
  index,
  isSelected,
  onMoveUp,
  onMoveDown,
  theme,
}: ReorderableHabitItemProps) {
  return (
    <View
      style={[
        styles.reorderItem,
        {
          backgroundColor: theme.card,
          borderColor: isSelected ? theme.accent : theme.border,
          borderWidth: isSelected ? 2 : 1,
        },
      ]}
    >
      <View style={styles.reorderItemContent}>
        <MaterialIcons name="drag-handle" size={24} color={theme.secondaryText} />
        <View
          style={[
            styles.habitColorBox,
            { backgroundColor: habit.color },
          ]}
        />
        <Text style={[styles.reorderItemText, { color: theme.text }]}>
          {index + 1}. {habit.title}
        </Text>
      </View>
      <View style={styles.reorderItemButtons}>
        <TouchableOpacity
          style={[styles.smallButton, { backgroundColor: 'rgba(52, 211, 153, 0.2)' }]}
          onPress={onMoveUp}
        >
          <MaterialIcons name="arrow-upward" size={18} color="#34D399" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.smallButton, { backgroundColor: 'rgba(239, 68, 68, 0.2)' }]}
          onPress={onMoveDown}
        >
          <MaterialIcons name="arrow-downward" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default forwardRef(function HabitGrid({ habits }: HabitGridProps, ref) {
  const { habitLogs, addHabit, removeHabit, updateHabit, reorderHabits, updateHabitLog, theme, gridShape } = useApp();
  const { showAlert, showSuccess, showWarning } = useAlert();
  const currentTheme = THEME_CONFIG[theme];

  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [selectedHabitForModal, setSelectedHabitForModal] = useState<Habit | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [selectedColor, setSelectedColor] = useState(HABIT_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  
  // Sequence management state
  const [orderedHabits, setOrderedHabits] = useState<Habit[]>(habits);
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollOffsetRef = useRef<number>(0);

  // ⚡ PERFORMANCE OPTIMIZATION: Memoize habitLogsMap with strict dependency
  // Map is only recreated when habitLogs array actually changes
  // This is the SINGLE SOURCE OF TRUTH for habit data
  const habitLogsMap = useMemo(() => {
    const map = new Map<string, any>();
    habitLogs.forEach((log) => {
      map.set(`${log.habitId}|${log.date}`, log);
    });
    return map;
  }, [habitLogs]);

  // ⚡ CRITICAL FIX: Use useEffect to sync orderedHabits, not useMemo
  // useMemo is for returning values, not for side effects
  // This prevents state update loops and unnecessary re-renders
  React.useEffect(() => {
    setOrderedHabits(habits);
  }, [habits]);

  // Maximum habit limit
  const MAX_HABITS = 20;
  const hasReachedLimit = habits.length >= MAX_HABITS;

  // Expose openAddModal and toggleReorderMode methods
  useImperativeHandle(ref, () => ({
    openAddModal: () => setShowAddModal(true),
    toggleReorderMode: () => {
      if (!isReorderMode) {
        setOrderedHabits([...habits]);
      }
      setIsReorderMode(!isReorderMode);
    },
  }), [isReorderMode, habits]);

  const handleAddHabit = useCallback(() => {
    // Check if user has reached the maximum habit limit
    if (hasReachedLimit) {
      showWarning(
        'Habit Limit Reached',
        `You can create a maximum of ${MAX_HABITS} habits. Please delete a habit before adding a new one.`
      );
      return;
    }

    if (newHabitTitle.trim() && selectedIcon) {
      const newHabit: Habit = {
        id: Date.now().toString(),
        title: newHabitTitle,
        color: selectedColor,
        icon: selectedIcon,
        completed: false,
        streak: 0,
      };
      addHabit(newHabit);
      setNewHabitTitle('');
      setSelectedColor(HABIT_COLORS[0]);
      setSelectedIcon(null);
      setShowAddModal(false);
    }
  }, [newHabitTitle, selectedColor, selectedIcon, addHabit, hasReachedLimit]);

  const handleEditHabit = useCallback((habit: Habit) => {
    setEditingHabit(habit);
    setNewHabitTitle(habit.title);
    setSelectedColor(habit.color);
    setSelectedIcon(habit.icon || null);
    setShowEditModal(true);
  }, []);

  const handleSaveEditHabit = useCallback(() => {
    if (editingHabit && newHabitTitle.trim() && selectedIcon) {
      const updatedHabit: Habit = {
        ...editingHabit,
        title: newHabitTitle,
        color: selectedColor,
        icon: selectedIcon,
      };
      updateHabit(editingHabit.id, {
        title: newHabitTitle,
        color: selectedColor,
        icon: selectedIcon,
      });
      setNewHabitTitle('');
      setSelectedColor(HABIT_COLORS[0]);
      setSelectedIcon(null);
      setEditingHabit(null);
      setShowEditModal(false);
    }
  }, [editingHabit, newHabitTitle, selectedColor, selectedIcon, updateHabit]);

  const handleDeleteHabit = useCallback((habitId: string) => {
    removeHabit(habitId);
  }, [removeHabit]);

  const handleToggleDay = useCallback(
    (habitId: string, date: string) => {
      // Optimized: Use habitLogsMap for O(1) lookup instead of .find()
      const key = `${habitId}|${date}`;
      const existingLog = habitLogsMap.get(key);
      updateHabitLog(habitId, date, !existingLog?.completed);
    },
    [habitLogsMap, updateHabitLog]
  );

  // Drag-drop handlers
  const handleMoveHabit = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= orderedHabits.length || toIndex >= orderedHabits.length) {
      return;
    }
    
    const newHabits = [...orderedHabits];
    const [movedItem] = newHabits.splice(fromIndex, 1);
    newHabits.splice(toIndex, 0, movedItem);
    setOrderedHabits(newHabits);
  }, [orderedHabits]);

  // Real-time position change handler - swaps immediately as user drags
  const handlePositionChange = useCallback((fromIndex: number, toIndex: number) => {
    handleMoveHabit(fromIndex, toIndex);
  }, [handleMoveHabit]);

  const handleSaveHabitOrder = useCallback(async () => {
    try {
      await reorderHabits(orderedHabits);
      setIsReorderMode(false);
      showSuccess('Success', 'Habit order updated successfully');
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Error',
        message: 'Failed to save habit order',
        buttons: [{ text: 'OK' }],
      });
      console.error('Error saving habit order:', error);
      // Revert to original order
      setOrderedHabits([...habits]);
    }
  }, [orderedHabits, reorderHabits, habits, showSuccess, showAlert]);

  const handleCancelReorder = useCallback(() => {
    setOrderedHabits([...habits]);
    setIsReorderMode(false);
  }, [habits]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: currentTheme.background },
      ]}
    >

      {isReorderMode ? (
        <>
          {/* Reorder Mode UI */}
          <View style={[styles.reorderHeader, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
            <View style={styles.reorderHeaderContent}>
              <MaterialIcons name="unfold-more" size={22} color={currentTheme.accent} />
              <View style={styles.reorderHeaderText}>
                <Text style={[styles.reorderTitle, { color: currentTheme.text }]}>
                  Organize Your Habits
                </Text>
                <Text style={[styles.reorderSubtitle, { color: currentTheme.secondaryText }]}>
                  Drag to rearrange ({orderedHabits.length} habits)
                </Text>
              </View>
            </View>
            <View style={styles.reorderActions}>
              <TouchableOpacity
                style={[styles.reorderButton, { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: '#EF4444', borderWidth: 1.5 }]}
                onPress={handleCancelReorder}
              >
                <MaterialIcons name="close" size={18} color="#EF4444" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.reorderButton, { backgroundColor: '#22C55E' }]}
                onPress={handleSaveHabitOrder}
              >
                <MaterialIcons name="check" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Reorder List with Draggable Cards */}
          <ScrollView
            ref={scrollViewRef}
            style={styles.reorderContainer}
            contentContainerStyle={styles.reorderContent}
            showsVerticalScrollIndicator={true}
            scrollEnabled={true}
            pointerEvents="box-only"
            scrollEventThrottle={16}
            nestedScrollEnabled={false}
            onScroll={(e) => {
              scrollOffsetRef.current = e.nativeEvent.contentOffset.y;
            }}
          >
            {orderedHabits.map((habit, index) => (
              <DraggableHabitCard
                key={habit.id}
                habit={habit}
                index={index}
                totalHabits={orderedHabits.length}
                isDragging={false}
                onMoveUp={() => {
                  if (index > 0) {
                    handleMoveHabit(index, index - 1);
                  }
                }}
                onMoveDown={() => {
                  if (index < orderedHabits.length - 1) {
                    handleMoveHabit(index, index + 1);
                  }
                }}
                onEdit={(habit) => {
                  setEditingHabit(habit);
                  setShowEditModal(true);
                }}
                onDelete={(habitId) => {
                  removeHabit(habitId);
                }}
                theme={currentTheme}
              />
            ))}
            <View style={styles.reorderBottomPadding} />
          </ScrollView>
        </>
      ) : (
        <>
          {viewMode === 'list' && (
            <FlatList
              data={habits}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <HabitCardList
                  habit={item}
                  habitLogsMap={habitLogsMap}
                  theme={currentTheme}
                  onDayPress={handleToggleDay}
                  onPress={setSelectedHabitForModal}
                  onEdit={handleEditHabit}
                  onDelete={handleDeleteHabit}
                  gridShape={gridShape}
                />
              )}
              contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
              showsVerticalScrollIndicator={false}
              maxToRenderPerBatch={5}
              updateCellsBatchingPeriod={100}
              removeClippedSubviews={true}
              scrollEventThrottle={32}
              initialNumToRender={3}
        />
      )}

      {viewMode === 'card' && (
        <FlatList
          data={habits}
          keyExtractor={item => item.id}
          numColumns={3}
          renderItem={({ item }) => (
            <HabitCardTile
              habit={item}
              habitLogsMap={habitLogsMap}
              theme={currentTheme}
              onDayPress={handleToggleDay}
              onPress={setSelectedHabitForModal}
              onEdit={handleEditHabit}
              onDelete={handleDeleteHabit}
              gridShape={gridShape}
            />
          )}
          contentContainerStyle={{ padding: 6, paddingBottom: 120, alignItems: 'center' }}
          showsVerticalScrollIndicator={false}
          maxToRenderPerBatch={6}
          updateCellsBatchingPeriod={100}
          removeClippedSubviews={true}
          scrollEventThrottle={32}
          initialNumToRender={3}
        />
      )}

      {/* Floating Menu Bar */}
        </>
      )}

      {!isReorderMode && (
        <View style={[styles.floatingMenu, { backgroundColor: currentTheme.secondaryBackground }]}>
          <TouchableOpacity
            style={[
              styles.menuButton,
              viewMode === 'list' && { backgroundColor: currentTheme.accent },
            ]}
            onPress={() => setViewMode('list')}
          >
            <Text style={[styles.menuIcon, { color: viewMode === 'list' ? '#FFFFFF' : currentTheme.secondaryText }]}>
            ≡
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.menuButton,
            viewMode === 'card' && { backgroundColor: currentTheme.accent },
          ]}
          onPress={() => setViewMode('card')}
        >
          <Text style={[styles.menuIcon, { color: viewMode === 'card' ? '#FFFFFF' : currentTheme.secondaryText }]}>
            ⊞
          </Text>
        </TouchableOpacity>
      </View>
      )}

      {/* Add Habit Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: currentTheme.secondaryBackground },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                Add New Habit
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: currentTheme.tertiaryBackground,
                  color: currentTheme.text,
                  borderColor: currentTheme.border,
                },
              ]}
              placeholder="Habit name (e.g., Morning Run)"
              placeholderTextColor={currentTheme.secondaryText}
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={[styles.colorLabel, { color: currentTheme.text }]}>
                Add New Habit ({habits.length}/{MAX_HABITS})
              </Text>
              {hasReachedLimit && (
                <Text style={[styles.colorLabel, { color: '#FF6B6B', fontSize: 12 }]}>
                  Limit reached
                </Text>
              )}
            </View>

            <Text style={[styles.colorLabel, { color: currentTheme.text }]}>
              Select Color
            </Text>
            <View style={styles.colorGrid}>
              {HABIT_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Text style={styles.colorCheckmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.colorLabel, { color: currentTheme.text }]}>Select Symbol</Text>
            <ScrollView style={{ maxHeight: 180, marginBottom: 20 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
              {[
                // Only valid MaterialIcons names from @expo/vector-icons/MaterialIcons
                'fitness-center', // fitness
                'directions-walk', // walking
                'directions-run', // running
                'spa', // yoga/self-care
                'book', // reading
                'school', // studying/learning
                'opacity', // water intake
                'bedtime', // sleep
                'restaurant', // diet/food
                'edit', // writing/journaling
                'code', // coding
                'savings', // finance
                'music-note', // music
                'volunteer-activism', // prayer
                'menu-book', // journaling
                'accessibility-new', // stretching
                'air', // breathing
                'emoji-objects', // learning/productivity
                'favorite', // self-care/health
                'health-and-safety', // health
                'psychology', // mindfulness
                'star', // achievement
                'eco', // eco/mindfulness
                'run-circle', // running (alt)
                'directions-bike', // cycling
              ].map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: selectedIcon === icon ? currentTheme.accent : currentTheme.tertiaryBackground,
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: 6,
                  }}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <MaterialIcons name={icon as any} size={28} color={selectedIcon === icon ? '#fff' : currentTheme.text} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[
                styles.addButton,
                {
                  backgroundColor: hasReachedLimit ? '#999999' : currentTheme.accent,
                  opacity: selectedIcon && !hasReachedLimit ? 1 : 0.5,
                },
              ]}
              onPress={handleAddHabit}
              disabled={!selectedIcon || hasReachedLimit}
            >
              <Text style={styles.addButtonText}>
                {hasReachedLimit ? 'Limit Reached' : 'Add Habit'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Habit Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: currentTheme.secondaryBackground },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                Edit Habit
              </Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: currentTheme.tertiaryBackground,
                  color: currentTheme.text,
                  borderColor: currentTheme.border,
                },
              ]}
              placeholder="Habit name (e.g., Morning Run)"
              placeholderTextColor={currentTheme.secondaryText}
              value={newHabitTitle}
              onChangeText={setNewHabitTitle}
            />

            <Text style={[styles.colorLabel, { color: currentTheme.text }]}>
              Select Color
            </Text>
            <View style={styles.colorGrid}>
              {HABIT_COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Text style={styles.colorCheckmark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.colorLabel, { color: currentTheme.text }]}>Select Symbol</Text>
            <ScrollView style={{ maxHeight: 180, marginBottom: 20 }} contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
              {[
                'fitness-center',
                'directions-run',
                'directions-bike',
                'spa',
                'book',
                'code',
                'favorite',
                'star',
                'psychology',
                'restaurant',
                'bedtime',
                'edit',
                'emoji-objects',
                'volunteer-activism',
                'health-and-safety',
                'droplet',
                'menu-book',
                'check-circle',
                'local-dining',
                'thumbs-up',
              ].map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: selectedIcon === icon ? currentTheme.accent : currentTheme.tertiaryBackground,
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: 6,
                  }}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <MaterialIcons name={icon as any} size={28} color={selectedIcon === icon ? '#fff' : currentTheme.text} />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[
                styles.addButton,
                {
                  backgroundColor: currentTheme.accent,
                  opacity: selectedIcon ? 1 : 0.5,
                },
              ]}
              onPress={handleSaveEditHabit}
              disabled={!selectedIcon}
            >
              <Text style={styles.addButtonText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Detail Modal */}
      <HabitDetailModal
        visible={!!selectedHabitForModal}
        habit={selectedHabitForModal}
        habitLogsMap={habitLogsMap}
        theme={currentTheme}
        onDayPress={handleToggleDay}
        onClose={() => setSelectedHabitForModal(null)}
        onEdit={handleEditHabit}
        onDelete={handleDeleteHabit}
      />
    </View>
  );
});

// ==================== LIST VIEW ====================
interface ListViewProps {
  habits: Habit[];
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onHabitPress: (habit: Habit) => void;
}

function ListView({
  habits,
  habitLogsMap,
  theme,
  onDayPress,
  onHabitPress,
}: ListViewProps) {
  return (
    <ScrollView
      style={styles.listContainer}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    >
      {habits.map((habit) => (
        <HabitListItem
          key={habit.id}
          habit={habit}
          habitLogsMap={habitLogsMap}
          theme={theme}
          onDayPress={onDayPress}
          onHabitPress={onHabitPress}
        />
      ))}
      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

// ==================== HABIT LIST ITEM ====================
interface HabitListItemProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onHabitPress: (habit: Habit) => void;
}

const HabitListItem = React.memo(function HabitListItem({
  habit,
  habitLogsMap,
  theme,
  onDayPress,
  onHabitPress,
}: HabitListItemProps) {
  const gridData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 364 }).map((_, idx) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (363 - idx));
      const dateStr = date.toISOString().split('T')[0];
      const log = habitLogsMap.get(`${habit.id}|${dateStr}`);
      return {
        date: dateStr,
        completed: log?.completed || false,
        isToday:
          dateStr ===
          new Date().toISOString().split('T')[0],
      };
    });
  }, [habit.id, habitLogsMap]);

  const rows = useMemo(() => {
    const r = [];
    for (let i = 0; i < gridData.length; i += 7) {
      r.push(gridData.slice(i, i + 7));
    }
    return r;
  }, [gridData]);

  return (
    <TouchableOpacity
      style={[styles.habitCard, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={() => onHabitPress(habit)}
      activeOpacity={0.7}
    >
      {/* Header */}
      <View style={styles.habitCardHeader}>
        <View style={styles.habitHeaderLeft}>
          <View
            style={[
              styles.habitIcon,
              { backgroundColor: habit.color },
            ]}
          >
            <Text style={styles.habitIconText}>╱╲</Text>
          </View>
          <View>
            <Text
              style={[styles.habitTitle, { color: theme.text }]}
            >
              {habit.title}
            </Text>
            <Text
              style={[styles.habitStreak, { color: theme.secondaryText }]}
            >
              🔥 {habit.streak} day streak
            </Text>
          </View>
        </View>
      </View>

      {/* Grid Container with Horizontal Scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.gridScroll}
        contentContainerStyle={styles.gridContent}
      >
        <View style={styles.gridRows}>
          {rows.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.gridRow}>
              {row.map((cell) => (
                <TouchableOpacity
                  key={cell.date}
                  style={[
                    styles.gridCell,
                    {
                      backgroundColor: cell.completed
                        ? habit.color
                        : theme.tertiaryBackground,
                      borderColor: cell.isToday
                        ? habit.color
                        : theme.border,
                      borderWidth: cell.isToday ? 1.5 : 0.5,
                    },
                  ]}
                  onPress={() => onDayPress(habit.id, cell.date)}
                  activeOpacity={0.7}
                />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </TouchableOpacity>
  );
});

// ==================== CARD VIEW ====================
interface CardViewProps {
  habits: Habit[];
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onHabitPress: (habit: Habit) => void;
}

function CardView({
  habits,
  habitLogsMap,
  theme,
  onDayPress,
  onHabitPress,
}: CardViewProps) {
  const screenWidth = Dimensions.get('window').width;
  const cardWidth = (screenWidth - 48) / 3;

  return (
    <ScrollView
      style={styles.cardContainer}
      contentContainerStyle={styles.cardContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.cardsGrid}>
        {habits.map((habit) => (
          <HabitCardCompact
            key={habit.id}
            habit={habit}
            habitLogsMap={habitLogsMap}
            theme={theme}
            width={cardWidth}
            onDayPress={onDayPress}
            onPress={() => onHabitPress(habit)}
          />
        ))}
      </View>
      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

// ==================== HABIT CARD COMPACT ====================
interface HabitCardCompactProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  width: number;
  onDayPress: (habitId: string, date: string) => void;
  onPress: () => void;
}

const HabitCardCompact = React.memo(function HabitCardCompact({
  habit,
  habitLogsMap,
  theme,
  width,
  onDayPress,
  onPress,
}: HabitCardCompactProps) {
  const gridData = useMemo(() => {
    const today = new Date();
    const month = today.getMonth();
    const year = today.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Use local date components to avoid timezone conversion issues
    const todayStr = `${year}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const firstDay = new Date(year, month, 1).getDay();
    // Convert JS getDay (0=Sun, 6=Sat) to Monday-first (0=Mon, 6=Sun)
    const startingColumnIndex = firstDay === 0 ? 6 : firstDay - 1;
    const cells = Array(startingColumnIndex).fill(null);

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      // Use local date components to avoid timezone conversion issues
      const dateStr = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const log = habitLogsMap.get(`${habit.id}|${dateStr}`);
      cells.push({
        date: dateStr,
        day,
        completed: log?.completed || false,
        isToday: dateStr === todayStr,
      });
    }

    return cells;
  }, [habit.id, habitLogsMap]);

  const monthYear = useMemo(() => {
    const today = new Date();
    return today.toLocaleString('default', {
      month: 'short',
      year: 'numeric',
    });
  }, []);

  const rows = useMemo(() => {
    const r = [];
    for (let i = 0; i < gridData.length; i += 7) {
      r.push(gridData.slice(i, i + 7));
    }
    return r;
  }, [gridData]);

  return (
    <TouchableOpacity
      style={[
        styles.cardItem,
        { width, backgroundColor: theme.card, borderColor: theme.border },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.cardIcon,
            { backgroundColor: habit.color },
          ]}
        >
          <Text style={styles.cardIconText}>╱╲</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            {habit.title}
          </Text>
          <Text
            style={[
              styles.cardMonth,
              { color: theme.secondaryText },
            ]}
          >
            {monthYear}
          </Text>
        </View>
      </View>

      <View style={styles.miniGrid}>
        {rows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.miniGridRow}>
            {row.map((cell, cellIdx) => (
              cell === null ? (
                <View key={`empty-${cellIdx}`} style={styles.miniGridCell} />
              ) : (
                <TouchableOpacity
                  key={cell.date}
                  style={[
                    styles.miniGridCell,
                    {
                      backgroundColor: cell.completed
                        ? habit.color
                        : theme.tertiaryBackground,
                    },
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    onDayPress(habit.id, cell.date);
                  }}
                />
              )
            ))}
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
});

// ==================== DETAIL MODAL ====================
interface DetailModalProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onClose: () => void;
}

function DetailModal({
  habit,
  habitLogsMap,
  theme,
  onDayPress,
  onClose,
}: DetailModalProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthsAvailable = useMemo(() => {
    const months = [];
    const today = new Date();
    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push(date);
    }
    return months;
  }, []);

  const gridData = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Use local date components to avoid timezone conversion issues
    const todayDate = new Date();
    const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
    
    const firstDay = new Date(year, month, 1).getDay();
    // Convert JS getDay (0=Sun, 6=Sat) to Monday-first (0=Mon, 6=Sun)
    const startingColumnIndex = firstDay === 0 ? 6 : firstDay - 1;
    const cells = Array(startingColumnIndex).fill(null);

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      // Use local date components to avoid timezone conversion issues
      const dateStr = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const log = habitLogsMap.get(`${habit.id}|${dateStr}`);
      cells.push({
        date: dateStr,
        day,
        completed: log?.completed || false,
        isToday: dateStr === todayStr,
      });
    }

    return cells;
  }, [habit.id, habitLogsMap, currentMonth]);

  const rows = useMemo(() => {
    const r = [];
    for (let i = 0; i < gridData.length; i += 7) {
      r.push(gridData.slice(i, i + 7));
    }
    return r;
  }, [gridData]);

  const monthName = currentMonth.toLocaleString('default', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <Modal
      visible={true}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View
          style={[
            styles.detailModalContent,
            { backgroundColor: theme.secondaryBackground },
          ]}
        >
          {/* Header */}
          <View style={styles.detailHeader}>
            <View style={styles.detailHeaderLeft}>
              <View
                style={[
                  styles.detailIcon,
                  { backgroundColor: habit.color },
                ]}
              >
                <Text style={styles.detailIconText}>╱╲</Text>
              </View>
              <View>
                <Text
                  style={[
                    styles.detailTitle,
                    { color: theme.text },
                  ]}
                >
                  {habit.title}
                </Text>
                <Text
                  style={[
                    styles.detailDescription,
                    { color: theme.secondaryText },
                  ]}
                >
                  No Description
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={28} color={theme.secondaryText} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.detailScroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Month Navigator */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.monthScroll}
              contentContainerStyle={styles.monthScrollContent}
            >
              {monthsAvailable.map((month) => (
                <TouchableOpacity
                  key={month.toString()}
                  style={[
                    styles.monthButton,
                    currentMonth.getMonth() === month.getMonth() &&
                    currentMonth.getFullYear() === month.getFullYear() && {
                      backgroundColor: habit.color,
                    },
                  ]}
                  onPress={() => setCurrentMonth(month)}
                >
                  <Text
                    style={[
                      styles.monthButtonText,
                      currentMonth.getMonth() === month.getMonth() &&
                      currentMonth.getFullYear() === month.getFullYear() && {
                        color: '#FFFFFF',
                      },
                      { color: theme.secondaryText },
                    ]}
                  >
                    {month.toLocaleString('default', { month: 'short' })}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Calendar Grid */}
            <View style={styles.calendarContainer}>
              <View style={styles.dayLabels}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                  <Text
                    key={day}
                    style={[styles.dayLabel, { color: theme.secondaryText }]}
                  >
                    {day}
                  </Text>
                ))}
              </View>

              {rows.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.calendarRow}>
                  {row.map((cell, cellIdx) => (
                    <TouchableOpacity
                      key={`${rowIdx}-${cellIdx}`}
                      style={[
                        styles.calendarCell,
                        {
                          backgroundColor: cell === null
                            ? 'transparent'
                            : cell.completed
                            ? habit.color
                            : theme.tertiaryBackground,
                          borderColor: cell?.isToday
                            ? habit.color
                            : theme.border,
                          borderWidth: cell?.isToday ? 1.5 : 0.5,
                        },
                      ]}
                      onPress={() => {
                        if (cell && cell.date) {
                          onDayPress(habit.id, cell.date);
                        }
                      }}
                      activeOpacity={0.7}
                    >
                      {cell && (
                        <Text
                          style={[
                            styles.cellDay,
                            {
                              color: cell.completed
                                ? '#FFFFFF'
                                : theme.secondaryText,
                            },
                          ]}
                        >
                          {cell.day}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              ))}
            </View>

            {/* Metrics */}
            <View
              style={[
                styles.metricsPanel,
                { borderTopColor: theme.border },
              ]}
            >
              <View style={styles.metricsLeft}>
                <Text style={[styles.metricsLabel, { color: theme.secondaryText }]}>
                  {habit.streak === 0 ? 'No Streak Goal' : `${habit.streak} day streak`}
                </Text>
              </View>
              <View style={styles.metricsRight}>
                <View style={styles.metricsItem}>
                  <Text style={[styles.metricsIcon, { color: habit.color }]}>💧</Text>
                  <Text
                    style={[
                      styles.metricsValue,
                      { color: theme.secondaryText },
                    ]}
                  >
                    {habit.streak}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.detailBottomPadding} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    padding: 12,
    paddingTop: 16,
    paddingBottom: 120,
  },
  cardContainer: {
    flex: 1,
  },
  cardContent: {
    padding: 12,
    paddingTop: 16,
    paddingBottom: 120,
  },

  // Floating Menu
  floatingMenu: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: [{ translateX: -44 }],
    flexDirection: 'row',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.55,
    shadowRadius: 26,
    elevation: 15,
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.7,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  menuIcon: {
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.2,
  },

  // Habit Card (List View)
  habitCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    overflow: 'hidden',
  },
  habitCardHeader: {
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  habitHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  habitIcon: {
    width: 38,
    height: 38,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitIconText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  habitStreak: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Grid (List View)
  gridScroll: {
    marginHorizontal: -14,
    paddingHorizontal: 14,
  },
  gridContent: {
    paddingVertical: 4,
  },
  gridRows: {
    gap: 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 2,
  },
  gridCell: {
    width: 22,
    height: 22,
    borderRadius: 2,
  },

  // Card View
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  cardItem: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  cardHeader: {
    marginBottom: 10,
    gap: 8,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardIconText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardInfo: {
    gap: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardMonth: {
    fontSize: 12,
    fontWeight: '500',
  },

  // Mini Grid (Card View)
  miniGrid: {
    gap: 3,
  },
  miniGridRow: {
    flexDirection: 'row',
    gap: 3,
  },
  miniGridCell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 4,
  },

  // Detail Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  detailModalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingTop: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  detailHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    flex: 1,
  },
  detailIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailIconText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  detailTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  detailDescription: {
    fontSize: 14,
  },

  // Month Scroll
  detailScroll: {
    flex: 1,
  },
  monthScroll: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  monthScrollContent: {
    gap: 8,
  },
  monthButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  monthButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Calendar
  calendarContainer: {
    paddingHorizontal: 20,
    marginBottom: 0,
  },
  dayLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 0,
  },
  dayLabel: {
    fontSize: 12,
    fontWeight: '600',
    width: '14.28%',
    textAlign: 'center',
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 2,
    marginBottom: 2,
  },
  calendarCell: {
    width: '14.28%',
    aspectRatio: 1,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellDay: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Metrics
  metricsPanel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  metricsLeft: {
    flex: 1,
  },
  metricsRight: {
    flexDirection: 'row',
    gap: 16,
  },
  metricsLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  metricsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricsIcon: {
    fontSize: 18,
  },
  metricsValue: {
    fontSize: 13,
    fontWeight: '600',
  },

  // Modal
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  colorLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  colorOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#FFFFFF',
  },
  colorCheckmark: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: -2,
  },
  addButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  bottomPadding: {
    height: 40,
  },
  detailBottomPadding: {
    height: 20,
  },

  // Reorder Mode Styles
  reorderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  reorderHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  reorderHeaderText: {
    flex: 1,
    justifyContent: 'center',
  },
  reorderTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  reorderSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  reorderActions: {
    flexDirection: 'row',
    gap: 10,
  },
  reorderButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderContainer: {
    flex: 1,
  },
  reorderContent: {
    padding: 16,
    paddingBottom: 50,
  },
  reorderBottomPadding: {
    height: 20,
  },
  reorderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  reorderItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  habitColorBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
  },
  reorderItemText: {
    fontSize: 16,
    fontWeight: '600',
  },
  reorderItemButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  smallButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

