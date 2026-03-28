import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Animated } from 'react-native';
import { X, Edit, Trash2, Plus, TrendingUp, AlertCircle, CheckCircle, Zap, Lightbulb, Smartphone, ShoppingCart, GraduationCap, Music, Utensils, Pill, Home, Phone, Bus, Droplets, Fuel, PiggyBank, Heart } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getMonthName, getCurrentMonthYear } from '@/utilities/dateUtils';
import { CategoryTypedef } from '@/types';

interface Category extends CategoryTypedef {}

const BUDGET_CATEGORIES_WITH_ICONS: Record<string, Category> = {
  'Beauty': { name: 'Beauty', icon: Zap, color: '#FF5C3F' },
  'Bills': { name: 'Bills', icon: Lightbulb, color: '#0052FF' },
  'Car': { name: 'Car', icon: Smartphone, color: '#8B3FFF' },
  'Clothing': { name: 'Clothing', icon: ShoppingCart, color: '#9D4FFF' },
  'Education': { name: 'Education', icon: GraduationCap, color: '#0052FF' },
  'Entertainment': { name: 'Entertainment', icon: Music, color: '#FF1E7E' },
  'Food': { name: 'Food', icon: Utensils, color: '#FF2D2D' },
  'Health': { name: 'Health', icon: Pill, color: '#FF3333' },
  'Home': { name: 'Home', icon: Home, color: '#FF7A00' },
  'Shopping': { name: 'Shopping', icon: ShoppingCart, color: '#00E000' },
  'Sport': { name: 'Sport', icon: Heart, color: '#00C853' },
  'Telephone': { name: 'Telephone', icon: Phone, color: '#76FF03' },
  'Transportation': { name: 'Transportation', icon: Bus, color: '#0052FF' },
  'Milk': { name: 'Milk', icon: Droplets, color: '#00C853' },
  'Petrol': { name: 'Petrol', icon: Fuel, color: '#FF2D2D' },
  'Saving': { name: 'Saving', icon: PiggyBank, color: '#00C851' },
};

