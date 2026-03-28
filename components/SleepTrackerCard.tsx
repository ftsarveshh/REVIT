import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import {
  Moon,
  Clock,
  TrendingUp,
  Plus,
  X,
  Edit2,
} from 'lucide-react-native';
import ThemedNotification, { NotificationType } from './ThemedNotification';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

interface SleepSession {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  duration: number;
  quality: number;
  notes?: string;
}

interface SleepTrackerCardProps {
  sleepSessions: SleepSession[];
  onAddSleep?: (session: SleepSession) => Promise<void>;
  onEditSleep?: (session: SleepSession) => Promise<void>;
  onDeleteSleep?: (id: string) => Promise<void>;
  showModal?: boolean;
  onModalVisibilityChange?: (visible: boolean) => void;
}

export default function SleepTrackerCard({
  sleepSessions,
  onAddSleep,
  onEditSleep,
  onDeleteSleep,
  showModal: externalShowModal,
  onModalVisibilityChange,
}: SleepTrackerCardProps) {
  const { theme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const [internalShowModal, setInternalShowModal] = useState(false);
  const showModal = externalShowModal !== undefined ? externalShowModal : internalShowModal;
  const setShowModal = (value: boolean) => {
    if (externalShowModal === undefined) {
      setInternalShowModal(value);
    }
    onModalVisibilityChange?.(value);
  };
  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState('4');
  const [notes, setNotes] = useState('');
  const [show30DaysModal, setShow30DaysModal] = useState(false);
  const [notification, setNotification] = useState<{
    visible: boolean;
    message: string;
    type: NotificationType;
  }>({ visible: false, message: '', type: 'success' });

  const showNotification = (message: string, type: NotificationType) => {
    setNotification({ visible: true, message, type });
  };

  const hideNotification = () => {
    setNotification({ ...notification, visible: false });
  };

  // Calculate average sleep for last 7 days
  const lastWeekSleep = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekSessions = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    if (weekSessions.length === 0) return 0;
    
    const totalMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);
    return (totalMinutes / weekSessions.length / 60).toFixed(1);
  }, [sleepSessions]);

  // Calculate average quality for last 7 days
  const weeklyAverageQuality = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekSessions = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    if (weekSessions.length === 0) return 0;
    
    const totalQuality = weekSessions.reduce((sum, s) => sum + s.quality, 0);
    return Math.round(totalQuality / weekSessions.length);
  }, [sleepSessions]);

  // Calculate sleep consistency (nights logged in last 7 days)
  const sleepConsistency = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekSessions = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    return weekSessions.length;
  }, [sleepSessions]);

  // Get today's sleep if exists
  const todaySleep = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return sleepSessions.find(s => s.date === today);
  }, [sleepSessions]);

  // Get last 7 days sleep data for mini chart
  const last7Days = useMemo(() => {
    const today = new Date();
    const days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const session = sleepSessions.find(s => s.date === dateStr);
      
      days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: session ? (session.duration / 60).toFixed(1) : 0,
        quality: session?.quality || 0,
      });
    }
    
    return days;
  }, [sleepSessions]);

  // Get last 30 days sleep data for history
  const last30Days = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    return sleepSessions
      .filter(s => {
        const sessionDate = new Date(s.date);
        return sessionDate >= thirtyDaysAgo && sessionDate <= today;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sleepSessions]);

  const calculateDuration = (bedTime: string, wakeTime: string): number => {
    const [bedHour, bedMin] = bedTime.split(':').map(Number);
    const [wakeHour, wakeMin] = wakeTime.split(':').map(Number);
    
    let bedMinutes = bedHour * 60 + bedMin;
    let wakeMinutes = wakeHour * 60 + wakeMin;
    
    // If wake time is on next day
    if (wakeMinutes <= bedMinutes) {
      wakeMinutes += 24 * 60;
    }
    
    return wakeMinutes - bedMinutes;
  };

  const handleOpenModal = (session?: SleepSession) => {
    if (session) {
      setEditingSession(session);
      setSelectedDate(session.date);
      setBedTime(session.bedTime);
      setWakeTime(session.wakeTime);
      setQuality(session.quality.toString());
      setNotes(session.notes || '');
    } else {
      setEditingSession(null);
      setSelectedDate(new Date().toISOString().split('T')[0]);
      setBedTime('23:00');
      setWakeTime('07:00');
      setQuality('4');
      setNotes('');
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!bedTime || !wakeTime) {
      showNotification('Please enter both bed and wake times', 'error');
      return;
    }

    // Validate that bedTime is before wakeTime
    const bedHour = parseInt(bedTime.split(':')[0]);
    const bedMinute = parseInt(bedTime.split(':')[1]);
    const wakeHour = parseInt(wakeTime.split(':')[0]);
    const wakeMinute = parseInt(wakeTime.split(':')[1]);
    
    const bedTotalMinutes = bedHour * 60 + bedMinute;
    const wakeTotalMinutes = wakeHour * 60 + wakeMinute;
    
    if (bedTotalMinutes >= wakeTotalMinutes) {
      showNotification('Wake time must be after bed time', 'error');
      return;
    }

    try {
      const duration = calculateDuration(bedTime, wakeTime);

      if (editingSession) {
        const updated: SleepSession = {
          ...editingSession,
          bedTime,
          wakeTime,
          duration,
          quality: parseInt(quality),
          notes,
        };
        // console.log('Updating sleep session:', updated);
        if (onEditSleep) {
          await onEditSleep(updated);
        }
      } else {
        const newSession: SleepSession = {
          id: Date.now().toString(),
          date: selectedDate,
          bedTime,
          wakeTime,
          duration,
          quality: parseInt(quality),
          notes,
        };
        // console.log('Adding new sleep session:', newSession);
        if (onAddSleep) {
          await onAddSleep(newSession);
        }
      }

      setShowModal(false);
      showNotification(
        editingSession ? 'Sleep updated successfully! 🌙' : 'Sleep recorded successfully! 🌙',
        'success'
      );
    } catch (error) {
      showNotification('Failed to save sleep data. Please try again.', 'error');
      // console.error('Sleep save error:', error);
    }
  };

  const getQualityColor = (quality: number) => {
    if (quality >= 4) return '#22C55E';
    if (quality === 3) return '#F59E0B';
    return '#EF4444';
  };

  const getQualityLabel = (quality: number) => {
    const labels = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
    return labels[quality - 1] || 'Unknown';
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Moon size={20} color="#8B5CF6" style={styles.icon} />
          <View>
            <Text style={[styles.title, { color: currentTheme.text }]}>Sleep Tracker</Text>
            <Text style={[styles.subtitle, { color: currentTheme.secondaryText }]}>
              {todaySleep ? `${(todaySleep.duration / 60).toFixed(1)}h last night` : 'No data today'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: '#8B5CF6' }]}
          onPress={() => handleOpenModal()}
        >
          <Plus size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View
          style={[
            styles.statBox,
            { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border },
          ]}
        >
          <Clock size={16} color="#8B5CF6" />
          <Text style={[styles.statValue, { color: currentTheme.text }]}>{lastWeekSleep}h</Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Avg Sleep</Text>
        </View>

        <View
          style={[
            styles.statBox,
            { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border },
          ]}
        >
          <Moon size={16} color="#F59E0B" />
          <Text style={[styles.statValue, { color: currentTheme.text }]}>
            {weeklyAverageQuality > 0 ? getQualityLabel(weeklyAverageQuality) : 'N/A'}
          </Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Quality</Text>
        </View>

        <View
          style={[
            styles.statBox,
            { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border },
          ]}
        >
          <TrendingUp size={16} color="#22C55E" />
          <Text style={[styles.statValue, { color: currentTheme.text }]}>
            {sleepConsistency}/7
          </Text>
          <Text style={[styles.statLabel, { color: currentTheme.secondaryText }]}>Nights</Text>
        </View>
      </View>

      {/* Mini Chart - Last 7 Days */}
      <View style={styles.chartSection}>
        <View style={styles.chartHeader}>
          <Text style={[styles.chartTitle, { color: currentTheme.text }]}>Last 7 Days (Tap to edit)</Text>
          <TouchableOpacity
            style={[styles.last30DaysButton, { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border }]}
            onPress={() => setShow30DaysModal(true)}
          >
            <Text style={[styles.last30DaysButtonText, { color: currentTheme.text }]}>Last 30 Days</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.miniChart}>
          {last7Days.map((day, idx) => {
            const today = new Date();
            const chartDate = new Date(today);
            chartDate.setDate(chartDate.getDate() - (6 - idx));
            const dateStr = chartDate.toISOString().split('T')[0];
            const sessionForDay = sleepSessions.find(s => s.date === dateStr);
            
            return (
              <TouchableOpacity 
                key={idx} 
                style={styles.chartColumn}
                onPress={() => {
                  setSelectedDate(dateStr);
                  if (sessionForDay) {
                    handleOpenModal(sessionForDay);
                  } else {
                    // Open modal for new entry on that date
                    setEditingSession(null);
                    setBedTime('23:00');
                    setWakeTime('07:00');
                    setQuality('4');
                    setNotes('');
                    setShowModal(true);
                  }
                }}
              >
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${Math.min(Number(day.hours) * 12.5, 100)}%`,
                        backgroundColor: getQualityColor(day.quality),
                        opacity: sessionForDay ? 1 : 0.5,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.dayLabel, { color: currentTheme.secondaryText }]}>
                  {day.day}
                </Text>
                <Text style={[styles.hoursLabel, { color: currentTheme.text }]}>
                  {Number(day.hours).toFixed(1)}h
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Today's Session - If exists */}
      {todaySleep && (
        <View style={[styles.todaySession, { borderColor: currentTheme.border }]}>
          <View style={styles.sessionHeader}>
            <Text style={[styles.sessionDate, { color: currentTheme.text }]}>Today</Text>
            <View style={styles.sessionActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleOpenModal(todaySleep)}
              >
                <Edit2 size={16} color="#8B5CF6" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={async () => {
                  if (onDeleteSleep) {
                    try {
                      await onDeleteSleep(todaySleep.id);
                      showNotification('Sleep record deleted successfully!', 'success');
                    } catch (error) {
                      showNotification('Failed to delete sleep record', 'error');
                      // console.error('Delete sleep error:', error);
                    }
                  }
                }}
              >
                <X size={16} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.sessionDetails}>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>
                Bed Time
              </Text>
              <Text style={[styles.detailValue, { color: currentTheme.text }]}>
                {todaySleep.bedTime}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>
                Wake Time
              </Text>
              <Text style={[styles.detailValue, { color: currentTheme.text }]}>
                {todaySleep.wakeTime}
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>
                Duration
              </Text>
              <Text style={[styles.detailValue, { color: currentTheme.text }]}>
                {(todaySleep.duration / 60).toFixed(1)}h
              </Text>
            </View>
            <View
              style={[
                styles.detailItem,
                { backgroundColor: getQualityColor(todaySleep.quality) + '20' },
              ]}
            >
              <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>
                Quality
              </Text>
              <Text
                style={[
                  styles.detailValue,
                  { color: getQualityColor(todaySleep.quality), fontWeight: '700' },
                ]}
              >
                {getQualityLabel(todaySleep.quality)}
              </Text>
            </View>
          </View>
          {todaySleep.notes && (
            <Text style={[styles.notes, { color: currentTheme.secondaryText }]}>
              📝 {todaySleep.notes}
            </Text>
          )}
        </View>
      )}

      {/* Modal for Adding/Editing */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {editingSession ? 'Edit Sleep' : 'Log Sleep'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Bed Time Input */}
              <View style={styles.inputSection}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Bed Time</Text>
                <TextInput
                  style={[styles.timeInput, { color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="HH:MM"
                  value={bedTime}
                  onChangeText={setBedTime}
                  placeholderTextColor={currentTheme.secondaryText}
                />
              </View>

              {/* Wake Time Input */}
              <View style={styles.inputSection}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Wake Time</Text>
                <TextInput
                  style={[styles.timeInput, { color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="HH:MM"
                  value={wakeTime}
                  onChangeText={setWakeTime}
                  placeholderTextColor={currentTheme.secondaryText}
                />
              </View>

              {/* Duration Display */}
              <View style={styles.inputSection}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Duration</Text>
                <View style={[styles.durationBox, { backgroundColor: currentTheme.secondaryBackground }]}>
                  <Text style={[styles.durationText, { color: currentTheme.text }]}>
                    {(calculateDuration(bedTime, wakeTime) / 60).toFixed(1)} hours
                  </Text>
                </View>
              </View>

              {/* Quality Slider */}
              <View style={styles.inputSection}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Quality</Text>
                <View style={styles.qualityContainer}>
                  {[1, 2, 3, 4, 5].map(q => (
                    <TouchableOpacity
                      key={q}
                      style={[
                        styles.qualityButton,
                        {
                          backgroundColor:
                            parseInt(quality) === q
                              ? getQualityColor(q)
                              : currentTheme.secondaryBackground,
                          borderColor: parseInt(quality) === q ? getQualityColor(q) : 'transparent',
                        },
                      ]}
                      onPress={() => setQuality(q.toString())}
                    >
                      <Text
                        style={[
                          styles.qualityButtonText,
                          {
                            color: parseInt(quality) === q ? '#FFF' : currentTheme.secondaryText,
                          },
                        ]}
                      >
                        {q}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Notes Input */}
              <View style={styles.inputSection}>
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Notes (Optional)</Text>
                <TextInput
                  style={[styles.notesInput, { color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="How did you sleep?"
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  placeholderTextColor={currentTheme.secondaryText}
                />
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: currentTheme.border }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={[styles.cancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveButton, { backgroundColor: '#8B5CF6' }]} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Save Sleep</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal for Last 30 Days Sleep History */}
      <Modal visible={show30DaysModal} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.historyModalContent, { backgroundColor: currentTheme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Last 30 Days Sleep History</Text>
              <TouchableOpacity onPress={() => setShow30DaysModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            {last30Days.length > 0 ? (
              <ScrollView style={styles.historyList}>
                {last30Days.map((session, idx) => (
                  <View
                    key={session.id}
                    style={[
                      styles.historyItem,
                      {
                        backgroundColor: currentTheme.secondaryBackground,
                        borderColor: currentTheme.border,
                      },
                      idx !== last30Days.length - 1 && { marginBottom: 8 },
                    ]}
                  >
                    <View style={styles.historyItemLeft}>
                      <Text style={[styles.historyDate, { color: currentTheme.text }]}>
                        {new Date(session.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          weekday: 'short',
                        })}
                      </Text>
                      <View style={styles.historyDetails}>
                        <Text style={[styles.historyDetailText, { color: currentTheme.secondaryText }]}>
                          {session.bedTime} - {session.wakeTime}
                        </Text>
                        <Text style={[styles.historyDetailText, { color: currentTheme.secondaryText }]}>
                          {(session.duration / 60).toFixed(1)}h
                        </Text>
                      </View>
                    </View>
                    <View
                      style={[
                        styles.qualityBadge,
                        { backgroundColor: getQualityColor(session.quality) },
                      ]}
                    >
                      <Text style={styles.qualityBadgeText}>{session.quality}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <View style={styles.emptyState}>
                <Moon size={48} color={currentTheme.secondaryText} />
                <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
                  No sleep data for the last 30 days
                </Text>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <ThemedNotification
        visible={notification.visible}
        message={notification.message}
        type={notification.type}
        duration={3000}
        onHide={hideNotification}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 8,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginVertical: 6,
  },
  statLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  chartSection: {
    marginBottom: 16,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  last30DaysButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  last30DaysButtonText: {
    fontSize: 11,
    fontWeight: '600',
  },
  miniChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 80,
    gap: 6,
  },
  chartColumn: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    padding: 4,
    borderRadius: 8,
  },
  barContainer: {
    width: '100%',
    height: 60,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 0,
  },
  bar: {
    width: '80%',
    borderRadius: 4,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
  },
  hoursLabel: {
    fontSize: 9,
    fontWeight: '700',
  },
  todaySession: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sessionDate: {
    fontSize: 14,
    fontWeight: '700',
  },
  sessionActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sessionDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 8,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  detailLabel: {
    fontSize: 10,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '700',
  },
  notes: {
    fontSize: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalBody: {
    marginBottom: 16,
  },
  inputSection: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  timeInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  durationBox: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  durationText: {
    fontSize: 16,
    fontWeight: '700',
  },
  qualityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  qualityButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  qualityButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  historyModalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: '90%',
  },
  historyList: {
    marginBottom: 12,
    paddingRight: 4,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  historyItemLeft: {
    flex: 1,
  },
  historyDate: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  historyDetails: {
    flexDirection: 'row',
    gap: 12,
  },
  historyDetailText: {
    fontSize: 12,
  },
  qualityBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qualityBadgeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  emptyStateText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
});
