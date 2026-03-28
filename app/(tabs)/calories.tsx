import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { Search, Camera, Plus, X, Minus, Edit } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { INDIAN_FOODS_DATABASE, FoodItem } from '@/constants/foodDatabase';
import { getTodayDate, getCurrentMonthYear, getMonthName, getDaysInMonth, createDateString, getCurrentDay, getCurrentDateTimeString } from '@/utilities/dateUtils';

export default function CaloriesScreen() {
  const { addFoodLog, removeFoodLog, updateFoodLog, calculateDailyCalorieTarget, getTodayFoodLogs, getDayFoodLogs, getCalorieStatus, theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  
  // Use device's current date/time for all operations
  const deviceDate = getTodayDate();
  const currentMonthYear = getCurrentMonthYear();
  const currentDay = getCurrentDay();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDayModal, setShowDayModal] = useState(false);
  const [showDayFoodSearchModal, setShowDayFoodSearchModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [dayFoodSearchQuery, setDayFoodSearchQuery] = useState('');
  const [newFood, setNewFood] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
  });

  const dailyGoal = calculateDailyCalorieTarget();
  const todayFoods = getTodayFoodLogs();

  const searchResults = INDIAN_FOODS_DATABASE.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCalories = todayFoods.reduce((sum, food) => sum + food.calories, 0);
  const caloriesRemaining = dailyGoal - totalCalories;
  const totalProtein = todayFoods.reduce((sum, food) => sum + food.protein, 0);
  const totalCarbs = todayFoods.reduce((sum, food) => sum + food.carbs, 0);
  const totalFat = todayFoods.reduce((sum, food) => sum + food.fat, 0);
  
  const totalMacroCalories = (totalProtein * 4) + (totalCarbs * 4) + (totalFat * 9);
  const proteinPercentage = totalMacroCalories > 0 ? Math.round((totalProtein * 4 / totalMacroCalories) * 100) : 0;
  const carbsPercentage = totalMacroCalories > 0 ? Math.round((totalCarbs * 4 / totalMacroCalories) * 100) : 0;
  const fatPercentage = totalMacroCalories > 0 ? Math.round((totalFat * 9 / totalMacroCalories) * 100) : 0;
  
  const macros = [
    { name: 'Protein', value: totalProtein, color: '#EF4444', percentage: proteinPercentage },
    { name: 'Carbs', value: totalCarbs, color: '#F59E0B', percentage: carbsPercentage },
    { name: 'Fat', value: totalFat, color: '#22C55E', percentage: fatPercentage },
  ];

  const micros = [
    { name: 'Vitamin D', value: '85%' },
    { name: 'Calcium', value: '92%' },
    { name: 'Iron', value: '78%' },
    { name: 'Fiber', value: '65%' },
  ];

  const addFoodFromDatabase = (food: FoodItem) => {
    const newFoodLog = {
      id: Date.now().toString(),
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      date: getTodayDate(),
    };
    addFoodLog(newFoodLog);
    setSearchQuery('');
  };

  const addCustomFood = () => {
    // Validation
    if (!newFood.name || !newFood.name.trim()) {
      alert('Please enter a food name');
      return;
    }

    if (!newFood.calories || isNaN(parseFloat(newFood.calories))) {
      alert('Please enter a valid calorie value');
      return;
    }

    const calories = parseFloat(newFood.calories);
    const protein = parseFloat(newFood.protein) || 0;
    const carbs = parseFloat(newFood.carbs) || 0;
    const fat = parseFloat(newFood.fat) || 0;

    // Validate calorie value
    if (calories <= 0 || calories > 10000) {
      alert('Calories must be between 1 and 10000');
      return;
    }

    // Validate macros don't exceed calories
    const macroCalories = (protein * 4) + (carbs * 4) + (fat * 9);
    if (macroCalories > (calories * 1.2)) { // Allow 20% variance
      alert('Total macronutrients exceed calorie value. Please adjust.');
      return;
    }

    if (editingFoodId) {
      // Update existing food
      updateFoodLog(editingFoodId, {
        name: newFood.name,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fat: fat,
      });
      setEditingFoodId(null);
    } else {
      // Add new food
      const food = {
        id: Date.now().toString(),
        name: newFood.name,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fat: fat,
        date: getTodayDate(),
      };
      addFoodLog(food);
    }
    setNewFood({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    setShowAddModal(false);
  };

  const removeFood = (foodId: string) => {
    removeFoodLog(foodId);
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Calories</Text>
      </View>

      <View style={[styles.searchSection, { backgroundColor: currentTheme.secondaryBackground }]}>
        <View style={[styles.searchBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
          <Search size={20} color="#FF6B35" />
          <TextInput
            style={[styles.searchInput, { color: currentTheme.text }]}
            placeholder="Search Indian foods or products (Dal, Roti, Parle, ITC…)"
            placeholderTextColor={currentTheme.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X size={18} color="#FF6B35" />
            </TouchableOpacity>
          )}
        </View>

        {searchQuery.length > 0 && (
          <View style={styles.searchResults}>
            <ScrollView style={[styles.searchResultsList, { backgroundColor: currentTheme.tertiaryBackground }]} keyboardShouldPersistTaps="handled">
              {searchResults.map(food => (
                <TouchableOpacity
                  key={food.id}
                  style={[styles.searchResultItem, { borderBottomColor: currentTheme.border }]}
                  onPress={() => addFoodFromDatabase(food)}
                >
                  <View style={styles.foodInfo}>
                    <Text style={[styles.searchResultName, { color: currentTheme.text }]}>{food.name}</Text>
                    <Text style={[styles.searchResultMacros, { color: currentTheme.secondaryText }]}>
                      {food.calories} kcal • P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                    </Text>
                  </View>
                  <View style={[styles.addIcon, { backgroundColor: currentTheme.accent + '20' }]}>
                    <Plus size={20} color={currentTheme.accent} />
                  </View>
                </TouchableOpacity>
              ))}
              {searchResults.length === 0 && (
                <Text style={[styles.noResults, { color: currentTheme.secondaryText }]}>No foods found</Text>
              )}
            </ScrollView>
          </View>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: currentTheme.accent + '20' }]}
            onPress={() => setShowAddModal(true)}
          >
            <Plus size={20} color={currentTheme.accent} />
            <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>Add Food</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.actionButtonDisabled, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Camera size={20} color={currentTheme.secondaryText} />
            <Text style={[styles.actionButtonText, styles.actionButtonTextDisabled, { color: currentTheme.secondaryText }]}>AI Snap (Coming Soon)</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={[styles.scrollView, { backgroundColor: currentTheme.background }]} contentContainerStyle={styles.contentContainer}>
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.card }]}>
          <Text style={[styles.todayCalories, { color: currentTheme.text }]}>{totalCalories}</Text>
          <Text style={[styles.todayLabel, { color: currentTheme.secondaryText }]}>Calories Consumed</Text>
          <View style={[styles.summaryRow, { borderTopColor: currentTheme.border }]}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: currentTheme.text }]}>{dailyGoal} kcal</Text>
              <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Daily Goal</Text>
            </View>
            <View style={[styles.summaryDivider, { backgroundColor: currentTheme.border }]} />
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, caloriesRemaining >= 0 ? styles.positiveText : styles.negativeText, { color: currentTheme.text }]}>
                {Math.abs(caloriesRemaining)} kcal
              </Text>
              <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>{caloriesRemaining >= 0 ? 'Remaining' : 'Over'}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.macrosSection, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Macronutrients</Text>
          <View style={[styles.donutPlaceholder, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
            <View style={styles.donutCenter}>
              <Text style={[styles.donutValue, { color: currentTheme.text }]}>Total</Text>
              <Text style={[styles.donutLabel, { color: currentTheme.secondaryText }]}>{totalCalories} kcal</Text>
            </View>
          </View>
          <View style={styles.macrosList}>
            {macros.map((macro, index) => (
              <View key={index} style={[styles.macroItem, { borderBottomColor: currentTheme.border, borderBottomWidth: 1 }]}>
                <View style={[styles.macroColor, { backgroundColor: macro.color }]} />
                <View style={styles.macroInfo}>
                  <Text style={[styles.macroName, { color: currentTheme.text }]}>{macro.name}</Text>
                  <Text style={[styles.macroValue, { color: currentTheme.secondaryText }]}>{macro.value.toFixed(1)}g ({macro.percentage}%)</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.microsSection, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Micronutrients</Text>
          <View style={styles.microsGrid}>
            {micros.map((micro, index) => (
              <View key={index} style={[styles.microCard, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
                <Text style={[styles.microName, { color: currentTheme.secondaryText }]}>{micro.name}</Text>
                <Text style={[styles.microValue, { color: currentTheme.accent }]}>{micro.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.calendarSection, { backgroundColor: currentTheme.background }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>{getMonthName(currentMonthYear.month)} {currentMonthYear.year}</Text>
          <View style={[styles.calendarGrid, { backgroundColor: currentTheme.background }]}>
            {[...Array(getDaysInMonth(currentMonthYear.month, currentMonthYear.year))].map((_, i) => {
              const day = i + 1;
              const calStatus = getCalorieStatus(day, currentMonthYear.month, currentMonthYear.year);
              const isCurrentDay = day === currentDay; // Highlight today
              
              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.calendarDay,
                    { backgroundColor: currentTheme.card, borderColor: currentTheme.border },
                    isCurrentDay && [styles.calendarDayToday, { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' }]
                  ]}
                  onPress={() => {
                    setSelectedDay(day);
                    setShowDayModal(true);
                  }}
                  onLongPress={() => {
                    setSelectedDay(day);
                    setDayFoodSearchQuery('');
                    setShowDayFoodSearchModal(true);
                  }}
                >
                  <Text style={[styles.calendarDate, { color: isCurrentDay ? '#FFFFFF' : currentTheme.text }]}>{day}</Text>
                  {calStatus.calories > 0 && (
                    <Text style={[styles.calendarCalories, { color: calStatus.color }]}>
                      {calStatus.calories}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.foodsSection}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Today&apos;s Foods</Text>
          {todayFoods.map((food) => (
            <View key={food.id} style={[styles.foodCard, { backgroundColor: currentTheme.card }]}>
              <View style={styles.foodCardLeft}>
                <Text style={[styles.foodName, { color: currentTheme.text }]}>{food.name}</Text>
                <Text style={[styles.foodMacros, { color: currentTheme.secondaryText }]}>
                  P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                </Text>
              </View>
              <View style={styles.foodCardRight}>
                <Text style={[styles.foodCalories, { color: currentTheme.accent }]}>{food.calories} kcal</Text>
                <TouchableOpacity 
                  style={[styles.removeButton, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}
                  onPress={() => removeFood(food.id)}
                >
                  <Minus size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {todayFoods.length === 0 && (
            <Text style={[styles.emptyText, { color: currentTheme.secondaryText }]}>No foods logged yet. Search or add food above!</Text>
          )}
        </View>

      </ScrollView>

      <Modal
        visible={showDayFoodSearchModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDayFoodSearchModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {selectedDay && `Add Food - ${getMonthName(currentMonthYear.month)} ${selectedDay}, ${currentMonthYear.year}`}
              </Text>
              <TouchableOpacity onPress={() => setShowDayFoodSearchModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <View style={[styles.searchBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
              <Search size={20} color="#FF6B35" />
              <TextInput
                style={[styles.searchInput, { color: currentTheme.text }]}
                placeholder="Search foods (Dal, Roti, etc...)"
                placeholderTextColor={currentTheme.secondaryText}
                value={dayFoodSearchQuery}
                onChangeText={setDayFoodSearchQuery}
                autoFocus
              />
              {dayFoodSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setDayFoodSearchQuery('')}>
                  <X size={18} color="#FF6B35" />
                </TouchableOpacity>
              )}
            </View>

            {dayFoodSearchQuery.length > 0 ? (
              <ScrollView style={styles.searchResultsList}>
                {INDIAN_FOODS_DATABASE.filter(food =>
                  food.name.toLowerCase().includes(dayFoodSearchQuery.toLowerCase())
                ).map(food => (
                  <TouchableOpacity
                    key={food.id}
                    style={[styles.searchResultItem, { borderBottomColor: currentTheme.border }]}
                    onPress={() => {
                      const newFoodLog = {
                        id: Date.now().toString(),
                        name: food.name,
                        calories: food.calories,
                        protein: food.protein,
                        carbs: food.carbs,
                        fat: food.fat,
                        date: createDateString(selectedDay!, currentMonthYear.month, currentMonthYear.year),
                      };
                      addFoodLog(newFoodLog);
                      setShowDayFoodSearchModal(false);
                      setDayFoodSearchQuery('');
                    }}
                  >
                    <View style={styles.foodInfo}>
                      <Text style={[styles.searchResultName, { color: currentTheme.text }]}>{food.name}</Text>
                      <Text style={[styles.searchResultMacros, { color: currentTheme.secondaryText }]}>
                        {food.calories} kcal • P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                      </Text>
                    </View>
                    <View style={[styles.addIcon, { backgroundColor: currentTheme.accent + '20' }]}>
                      <Plus size={20} color={currentTheme.accent} />
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptySearchPlaceholder}>
                <Text style={[styles.emptySearchText, { color: currentTheme.secondaryText }]}>
                  Start typing to search for foods
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: currentTheme.accent + '20' }]}
              onPress={() => {
                setShowDayFoodSearchModal(false);
                setShowAddModal(true);
              }}
            >
              <Plus size={20} color={currentTheme.accent} />
              <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>Add Custom Food</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {editingFoodId ? 'Edit Food' : 'Add Custom Food'}
              </Text>
              <TouchableOpacity onPress={() => {
                setShowAddModal(false);
                setEditingFoodId(null);
              }}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
              placeholder="Food name"
              placeholderTextColor={currentTheme.secondaryText}
              value={newFood.name}
              onChangeText={(text) => setNewFood({ ...newFood, name: text })}
            />

            <View style={styles.macroInputs}>
              <View style={styles.macroInputGroup}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Calories (kcal)*</Text>
                <TextInput
                  style={[styles.inputSmall, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="0"
                  placeholderTextColor={currentTheme.secondaryText}
                  keyboardType="numeric"
                  value={newFood.calories}
                  onChangeText={(text) => setNewFood({ ...newFood, calories: text })}
                />
              </View>
              <View style={styles.macroInputGroup}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Protein (g)</Text>
                <TextInput
                  style={[styles.inputSmall, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="0"
                  placeholderTextColor={currentTheme.secondaryText}
                  keyboardType="numeric"
                  value={newFood.protein}
                  onChangeText={(text) => setNewFood({ ...newFood, protein: text })}
                />
              </View>
            </View>

            <View style={styles.macroInputs}>
              <View style={styles.macroInputGroup}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Carbs (g)</Text>
                <TextInput
                  style={[styles.inputSmall, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="0"
                  placeholderTextColor={currentTheme.secondaryText}
                  keyboardType="numeric"
                  value={newFood.carbs}
                  onChangeText={(text) => setNewFood({ ...newFood, carbs: text })}
                />
              </View>
              <View style={styles.macroInputGroup}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Fat (g)</Text>
                <TextInput
                  style={[styles.inputSmall, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="0"
                  placeholderTextColor={currentTheme.secondaryText}
                  keyboardType="numeric"
                  value={newFood.fat}
                  onChangeText={(text) => setNewFood({ ...newFood, fat: text })}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.saveButton, (!newFood.name || !newFood.calories) && styles.saveButtonDisabled, { backgroundColor: currentTheme.accent }]}
              onPress={addCustomFood}
              disabled={!newFood.name || !newFood.calories}
            >
              <Text style={[styles.saveButtonText, { color: '#FFFFFF' }]}>Save Food</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDayModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDayModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {selectedDay && `January ${selectedDay}, 2026`}
              </Text>
              <View style={styles.modalHeaderButtons}>
                <TouchableOpacity 
                  style={[styles.editButton, { backgroundColor: currentTheme.accent + '20' }]}
                  onPress={() => {
                    setShowDayModal(false);
                    setDayFoodSearchQuery('');
                    setShowDayFoodSearchModal(true);
                  }}
                >
                  <Plus size={20} color={currentTheme.accent} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowDayModal(false)}>
                  <X size={24} color={currentTheme.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>

            {selectedDay && (() => {
              const dayFoods = getDayFoodLogs(selectedDay, 0, 2026);
              const calStatus = getCalorieStatus(selectedDay, 0, 2026);
              
              return (
                <View>
                  <View style={[styles.dayCalorieCard, { backgroundColor: currentTheme.card, borderColor: calStatus.color }]}>
                    <View>
                      <Text style={[styles.dayCalorieValue, { color: calStatus.color }]}>
                        {calStatus.calories} kcal
                      </Text>
                      <Text style={[styles.dayCalorieLabel, { color: currentTheme.secondaryText }]}>
                        {calStatus.status === 'surplus' ? '+ Surplus' : calStatus.status === 'deficit' ? '- Deficit' : 'Neutral'}
                      </Text>
                    </View>
                    <View style={styles.dayCalorieRight}>
                      <Text style={[styles.dayCalorieDiff, { color: calStatus.color }]}>
                        {calStatus.difference >= 0 ? '+' : ''}{calStatus.difference.toFixed(0)}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.dayFoodsTitle, { color: currentTheme.text }]}>Foods Logged</Text>
                  {dayFoods.length > 0 ? (
                    dayFoods.map((food) => (
                      <View key={food.id} style={[styles.dayFoodItem, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                        <View style={styles.dayFoodContent}>
                          <Text style={[styles.dayFoodName, { color: currentTheme.text }]}>{food.name}</Text>
                          <Text style={[styles.dayFoodMacros, { color: currentTheme.secondaryText }]}>
                            P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                          </Text>
                        </View>
                        <View style={styles.dayFoodRight}>
                          <Text style={[styles.dayFoodCalories, { color: currentTheme.accent }]}>{food.calories} kcal</Text>
                          <View style={styles.foodActions}>
                            <TouchableOpacity
                              style={[styles.editFoodButton, { backgroundColor: currentTheme.accent + '20' }]}
                              onPress={() => {
                                setEditingFoodId(food.id);
                                setNewFood({
                                  name: food.name,
                                  calories: food.calories.toString(),
                                  protein: food.protein.toString(),
                                  carbs: food.carbs.toString(),
                                  fat: food.fat.toString(),
                                });
                                setShowDayModal(false);
                                setShowAddModal(true);
                              }}
                            >
                              <Edit size={14} color={currentTheme.accent} />
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={[styles.removeFoodButton, { backgroundColor: '#FEE2E2' }]}
                              onPress={() => removeFood(food.id)}
                            >
                              <Minus size={14} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Text style={[styles.noFoodsText, { color: currentTheme.secondaryText }]}>No foods logged for this day</Text>
                  )}
                </View>
              );
            })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E8F0',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#0D1B2A',
  },
  searchSection: {
    padding: 16,
    paddingBottom: 12,
    marginBottom: 8,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderWidth: 2,
    borderColor: '#FF6B35',
    backgroundColor: '#FFF5F0',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  searchResults: {
    marginTop: 8,
    maxHeight: 240,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchResultsList: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  searchResultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
  },
  foodInfo: {
    flex: 1,
  },
  searchResultName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  searchResultMacros: {
    fontSize: 11,
  },
  addIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noResults: {
    padding: 16,
    textAlign: 'center',
    fontSize: 13,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  actionButtonDisabled: {
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionButtonTextDisabled: {
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  summaryCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
  },
  todayCalories: {
    fontSize: 48,
    fontWeight: '700',
    color: '#22C55E',
  },
  todayLabel: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 30,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
  },
  positiveText: {
    color: '#22C55E',
  },
  negativeText: {
    color: '#EF4444',
  },
  macrosSection: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  donutPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    borderWidth: 1,
  },
  donutCenter: {
    alignItems: 'center',
  },
  donutValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  donutLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  macrosList: {
    gap: 12,
  },
  macroItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  macroInfo: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroName: {
    fontSize: 14,
    fontWeight: '600',
  },
  macroValue: {
    fontSize: 14,
  },
  microsSection: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
  },
  microsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  microCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  microName: {
    fontSize: 12,
    marginBottom: 4,
  },
  microValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#22C55E',
  },
  foodsSection: {
    marginBottom: 16,
  },
  foodCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 0,
    backgroundColor: '#FFFFFF',
  },
  foodCardLeft: {
    flex: 1,
  },
  foodName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  foodMacros: {
    fontSize: 12,
  },
  foodCardRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  foodCalories: {
    fontSize: 16,
    fontWeight: '700',
    color: '#22C55E',
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    paddingVertical: 24,
  },
  todoCard: {
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  todoContent: {
    flex: 1,
  },
  todoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#22C55E',
    marginBottom: 6,
  },
  todoText: {
    fontSize: 13,
    lineHeight: 20,
  },
  
  calendarSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 0,
    marginBottom: 8,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 1,
    justifyContent: 'space-between',
  },
  calendarDay: {
    width: '14.1%',
    aspectRatio: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  calendarDayToday: {
    borderWidth: 2,
  },
  calendarDate: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 3,
  },
  calendarCalories: {
    fontSize: 11,
    fontWeight: '600',
  },
  dayCalorieCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
  },
  dayCalorieValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  dayCalorieLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  dayCalorieRight: {
    alignItems: 'flex-end',
  },
  dayCalorieDiff: {
    fontSize: 18,
    fontWeight: '700',
  },
  dayFoodsTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 8,
  },
  dayFoodItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
  },
  dayFoodContent: {
    flex: 1,
  },
  dayFoodName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  dayFoodMacros: {
    fontSize: 11,
  },
  dayFoodRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  foodActions: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dayFoodCalories: {
    fontSize: 14,
    fontWeight: '700',
  },
  editFoodButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeFoodButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noFoodsText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 24,
  },
  emptySearchPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptySearchText: {
    fontSize: 14,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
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
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 16,
  },
  macroInputs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  macroInputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputSmall: {
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
  },
  saveButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  
});
