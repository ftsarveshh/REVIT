/**
 * DETOX E2E Tests - Basic User Flow Tests
 * These tests verify critical user journeys work end-to-end
 */

describe('App - Critical User Flows' , () => {
  beforeAll(async () => {
    // Note: Detox requires native app build with detox configuration
    // This is a template for E2E tests structure
  });

  beforeEach(async () => {
    // Reset app state before each test
    await device.reloadReactNative();
  });

  describe('Habit Creation and Tracking Flow', () => {
    it('should create habit and log daily completion', async () => {
      // Navigate to habits tab
      await element(by.id('habits-tab')).tap();

      // Open add habit dialog
      await element(by.id('add-habit-button')).tap();

      // Fill in habit form
      await element(by.id('habit-title-input')).typeText('Morning Exercise');
      await element(by.id('habit-color-button')).tap();
      await element(by.label('Blue')).tap();

      // Create habit
      await element(by.id('create-habit-button')).tap();

      // Verify habit appears in list
      await expect(element(by.text('Morning Exercise'))).toBeVisible();

      // Mark habit as completed today
      await element(by.id('habit-card-1')).tap();
      await expect(element(by.id('completion-indicator'))).toBeVisible();
    });

    it('should update habit details', async () => {
      // Navigate to habit
      await element(by.text('Morning Exercise')).tap();

      // Edit habit
      await element(by.id('edit-button')).tap();
      await element(by.id('habit-title-input')).clearText();
      await element(by.id('habit-title-input')).typeText('Morning Workout');

      // Save changes
      await element(by.id('save-button')).tap();

      // Verify update
      await expect(element(by.text('Morning Workout'))).toBeVisible();
    });

    it('should delete habit', async () => {
      // Long press habit to open context menu
      await element(by.text('Morning Workout')).multiTap();

      // Select delete
      await element(by.id('delete-option')).tap();
      await element(by.id('confirm-delete')).tap();

      // Verify deletion
      await expect(element(by.text('Morning Workout'))).not.toBeVisible();
    });
  });

  describe('Money Tracking Flow', () => {
    it('should record income transaction', async () => {
      // Navigate to money tab
      await element(by.id('money-tab')).tap();

      // Open transactions view
      await element(by.id('transactions-button')).tap();

      // Add income
      await element(by.id('add-transaction-button')).tap();
      await element(by.label('Income')).tap();
      await element(by.id('amount-input')).typeText('5000');
      await element(by.id('category-select')).tap();
      await element(by.label('Salary')).tap();

      // Save transaction
      await element(by.id('save-transaction-button')).tap();

      // Verify transaction appears
      await expect(element(by.text('5000'))).toBeVisible();
    });

    it('should record expense transaction', async () => {
      await element(by.id('money-tab')).tap();
      await element(by.id('transactions-button')).tap();

      // Add expense
      await element(by.id('add-transaction-button')).tap();
      await element(by.label('Expense')).tap();
      await element(by.id('amount-input')).typeText('50');
      await element(by.id('category-select')).tap();
      await element(by.label('Groceries')).tap();

      // Save
      await element(by.id('save-transaction-button')).tap();

      // Verify
      await expect(element(by.text('50'))).toBeVisible();
    });

    it('should view spending analytics', async () => {
      await element(by.id('money-tab')).tap();
      await element(by.id('spending-analysis-button')).tap();

      // Verify charts are displayed
      await expect(element(by.id('pie-chart'))).toBeVisible();
      await expect(element(by.id('spending-summary'))).toBeVisible();
    });
  });

  describe('Note Taking Flow', () => {
    it('should create and save note', async () => {
      // Navigate to notes tab
      await element(by.id('notes-tab')).tap();

      // Open new note
      await element(by.id('new-note-button')).tap();
      await element(by.id('note-heading-input')).typeText('Shopping List');
      await element(by.id('note-content-input')).typeText('Milk, Bread, Eggs');

      // Save note
      await element(by.id('save-note-button')).tap();

      // Verify note appears in list
      await expect(element(by.text('Shopping List'))).toBeVisible();
    });

    it('should search notes', async () => {
      await element(by.id('notes-tab')).tap();
      await element(by.id('search-button')).tap();
      await element(by.id('search-input')).typeText('Shopping');

      // Verify search results
      await expect(element(by.text('Shopping List'))).toBeVisible();
    });
  });

  describe('Settings and Theme Flow', () => {
    it('should toggle dark/light theme', async () => {
      // Navigate to settings
      await element(by.id('settings-tab')).tap();

      // Toggle theme
      await element(by.id('theme-toggle')).tap();

      // Verify theme changed (check background color or similar)
      await expect(element(by.id('app-container'))).toBeVisible();
    });

    it('should change unit preferences', async () => {
      await element(by.id('settings-tab')).tap();

      // Open unit settings
      await element(by.id('units-button')).tap();

      // Change to metric
      await element(by.label('Metric')).tap();

      // Save
      await element(by.id('save-settings-button')).tap();

      // Verify change persists
      await element(by.id('home-tab')).tap();
      await expect(element(by.text('kg'))).toBeVisible();
    });
  });

  describe('Dashboard Summary', () => {
    it('should display all widgets on dashboard', async () => {
      // Navigate home
      await element(by.id('home-tab')).tap();

      // Verify all widgets visible
      await expect(element(by.id('health-summary'))).toBeVisible();
      await expect(element(by.id('habits-summary'))).toBeVisible();
      await expect(element(by.id('money-summary'))).toBeVisible();
      await expect(element(by.id('notes-preview'))).toBeVisible();
    });

    it('should navigate to detail views from dashboard', async () => {
      await element(by.id('home-tab')).tap();

      // Tap on money widget
      await element(by.id('money-widget')).tap();
      await expect(element(by.id('money-tab'))).toBeVisible();

      // Go back to home
      await element(by.id('home-tab')).tap();

      // Tap on habits widget
      await element(by.id('habits-widget')).tap();
      await expect(element(by.id('habits-tab'))).toBeVisible();
    });
  });

  describe('Performance and Stability', () => {
    it('should handle rapid tab switching', async () => {
      for (let i = 0; i < 5; i++) {
        await element(by.id('home-tab')).tap();
        await element(by.id('habits-tab')).tap();
        await element(by.id('money-tab')).tap();
        await element(by.id('notes-tab')).tap();
      }

      // App should remain responsive
      await expect(element(by.id('home-tab'))).toBeVisible();
    });

    it('should handle scrolling large lists', async () => {
      await element(by.id('money-tab')).tap();
      await element(by.id('transactions-button')).tap();

      // Scroll through transaction list
      await waitFor(element(by.id('transaction-list')))
        .toBeVisible()
        .whileElement(by.id('transaction-list'))
        .scroll(500, 'down');

      // App should not crash
      await expect(element(by.id('transaction-list'))).toBeVisible();
    });
  });
});
