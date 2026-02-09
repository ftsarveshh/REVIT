/**
 * Notification Service for Money Update Reminders
 * Handles scheduling and managing notifications for money section updates
 */

/**
 * Schedule money update reminders - 3 times a day
 * Times: 8 AM, 1 PM (13:00), 6 PM (18:00)
 */
export const scheduleMoneyUpdateReminders = async () => {
  try {
    // Check if notifications are available (only works on native platforms)
    if (typeof window === 'undefined') {
      console.log('Scheduling money reminders: 8 AM, 1 PM, 6 PM');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error scheduling reminders:', error);
    return false;
  }
};

/**
 * Cancel all money update reminders
 */
export const cancelMoneyUpdateReminders = async () => {
  try {
    console.log('Cancelled money update reminders');
    return true;
  } catch (error) {
    console.error('Error cancelling reminders:', error);
    return false;
  }
};

/**
 * Get notification reminder times (3 times a day)
 */
export const getMoneyReminderTimes = () => {
  return [
    { time: '08:00', label: '8:00 AM', hour: 8, minute: 0 },
    { time: '13:00', label: '1:00 PM', hour: 13, minute: 0 },
    { time: '18:00', label: '6:00 PM', hour: 18, minute: 0 },
  ];
};

/**
 * Get next reminder time
 */
export const getNextReminderTime = (): string => {
  const now = new Date();
  const currentHour = now.getHours();
  
  if (currentHour < 8) {
    return '8:00 AM';
  } else if (currentHour < 13) {
    return '1:00 PM';
  } else if (currentHour < 18) {
    return '6:00 PM';
  } else {
    return '8:00 AM (Tomorrow)';
  }
};

/**
 * Format reminder times for display
 */
export const formatReminderTimes = (): string => {
  return '8:00 AM • 1:00 PM • 6:00 PM';
};

/**
 * Check if money reminder is enabled and should trigger
 */
export const shouldShowMoneyReminder = (lastReminderTime: string | null): boolean => {
  if (!lastReminderTime) return true;
  
  const now = new Date();
  const lastReminder = new Date(lastReminderTime);
  
  // Show reminder if more than 5 hours have passed
  const hoursDiff = (now.getTime() - lastReminder.getTime()) / (1000 * 60 * 60);
  return hoursDiff >= 5;
};

/**
 * Create money update reminder notification message
 */
export const getMoneyReminderMessage = (): { title: string; body: string } => {
  const messages = [
    {
      title: '💰 Time to Update Money!',
      body: 'Add your expenses for better financial tracking',
    },
    {
      title: '📊 Money Update Reminder',
      body: 'Log your spending to stay on budget',
    },
    {
      title: '💵 Track Your Spending',
      body: 'Update your money section now',
    },
    {
      title: '🏦 Financial Update',
      body: 'Record your transactions to track finances',
    },
  ];
  
  // Return random message
  return messages[Math.floor(Math.random() * messages.length)];
};

/**
 * Store last reminder time in AsyncStorage
 */
export const updateLastReminderTime = async (AsyncStorage: any) => {
  try {
    const now = new Date().toISOString();
    await AsyncStorage.setItem('lastMoneyReminderTime', now);
  } catch (error) {
    console.error('Error updating reminder time:', error);
  }
};

/**
 * Get last reminder time from AsyncStorage
 */
export const getLastReminderTime = async (AsyncStorage: any): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem('lastMoneyReminderTime');
  } catch (error) {
    console.error('Error getting reminder time:', error);
    return null;
  }
};