export default function BudgetScreen() {
  const {
    budgets,
    addBudget,
    updateBudget,
    removeBudget,
    getBudgetsForCurrentMonth,
    getBudgetForCategory,
    getSpentForCategory,
    theme,
    currencySymbol,
  } = useApp();

  const { showAlert, showSuccess, showError, showConfirm } = useAlert();
  const currentTheme = THEME_CONFIG[theme];
  const currentMonthYear = getCurrentMonthYear();

  const [showAddModal, setShowAddModal] = useState(false);
  const [budgetCategoryEdit, setBudgetCategoryEdit] = useState<string | null>(null);
  const [budgetLimitInput, setBudgetLimitInput] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  
  // Animation values for cards
  const [scaleAnims] = useState(
    Array(getBudgetsForCurrentMonth().length).fill(null).map(() => new Animated.Value(0))
  );

  // Animate card entries
  useEffect(() => {
    const budgetCards = getBudgetsForCurrentMonth();
    budgetCards.forEach((_, index) => {
      Animated.spring(scaleAnims[index], {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }).start();
    });
  }, [budgets]);

  const saveBudget = async () => {
    if (!budgetCategoryEdit || !budgetLimitInput || parseFloat(budgetLimitInput) <= 0) {
      showError('Error', 'Please enter a valid budget limit');
      return;
    }

    try {
      const budgetId = editingBudgetId || `budget_${Date.now()}`;
      const newBudget = {
        id: budgetId,
        category: budgetCategoryEdit,
        limit: parseFloat(budgetLimitInput),
        spent: 0,
        month: currentMonthYear.month,
        year: currentMonthYear.year,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (editingBudgetId) {
        await updateBudget(newBudget);
        showSuccess('Success', 'Budget updated successfully');
      } else {
        await addBudget(newBudget);
        showSuccess('Success', 'Budget created successfully');
      }

      setBudgetCategoryEdit(null);
      setBudgetLimitInput('');
      setEditingBudgetId(null);
      setShowAddModal(false);
    } catch (error) {
      showError('Error', 'Failed to save budget');
      console.error('Budget save error:', error);
    }
  };

  const handleEditBudget = (budget: any) => {
    setEditingBudgetId(budget.id);
    setBudgetCategoryEdit(budget.category);
    setBudgetLimitInput(budget.limit.toString());
    setShowAddModal(true);
  };

  const handleDeleteBudget = (budgetId: string) => {
    showConfirm(
      'Delete Budget',
      'Are you sure you want to delete this budget?',
      async () => {
        try {
          await removeBudget(budgetId);
          showSuccess('Success', 'Budget deleted successfully');
        } catch (error) {
          showError('Error', 'Failed to delete budget');
        }
      }
    );
  };

  const budgetCards = getBudgetsForCurrentMonth();

  // Calculate overall stats
  const totalBudgetLimit = budgetCards.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetCards.reduce((sum, b) => {
    const spent = getSpentForCategory(b.category, currentMonthYear.month, currentMonthYear.year);
    return sum + spent;
  }, 0);
  const remainingTotal = Math.max(0, totalBudgetLimit - totalSpent);
  const overallPercentage = totalBudgetLimit > 0 ? (totalSpent / totalBudgetLimit) * 100 : 0;

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Budget</Text>
        <Text style={[styles.subtitle, { color: currentTheme.secondaryText }]}>
          {getMonthName(currentMonthYear.month)} {currentMonthYear.year}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall Statistics Card */}
        <View style={[styles.overallStatsCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <View style={styles.statsHeader}>
            <View>
              <Text style={[styles.statsLabel, { color: currentTheme.secondaryText }]}>Total Budget</Text>
              <Text style={[styles.statsValue, { color: currentTheme.text }]}>
                {currencySymbol}{totalBudgetLimit.toFixed(0)}
              </Text>
            </View>
            <View style={styles.statsDivider} />
            <View>
              <Text style={[styles.statsLabel, { color: currentTheme.secondaryText }]}>Total Spent</Text>
              <Text style={[styles.statsValue, { color: totalSpent > totalBudgetLimit ? '#EF4444' : currentTheme.accent }]}>
                {currencySymbol}{totalSpent.toFixed(0)}
              </Text>
            </View>
            <View style={styles.statsDivider} />
            <View>
              <Text style={[styles.statsLabel, { color: currentTheme.secondaryText }]}>Remaining</Text>
              <Text style={[styles.statsValue, { color: remainingTotal > 0 ? '#10B981' : '#EF4444' }]}>
                {currencySymbol}{remainingTotal.toFixed(0)}
              </Text>
            </View>
          </View>

          {/* Overall Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressLabelRow}>
              <Text style={[styles.progressLabel, { color: currentTheme.secondaryText }]}>Overall Progress</Text>
              <Text style={[styles.progressPercent, { color: overallPercentage > 100 ? '#EF4444' : currentTheme.accent }]}>
                {overallPercentage.toFixed(0)}%
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(100, overallPercentage)}%`,
                    backgroundColor: overallPercentage > 100 ? '#EF4444' : (overallPercentage > 85 ? '#F59E0B' : currentTheme.accent),
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Budget Cards */}
        <View style={styles.budgetsContainer}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Budget Details</Text>

          {budgetCards.length === 0 ? (
            <View style={[styles.emptyStateCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <TrendingUp size={48} color={currentTheme.secondaryText} style={{ marginBottom: 12 }} />
              <Text style={[styles.emptyStateTitle, { color: currentTheme.text }]}>No Budgets Yet</Text>
              <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
                Create your first budget to track your spending
              </Text>
            </View>
          ) : (
            budgetCards.map((budget, index) => {
              const spent = getSpentForCategory(budget.category, currentMonthYear.month, currentMonthYear.year);
              const remaining = Math.max(0, budget.limit - spent);
              const percentage = Math.min(100, (spent / budget.limit) * 100);
              const isOverBudget = spent > budget.limit;
              const isHighSpend = percentage >= 85;
              const categoryInfo = BUDGET_CATEGORIES_WITH_ICONS[budget.category] || { 
                name: budget.category, 
                color: '#6B7280', 
                icon: PiggyBank 
              };

              return (
                <Animated.View
                  key={budget.id}
                  style={[
                    styles.budgetCardWrapper,
                    {
                      transform: [{ scale: scaleAnims[index] || 1 }],
                      opacity: scaleAnims[index] || 1,
                    },
                  ]}
                >
                  <View style={[styles.budgetCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                    {/* Card Header with Category Info */}
                    <View style={styles.cardHeader}>
                      <View style={styles.categorySection}>
                        <View style={[styles.categoryIcon, { backgroundColor: categoryInfo.color + '20' }]}>
                          {React.createElement(categoryInfo.icon, {
                            size: 22,
                            color: categoryInfo.color,
                          })}
                        </View>
                        <View style={styles.categoryInfo}>
                          <Text style={[styles.categoryName, { color: currentTheme.text }]}>
                            {budget.category}
                          </Text>
                          <Text style={[styles.categorySpent, { color: currentTheme.secondaryText }]}>
                            Spent: {currencySymbol}{spent.toFixed(0)} of {currencySymbol}{budget.limit.toFixed(0)}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.actionButtonsGroup}>
                        <TouchableOpacity
                          style={[styles.actionButton, { backgroundColor: currentTheme.accent + '15' }]}
                          onPress={() => handleEditBudget(budget)}
                        >
                          <Edit size={16} color={currentTheme.accent} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionButton, { backgroundColor: '#FEE2E2' }]}
                          onPress={() => handleDeleteBudget(budget.id)}
                        >
                          <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Status Badge */}
                    <View style={styles.badgeRow}>
                      {isOverBudget && (
                        <View style={[styles.statusBadge, { backgroundColor: '#FEE2E2' }]}>
                          <AlertCircle size={14} color="#EF4444" />
                          <Text style={[styles.badgeText, { color: '#EF4444' }]}>
                            Over by {currencySymbol}{(spent - budget.limit).toFixed(0)}
                          </Text>
                        </View>
                      )}
                      {!isOverBudget && (
                        <View style={[styles.statusBadge, { backgroundColor: '#DCFCE7' }]}>
                          <CheckCircle size={14} color="#10B981" />
                          <Text style={[styles.badgeText, { color: '#10B981' }]}>
                            {currencySymbol}{remaining.toFixed(0)} Remaining
                          </Text>
                        </View>
                      )}
                      <View style={[styles.percentageBadge, { backgroundColor: isHighSpend ? '#FEE2E2' : (currentTheme.accent + '15') }]}>
                        <Text style={[styles.percentageText, { color: isHighSpend ? '#EF4444' : currentTheme.accent, fontWeight: '700' }]}>
                          {percentage.toFixed(0)}%
                        </Text>
                      </View>
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressSection}>
                      <View style={[styles.progressBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: `${Math.min(100, percentage)}%`,
                              backgroundColor: isOverBudget ? '#EF4444' : (isHighSpend ? '#F59E0B' : currentTheme.accent),
                            },
                          ]}
                        />
                      </View>
                    </View>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                      <View style={styles.statBox}>
                        <Text style={[styles.statValue, { color: isOverBudget ? '#EF4444' : currentTheme.text }]}>
                          {currencySymbol}{spent.toFixed(0)}
                        </Text>
                        <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Spent</Text>
                      </View>
                      <View style={[styles.statDivider, { backgroundColor: currentTheme.border }]} />
                      <View style={styles.statBox}>
                        <Text style={[styles.statValue, { color: currentTheme.text }]}>
                          {currencySymbol}{budget.limit.toFixed(0)}
                        </Text>
                        <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Limit</Text>
                      </View>
                      <View style={[styles.statDivider, { backgroundColor: currentTheme.border }]} />
                      <View style={styles.statBox}>
                        <Text style={[styles.statValue, { color: isHighSpend ? '#EF4444' : (remaining > 0 ? '#10B981' : '#EF4444') }]}>
                          {currencySymbol}{remaining.toFixed(0)}
                        </Text>
                        <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Remaining</Text>
                      </View>
                    </View>
                  </View>
                </Animated.View>
              );
            })
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: currentTheme.accent }]}
        onPress={() => {
          setBudgetCategoryEdit(null);
          setBudgetLimitInput('');
          setEditingBudgetId(null);
          setShowAddModal(true);
        }}
        activeOpacity={0.8}
      >
        <Plus size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add Budget Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Modal Header */}
            <View style={[styles.modalHeader, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {editingBudgetId ? 'Edit Budget' : 'Add New Budget'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              {!budgetCategoryEdit ? (
                <View style={[styles.modalSection, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Step 1: Choose Category</Text>
                  <Text style={[styles.helperText, { color: currentTheme.secondaryText }]}>
                    Select a spending category for your budget
                  </Text>
                  <TouchableOpacity
                    style={[styles.selectButton, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                    onPress={() => setBudgetCategoryEdit('select')}
                  >
                    <Text style={[styles.selectButtonText, { color: currentTheme.text }]}>Choose Category</Text>
                  </TouchableOpacity>
                </View>
              ) : budgetCategoryEdit === 'select' ? (
                <View style={[styles.modalSection, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Select Category</Text>
                  <View style={styles.categoryGrid}>
                    {Object.entries(BUDGET_CATEGORIES_WITH_ICONS).map(([key, category]) => (
                      <TouchableOpacity
                        key={key}
                        style={[styles.categoryGridItem, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                        onPress={() => setBudgetCategoryEdit(key)}
                      >
                        {React.createElement(category.icon, {
                          size: 28,
                          color: category.color,
                        })}
                        <Text style={[styles.categoryGridText, { color: currentTheme.text }]}>
                          {category.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[styles.cancelButton, { backgroundColor: currentTheme.border }]}
                    onPress={() => {
                      setBudgetCategoryEdit(null);
                      setBudgetLimitInput('');
                      setEditingBudgetId(null);
                    }}
                  >
                    <Text style={[styles.cancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={[styles.modalSection, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Step 2: Set Budget Limit</Text>
                  <Text style={[styles.selectedCategory, { color: currentTheme.secondaryText }]}>
                    Category: <Text style={{ color: currentTheme.text, fontWeight: '600' }}>
                      {BUDGET_CATEGORIES_WITH_ICONS[budgetCategoryEdit]?.name || budgetCategoryEdit}
                    </Text>
                  </Text>
                  <Text style={[styles.helperText, { color: currentTheme.secondaryText }]}>
                    Enter your monthly budget limit for this category
                  </Text>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>
                    Monthly Limit ({currencySymbol})
                  </Text>
                  <TextInput
                    style={[styles.budgetInput, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                    placeholder="e.g., 5000"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={budgetLimitInput}
                    onChangeText={setBudgetLimitInput}
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.cancelButton, { backgroundColor: currentTheme.border, flex: 1 }]}
                      onPress={() => {
                        setBudgetCategoryEdit(null);
                        setBudgetLimitInput('');
                        setEditingBudgetId(null);
                      }}
                    >
                      <Text style={[styles.cancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveButton, { backgroundColor: currentTheme.accent, flex: 1 }]}
                      onPress={saveBudget}
                      disabled={!budgetLimitInput}
                    >
                      <Text style={styles.saveButtonText}>
                        {editingBudgetId ? 'Update' : 'Create'} Budget
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
              <View style={styles.modalBottomPadding} />
            </ScrollView>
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
  overallStatsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  statsLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statsDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E5E7EB',
  },
  progressContainer: {
    gap: 12,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  budgetsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  helperText: {
    fontSize: 13,
    fontWeight: '400',
    marginBottom: 12,
  },
  emptyStateCard: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    borderWidth: 1,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 13,
    fontWeight: '400',
    textAlign: 'center',
  },
  budgetCardWrapper: {
    marginBottom: 14,
  },
  budgetCard: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  categorySection: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  categorySpent: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionButtonsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    flex: 1,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  percentageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 50,
    alignItems: 'center',
  },
  percentageText: {
    fontSize: 13,
  },
  progressSection: {
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    marginHorizontal: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 20,
    maxHeight: '95%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  modalSection: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  selectButton: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  selectButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  categoryGridItem: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryGridText: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
  selectedCategory: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  budgetInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  cancelButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalBottomPadding: {
    height: 20,
  },
  bottomPadding: {
    height: 100,
  },
});
