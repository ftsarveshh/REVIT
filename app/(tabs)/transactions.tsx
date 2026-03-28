import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, FlatList } from 'react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { Filter, Download, ChevronDown, Edit, Trash2 } from 'lucide-react-native';
import { useAlert } from '@/providers/AlertProvider';
import { formatDateForDisplay } from '@/utilities/dateUtils';

type TimePeriod = 'month' | '3months' | '6months' | '12months';
type TransactionType = 'all' | 'income' | 'expense';
type SortOption = 'newest' | 'oldest' | 'amount-high' | 'amount-low';

interface FilterOptions {
  timePeriod: TimePeriod;
  transactionType: TransactionType;
  selectedCategory: string | null;
  sortBy: SortOption;
}

export default function TransactionsScreen() {
  const { transactions, removeTransaction, updateTransaction, theme, currencySymbol } = useApp();
  const { showAlert, showSuccess } = useAlert();
  const currentTheme = THEME_CONFIG[theme];

  const [filters, setFilters] = useState<FilterOptions>({
    timePeriod: 'month',
    transactionType: 'all',
    selectedCategory: null,
    sortBy: 'newest',
  });

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [editingTx, setEditingTx] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editAmount, setEditAmount] = useState('');
  const [editNotes, setEditNotes] = useState('');

  // Get date range
  const getDateRange = () => {
    const today = new Date();
    let startDate = new Date();

    switch (filters.timePeriod) {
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

    return { startDate, endDate: today };
  };

  // Get all unique categories
  const getAllCategories = () => {
    const categories = new Set(transactions.map(t => t.category));
    return Array.from(categories).sort();
  };

  // Filter and sort transactions
  const getFilteredTransactions = () => {
    const { startDate, endDate } = getDateRange();

    let filtered = transactions.filter(tx => {
      const txDate = new Date(tx.date);

      // Date filter
      if (txDate < startDate || txDate > endDate) return false;

      // Type filter
      if (filters.transactionType !== 'all' && tx.type !== filters.transactionType) return false;

      // Category filter
      if (filters.selectedCategory && tx.category !== filters.selectedCategory) return false;

      return true;
    });

    // Sort
    switch (filters.sortBy) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case 'amount-high':
        filtered.sort((a, b) => b.amount - a.amount);
        break;
      case 'amount-low':
        filtered.sort((a, b) => a.amount - b.amount);
        break;
    }

    return filtered;
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate summary stats
  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Export functionality
  const handleExport = () => {
    let csvContent = 'Date,Type,Category,Amount,Notes\n';

    filteredTransactions.forEach(tx => {
      const date = new Date(tx.date).toLocaleDateString('en-IN');
      const type = tx.type;
      const category = tx.category;
      const amount = tx.amount;
      const notes = tx.notes ? `"${tx.notes}"` : '';
      csvContent += `${date},${type},${category},${amount},${notes}\n`;
    });

    // In a real app, you'd use a library to share or save the CSV
    showSuccess('Export', `Copied ${filteredTransactions.length} transactions to export`);
  };

  // Handle delete transaction
  const handleDeleteTransaction = (txId: string) => {
    showAlert({
      type: 'warning',
      title: 'Delete Transaction',
      message: 'Are you sure you want to delete this transaction?',
      buttons: [
        { text: 'Cancel' },
        {
          text: 'Delete',
          onPress: () => {
            removeTransaction(txId);
            showSuccess('Success', 'Transaction deleted successfully');
          },
        },
      ],
    });
  };

  // Handle edit transaction
  const openEditModal = (tx: any) => {
    setEditingTx(tx);
    setEditAmount(tx.amount.toString());
    setEditNotes(tx.notes || '');
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editingTx || !editAmount) {
      showAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please enter an amount',
        buttons: [{ text: 'OK' }],
      });
      return;
    }

    try {
      updateTransaction({
        ...editingTx,
        amount: parseFloat(editAmount),
        notes: editNotes,
      });
      setShowEditModal(false);
      showSuccess('Success', 'Transaction updated successfully');
    } catch (error) {
      showAlert({
        type: 'error',
        title: 'Update Failed',
        message: 'Failed to update transaction',
        buttons: [{ text: 'OK' }],
      });
    }
  };

  // Get filter summary
  const getFilterSummary = () => {
    const parts = [];
    if (filters.transactionType !== 'all') parts.push(filters.transactionType);
    if (filters.selectedCategory) parts.push(filters.selectedCategory);
    return parts.length > 0 ? parts.join(' • ') : 'No filters';
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Transactions</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryCardsRow}>
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Income</Text>
          <Text style={[styles.summaryValue, { color: '#22C55E' }]}>+{currencySymbol}{totalIncome.toFixed(0)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Expense</Text>
          <Text style={[styles.summaryValue, { color: '#EF4444' }]}>-{currencySymbol}{totalExpense.toFixed(0)}</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Net</Text>
          <Text style={[styles.summaryValue, { color: netBalance >= 0 ? '#22C55E' : '#EF4444' }]}>
            {netBalance >= 0 ? '+' : ''}{currencySymbol}{netBalance.toFixed(0)}
          </Text>
        </View>
      </View>

      {/* Filter and Export Section */}
      <View style={[styles.actionsRow, { borderBottomColor: currentTheme.border }]}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
          onPress={() => setShowFilterModal(true)}
        >
          <Filter size={18} color={currentTheme.accent} />
          <Text style={[styles.actionButtonText, { color: currentTheme.text }]}>Filters</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
          onPress={handleExport}
        >
          <Download size={18} color={currentTheme.accent} />
          <Text style={[styles.actionButtonText, { color: currentTheme.text }]}>Export</Text>
        </TouchableOpacity>
      </View>

      {/* Time Period Tabs - Improved Layout */}
      <View style={[styles.filterTabsContainer, { borderBottomColor: currentTheme.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timePeriodScroll} scrollEventThrottle={16}>
          <View style={styles.timePeriodRow}>
            {[
              { label: 'This Month', value: 'month' as TimePeriod },
              { label: '3 Months', value: '3months' as TimePeriod },
              { label: '6 Months', value: '6months' as TimePeriod },
              { label: '12 Months', value: '12months' as TimePeriod },
            ].map(period => (
              <TouchableOpacity
                key={period.value}
                style={[
                  styles.timePeriodButton,
                  filters.timePeriod === period.value && {
                    backgroundColor: currentTheme.accent,
                  },
                ]}
                onPress={() => setFilters({ ...filters, timePeriod: period.value })}
              >
                <Text
                  style={[
                    styles.timePeriodButtonText,
                    {
                      color: filters.timePeriod === period.value ? '#FFFFFF' : currentTheme.secondaryText,
                    },
                  ]}
                >
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Transactions List */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map(tx => (
            <TouchableOpacity
              key={tx.id}
              style={[styles.transactionCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
              activeOpacity={0.8}
            >
              {/* Date and Type */}
              <View style={styles.transactionDate}>
                <Text style={[styles.txDate, { color: currentTheme.text }]}>
                  {formatDateForDisplay(tx.date)}
                </Text>
                <Text style={[styles.txCategory, { color: currentTheme.secondaryText }]}>
                  {tx.category}
                </Text>
              </View>

              {/* Amount and Actions */}
              <View style={styles.transactionAmount}>
                <View>
                  <Text
                    style={[
                      styles.txAmount,
                      {
                        color: tx.type === 'income' ? '#22C55E' : '#EF4444',
                      },
                    ]}
                  >
                    {tx.type === 'income' ? '+' : '-'}{currencySymbol}{tx.amount}
                  </Text>
                  {tx.notes && <Text style={[styles.txNotes, { color: currentTheme.secondaryText }]}>{tx.notes}</Text>}
                </View>

                <View style={styles.actionIcons}>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => openEditModal(tx)}
                  >
                    <Edit size={16} color={currentTheme.accent} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleDeleteTransaction(tx.id)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: currentTheme.secondaryText }]}>
              No transactions found
            </Text>
          </View>
        )}
        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Text style={[styles.modalCloseButton, { color: currentTheme.accent }]}>Done</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollView}>
              {/* Transaction Type Filter */}
              <View style={styles.filterGroup}>
                <Text style={[styles.filterGroupTitle, { color: currentTheme.text }]}>Type</Text>
                <View style={styles.filterOptions}>
                  {[
                    { label: 'All', value: 'all' as TransactionType },
                    { label: 'Income', value: 'income' as TransactionType },
                    { label: 'Expense', value: 'expense' as TransactionType },
                  ].map(option => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.filterOption,
                        {
                          backgroundColor: filters.transactionType === option.value ? currentTheme.accent : currentTheme.card,
                          borderColor: currentTheme.border,
                        },
                      ]}
                      onPress={() => setFilters({ ...filters, transactionType: option.value })}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          { color: filters.transactionType === option.value ? '#FFFFFF' : currentTheme.text },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Category Filter */}
              <View style={styles.filterGroup}>
                <Text style={[styles.filterGroupTitle, { color: currentTheme.text }]}>Category</Text>
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[
                      styles.filterOption,
                      {
                        backgroundColor: filters.selectedCategory === null ? currentTheme.accent : currentTheme.card,
                        borderColor: currentTheme.border,
                      },
                    ]}
                    onPress={() => setFilters({ ...filters, selectedCategory: null })}
                  >
                    <Text
                      style={[
                        styles.filterOptionText,
                        { color: filters.selectedCategory === null ? '#FFFFFF' : currentTheme.text },
                      ]}
                    >
                      All
                    </Text>
                  </TouchableOpacity>

                  {getAllCategories().map(category => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.filterOption,
                        {
                          backgroundColor: filters.selectedCategory === category ? currentTheme.accent : currentTheme.card,
                          borderColor: currentTheme.border,
                        },
                      ]}
                      onPress={() => setFilters({ ...filters, selectedCategory: category })}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          { color: filters.selectedCategory === category ? '#FFFFFF' : currentTheme.text },
                        ]}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Sort Filter */}
              <View style={styles.filterGroup}>
                <Text style={[styles.filterGroupTitle, { color: currentTheme.text }]}>Sort By</Text>
                <View style={styles.filterOptions}>
                  {[
                    { label: 'Newest', value: 'newest' as SortOption },
                    { label: 'Oldest', value: 'oldest' as SortOption },
                    { label: 'Amount (High)', value: 'amount-high' as SortOption },
                    { label: 'Amount (Low)', value: 'amount-low' as SortOption },
                  ].map(option => (
                    <TouchableOpacity
                      key={option.value}
                      style={[
                        styles.filterOption,
                        {
                          backgroundColor: filters.sortBy === option.value ? currentTheme.accent : currentTheme.card,
                          borderColor: currentTheme.border,
                        },
                      ]}
                      onPress={() => setFilters({ ...filters, sortBy: option.value })}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          { color: filters.sortBy === option.value ? '#FFFFFF' : currentTheme.text },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Transaction Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Edit Transaction</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Text style={[styles.modalCloseButton, { color: currentTheme.accent }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollView}>
              <View style={styles.editForm}>
                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, { color: currentTheme.text }]}>Amount</Text>
                  <View style={[styles.formInput, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                    <Text style={[styles.currencySymbol, { color: currentTheme.text }]}>{currencySymbol}</Text>
                    <Text style={[styles.amountInput, { color: currentTheme.text }]}>{editAmount}</Text>
                  </View>
                </View>

                <View style={styles.formGroup}>
                  <Text style={[styles.formLabel, { color: currentTheme.text }]}>Notes</Text>
                  <View style={[styles.formInput, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, minHeight: 80 }]}>
                    <Text style={[styles.notesInput, { color: currentTheme.text }]}>{editNotes}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: currentTheme.accent }]}
                  onPress={handleSaveEdit}
                >
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </TouchableOpacity>
              </View>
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 18,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  summaryCardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 16,
    gap: 11,
  },
  summaryCard: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.3,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 14,
    gap: 11,
    borderBottomWidth: 1,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 11,
    borderWidth: 1.3,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },
  filterTabsContainer: {
    paddingHorizontal: 0,
    paddingVertical: 12,
    borderBottomWidth: 1,
    backgroundColor: 'transparent',
  },
  timePeriodScroll: {
    paddingHorizontal: 16,
  },
  timePeriodRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  timePeriodButton: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1.3,
  },
  timePeriodButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },
  scrollView: {
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 40,
  },
  transactionCard: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
    marginTop: 2,
    borderRadius: 13,
    borderWidth: 1.3,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionDate: {
    flex: 1,
  },
  txDate: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 5,
    letterSpacing: -0.2,
  },
  txCategory: {
    fontSize: 12,
    fontWeight: '600',
  },
  transactionAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: -0.2,
  },
  txNotes: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  actionIcons: {
    flexDirection: 'row',
    gap: 13,
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
  },
  emptyState: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '800',
  },
  bottomPadding: {
    height: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalCloseButton: {
    fontSize: 26,
    fontWeight: '700',
  },
  modalScrollView: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  filterGroup: {
    marginBottom: 28,
  },
  filterGroupTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  filterOption: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1.3,
  },
  filterOptionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  editForm: {
    paddingVertical: 18,
  },
  formGroup: {
    marginBottom: 18,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  formInput: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.3,
    alignItems: 'flex-start',
  },
  currencySymbol: {
    fontSize: 15,
    fontWeight: '800',
    marginRight: 4,
  },
  amountInput: {
    fontSize: 16,
    fontWeight: '900',
  },
  notesInput: {
    fontSize: 13,
    fontWeight: '600',
  },
  saveButton: {
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
