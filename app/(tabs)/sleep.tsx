import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  Animated,
  Dimensions,
  SafeAreaView,
  Platform,
  FlatList,
  Alert,
  Keyboard,
} from 'react-native';
import {
  Moon,
  Clock,
  TrendingUp,
  Plus,
  X,
  Edit2,
  Home,
  TrendingDown,
  Award,
  Activity,
  FileText,
} from 'lucide-react-native';
import ThemedNotification, { NotificationType } from '@/components/ThemedNotification';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';

const { width, height } = Dimensions.get('window');

interface SleepSession {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  duration: number;
  quality: number;
  notes?: string;
}

export default function SleepTrackerScreen() {
  const { theme, sleepSessions, addSleepSession, updateSleepSession, removeSleepSession } = useApp();
  const currentTheme = THEME_CONFIG[theme];

  const [showModal, setShowModal] = useState(false);
  const [show30DaysModal, setShow30DaysModal] = useState(false);
  const [editingSession, setEditingSession] = useState<SleepSession | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState('4');
  const [notes, setNotes] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'weekly' | 'history'>('overview');
  const [notification, setNotification] = useState<{
    visible: boolean;
    message: string;
    type: NotificationType;
  }>({ visible: false, message: '', type: 'success' });

  // AM/PM Format preferences
  const [use24HourFormat, setUse24HourFormat] = useState(true);
  const [bedTimeAMPM, setBedTimeAMPM] = useState<'AM' | 'PM'>('PM');
  const [wakeTimeAMPM, setWakeTimeAMPM] = useState<'AM' | 'PM'>('AM');

  const showNotification = (message: string, type: NotificationType) => {
    setNotification({ visible: true, message, type });
  };

  const hideNotification = () => {
    setNotification({ ...notification, visible: false });
  };

  // Calculate statistics
  const lastWeekSleep = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weekSessions = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    if (weekSessions.length === 0) return '0.0';

    const totalMinutes = weekSessions.reduce((sum, s) => sum + s.duration, 0);
    return (totalMinutes / weekSessions.length / 60).toFixed(1);
  }, [sleepSessions]);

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

  const sleepConsistency = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const weekSessions = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    return weekSessions.length;
  }, [sleepSessions]);

  const todaySleep = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return sleepSessions.find(s => s.date === today);
  }, [sleepSessions]);

  // Sleep trend (last 7 days vs previous 7 days)
  const sleepTrend = useMemo(() => {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);

    const thisWeek = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= weekAgo && sessionDate <= today;
    });

    const lastWeek = sleepSessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= twoWeeksAgo && sessionDate < weekAgo;
    });

    const thisWeekAvg = thisWeek.length > 0 ? thisWeek.reduce((sum, s) => sum + s.duration, 0) / thisWeek.length / 60 : 0;
    const lastWeekAvg = lastWeek.length > 0 ? lastWeek.reduce((sum, s) => sum + s.duration, 0) / lastWeek.length / 60 : 0;

    if (lastWeekAvg === 0) return 0;
    return ((thisWeekAvg - lastWeekAvg) / lastWeekAvg) * 100;
  }, [sleepSessions]);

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
        date: dateStr,
        hours: session ? (session.duration / 60).toFixed(1) : 0,
        quality: session?.quality || 0,
        session,
      });
    }

    return days;
  }, [sleepSessions]);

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

  // Validate time format (HH:MM where HH is 00-23 and MM is 00-59, or 1-12:MM for 12-hour)
  const isValidTimeFormat = (timeStr: string, is24Hour: boolean = true): boolean => {
    if (is24Hour) {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      return timeRegex.test(timeStr);
    } else {
      // 12-hour format: 1-12:MM
      const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9]$/;
      return timeRegex.test(timeStr);
    }
  };

  // Convert 24-hour time to 12-hour format
  const convertTo12Hour = (time24: string): { time: string; ampm: 'AM' | 'PM' } => {
    const [hours, minutes] = time24.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    return { time: `${String(hours12).padStart(1, '0')}:${String(minutes).padStart(2, '0')}`, ampm };
  };

  // Convert 12-hour time to 24-hour format
  const convertTo24Hour = (time12: string, ampm: 'AM' | 'PM'): string => {
    let [hours, minutes] = time12.split(':').map(Number);
    if (ampm === 'PM' && hours !== 12) {
      hours += 12;
    } else if (ampm === 'AM' && hours === 12) {
      hours = 0;
    }
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  // Format time input - allow user to type naturally, auto-insert colon
  const formatTimeInput = (input: string, is12Hour: boolean = false): string => {
    if (!input) return '';
    
    // Remove all non-numeric characters except colon
    let cleaned = input.replace(/[^0-9:]/g, '');
    
    if (!cleaned) return '';
    
    // If already has colon, just limit to HH:MM format
    if (cleaned.includes(':')) {
      const parts = cleaned.split(':');
      let hours = parts[0] || '';
      let minutes = parts[1] || '';
      
      // Limit based on format
      if (is12Hour) {
        hours = hours.substring(0, 2); // 1-12
        minutes = minutes.substring(0, 2);
      } else {
        hours = hours.substring(0, 2); // 0-23
        minutes = minutes.substring(0, 2);
      }
      
      if (hours && minutes.length === 2) {
        return `${hours}:${minutes}`;
      }
      return hours ? `${hours}:${minutes}` : '';
    }
    
    // Auto-insert colon after 2 digits (e.g., "1130" -> "11:30")
    if (cleaned.length >= 2) {
      const hours = cleaned.substring(0, 2);
      const minutes = cleaned.substring(2, 4); // Max 2 digits for minutes
      
      if (minutes.length === 2) {
        return `${hours}:${minutes}`;
      }
      
      return minutes ? `${hours}:${minutes}` : hours;
    }
    
    return cleaned;
  };

  const handleSave = async () => {
    try {
      // CRITICAL: Dismiss keyboard first - this was blocking the button!
      Keyboard.dismiss();
      
      console.log('🌙 [SLEEP] handleSave TRIGGERED - keyboard dismissed');
      console.log('🌙 [SLEEP] Current state:', { 
        bedTime, 
        bedTimeAMPM,
        wakeTime, 
        wakeTimeAMPM,
        use24HourFormat,
        quality, 
        notes: notes.substring(0, 20), 
        selectedDate, 
        editingSession: !!editingSession 
      });
      
      // Validate inputs exist and have minimum length
      if (!bedTime || bedTime.length < 4) {
        console.warn('🌙 [SLEEP] Bed time validation failed:', { bedTime, length: bedTime?.length });
        showNotification('Please enter bed time (HH:MM format)', 'error');
        return;
      }

      if (!wakeTime || wakeTime.length < 4) {
        console.warn('🌙 [SLEEP] Wake time validation failed:', { wakeTime, length: wakeTime?.length });
        showNotification('Please enter wake time (HH:MM format)', 'error');
        return;
      }

      // Validate time format based on selected format
      const bedTimeFormatValid = isValidTimeFormat(bedTime, use24HourFormat);
      const wakeTimeFormatValid = isValidTimeFormat(wakeTime, use24HourFormat);

      if (!bedTimeFormatValid) {
        const format = use24HourFormat ? '00:00-23:59' : '1:00-12:59';
        console.warn('🌙 [SLEEP] Bed time format invalid:', bedTime);
        showNotification(`Invalid bed time format. Use ${format}`, 'error');
        return;
      }

      if (!wakeTimeFormatValid) {
        const format = use24HourFormat ? '00:00-23:59' : '1:00-12:59';
        console.warn('🌙 [SLEEP] Wake time format invalid:', wakeTime);
        showNotification(`Invalid wake time format. Use ${format}`, 'error');
        return;
      }

      // Convert 12-hour times to 24-hour for internal storage and comparison
      let bedTime24h = bedTime;
      let wakeTime24h = wakeTime;
      
      if (!use24HourFormat) {
        bedTime24h = convertTo24Hour(bedTime, bedTimeAMPM);
        wakeTime24h = convertTo24Hour(wakeTime, wakeTimeAMPM);
        console.log('🌙 [SLEEP] Converted to 24h format:', { bedTime24h, wakeTime24h });
      }

      // Parse times
      const bedTimeParts = bedTime24h.split(':');
      const wakeTimeParts = wakeTime24h.split(':');
      
      const bedHour = parseInt(bedTimeParts[0]);
      const bedMinute = parseInt(bedTimeParts[1]);
      const wakeHour = parseInt(wakeTimeParts[0]);
      const wakeMinute = parseInt(wakeTimeParts[1]);

      console.log('🌙 [SLEEP] Parsed times:', { bedHour, bedMinute, wakeHour, wakeMinute });

      // Validate parsed values
      if (isNaN(bedHour) || isNaN(bedMinute) || isNaN(wakeHour) || isNaN(wakeMinute)) {
        console.error('🌙 [SLEEP] NaN in parsed times');
        showNotification('Invalid time values', 'error');
        return;
      }

      const bedTotalMinutes = bedHour * 60 + bedMinute;
      const wakeTotalMinutes = wakeHour * 60 + wakeMinute;

      if (bedTotalMinutes >= wakeTotalMinutes) {
        console.warn('🌙 [SLEEP] Wake time not after bed time:', { bedTotalMinutes, wakeTotalMinutes });
        showNotification('Wake time must be after bed time', 'error');
        return;
      }

      // Check if functions are available
      console.log('🌙 [SLEEP] Checking function availability:', {
        hasAddSleepSession: !!addSleepSession,
        hasUpdateSleepSession: !!updateSleepSession,
        isEditing: !!editingSession,
      });

      if (!addSleepSession && !editingSession) {
        console.error('🌙 [SLEEP] addSleepSession not available (new session)');
        showNotification('Sleep system not ready', 'error');
        return;
      }

      if (!updateSleepSession && editingSession) {
        console.error('🌙 [SLEEP] updateSleepSession not available (editing)');
        showNotification('Sleep system not ready', 'error');
        return;
      }

      // Use 24-hour format for duration calculation and storage
      const duration = calculateDuration(bedTime24h, wakeTime24h);
      const qualityInt = typeof quality === 'string' ? parseInt(quality) : quality;

      console.log('🌙 [SLEEP] About to save session:', {
        duration,
        quality: qualityInt,
        isEditing: !!editingSession,
      });

      if (editingSession) {
        const updated: SleepSession = {
          ...editingSession,
          bedTime: bedTime24h,
          wakeTime: wakeTime24h,
          duration,
          quality: qualityInt,
          notes,
        };
        
        console.log('🌙 [SLEEP] Calling updateSleepSession with:', updated);
        await updateSleepSession(updated);
        console.log('🌙 [SLEEP] updateSleepSession completed successfully');
      } else {
        const newSession: SleepSession = {
          id: Date.now().toString(),
          date: selectedDate,
          bedTime: bedTime24h,
          wakeTime: wakeTime24h,
          duration,
          quality: qualityInt,
          notes,
        };
        
        console.log('🌙 [SLEEP] Calling addSleepSession with:', newSession);
        await addSleepSession(newSession);
        console.log('🌙 [SLEEP] addSleepSession completed successfully');
      }

      console.log('🌙 [SLEEP] About to reset state and close modal');
      // Reset form state
      setBedTime(use24HourFormat ? '23:00' : '11:00');
      setWakeTime(use24HourFormat ? '07:00' : '7:00');
      setQuality('4');
      setNotes('');
      setEditingSession(null);
      setBedTimeAMPM('PM');
      setWakeTimeAMPM('AM');
      
      setShowModal(false);
      console.log('🌙 [SLEEP] Modal closed, notification being shown');
      
      showNotification(
        editingSession ? 'Sleep updated successfully! 🌙' : 'Sleep recorded successfully! 🌙',
        'success'
      );
      console.log('🌙 [SLEEP] handleSave completed successfully');
    } catch (error) {
      console.error('🌙 [SLEEP] CRITICAL ERROR in handleSave:', error);
      console.error('🌙 [SLEEP] Error type:', typeof error);
      console.error('🌙 [SLEEP] Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      showNotification(`Failed to save sleep data: ${error instanceof Error ? error.message : String(error)}`, 'error');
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

  const getSleepInsight = () => {
    if (sleepConsistency === 0) {
      return 'Start tracking your sleep to get insights!';
    }
    if (sleepTrend > 5) {
      return `✨ Great job! Your sleep is improving by ${Math.abs(sleepTrend).toFixed(0)}%`;
    }
    if (sleepTrend < -5) {
      return `💤 Your sleep has decreased by ${Math.abs(sleepTrend).toFixed(0)}%. Try to maintain consistency.`;
    }
    if (parseFloat(lastWeekSleep) >= 7 && parseFloat(lastWeekSleep) <= 9) {
      return '🎯 Perfect! You\'re getting the recommended 7-9 hours of sleep.';
    }
    if (parseFloat(lastWeekSleep) < 7) {
      return '⚠️ You\'re getting less than 7 hours. Try to get more rest.';
    }
    return '💡 Consider reducing sleep time slightly for better quality.';
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitle}>
            <Moon size={28} color="#8B5CF6" />
            <Text style={[styles.headerTitleText, { color: currentTheme.text }]}>Sleep Tracker</Text>
          </View>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: '#8B5CF6' }]}
            onPress={() => handleOpenModal()}
          >
            <Plus size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={[styles.content, { backgroundColor: currentTheme.background }]}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Stat Cards - Larger and More Prominent */}
        <View style={styles.statsSection}>
          <View style={[styles.largeStatCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.statCardContent}>
              <View style={styles.statIconContainer}>
                <Clock size={32} color="#8B5CF6" />
              </View>
              <View style={styles.statInfo}>
                <Text style={[styles.statCardValue, { color: currentTheme.text }]}>{lastWeekSleep}h</Text>
                <Text style={[styles.statCardLabel, { color: currentTheme.secondaryText }]}>Average Sleep</Text>
                <Text style={[styles.statCardSubtext, { color: currentTheme.secondaryText }]}>This week</Text>
              </View>
            </View>
          </View>

          <View style={[styles.largeStatCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.statCardContent}>
              <View style={styles.statIconContainer}>
                <Award size={32} color="#F59E0B" />
              </View>
              <View style={styles.statInfo}>
                <Text style={[styles.statCardValue, { color: currentTheme.text }]}>
                  {weeklyAverageQuality > 0 ? getQualityLabel(weeklyAverageQuality) : 'N/A'}
                </Text>
                <Text style={[styles.statCardLabel, { color: currentTheme.secondaryText }]}>Sleep Quality</Text>
                <Text style={[styles.statCardSubtext, { color: currentTheme.secondaryText }]}>Rating</Text>
              </View>
            </View>
          </View>

          <View style={[styles.largeStatCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <View style={styles.statCardContent}>
              <View style={styles.statIconContainer}>
                <Activity size={32} color="#22C55E" />
              </View>
              <View style={styles.statInfo}>
                <Text style={[styles.statCardValue, { color: currentTheme.text }]}>{sleepConsistency}/7</Text>
                <Text style={[styles.statCardLabel, { color: currentTheme.secondaryText }]}>Consistency</Text>
                <Text style={[styles.statCardSubtext, { color: currentTheme.secondaryText }]}>Nights logged</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Sleep Insight Card */}
        <View style={[styles.insightCard, { backgroundColor: currentTheme.card, borderColor: '#8B5CF6' }]}>
          <View style={styles.insightHeader}>
            <TrendingUp size={20} color="#8B5CF6" />
            <Text style={[styles.insightTitle, { color: currentTheme.text }]}>Sleep Insight</Text>
          </View>
          <Text style={[styles.insightText, { color: currentTheme.secondaryText }]}>{getSleepInsight()}</Text>
        </View>

        {/* Trend Indicator */}
        <View style={[styles.trendCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          <View style={styles.trendHeader}>
            <Text style={[styles.trendTitle, { color: currentTheme.text }]}>Weekly Trend</Text>
            {sleepTrend !== 0 && (
              <View style={styles.trendBadge}>
                {sleepTrend > 0 ? (
                  <>
                    <TrendingUp size={16} color="#22C55E" />
                    <Text style={[styles.trendValue, { color: '#22C55E' }]}>
                      +{sleepTrend.toFixed(0)}%
                    </Text>
                  </>
                ) : (
                  <>
                    <TrendingDown size={16} color="#EF4444" />
                    <Text style={[styles.trendValue, { color: '#EF4444' }]}>
                      {sleepTrend.toFixed(0)}%
                    </Text>
                  </>
                )}
              </View>
            )}
          </View>
          <Text style={[styles.trendDescription, { color: currentTheme.secondaryText }]}>
            {sleepTrend > 0
              ? 'Your sleep is improving compared to last week'
              : sleepTrend < 0
                ? 'Your sleep has decreased compared to last week'
                : 'No data from last week to compare'}
          </Text>
        </View>

        {/* Tab Navigation */}
        <View style={[styles.tabsContainer, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
          {(['overview', 'weekly', 'history'] as const).map(tab => (
            <TouchableOpacity
              key={tab}
              style={[
                styles.tab,
                activeTab === tab && { borderBottomColor: '#8B5CF6', borderBottomWidth: 3 },
              ]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: activeTab === tab ? '#8B5CF6' : currentTheme.secondaryText,
                    fontWeight: activeTab === tab ? '700' : '600',
                  },
                ]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'overview' && todaySleep && (
          <View style={[styles.tabContent, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.tabContentTitle, { color: currentTheme.text }]}>Today's Sleep</Text>
            <View style={styles.todaySessionDetails}>
              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Clock size={20} color="#8B5CF6" />
                  <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>Bed Time</Text>
                </View>
                <Text style={[styles.detailValue, { color: currentTheme.text }]}>{todaySleep.bedTime}</Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Moon size={20} color="#F59E0B" />
                  <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>Wake Time</Text>
                </View>
                <Text style={[styles.detailValue, { color: currentTheme.text }]}>{todaySleep.wakeTime}</Text>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailLeft}>
                  <Activity size={20} color="#22C55E" />
                  <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>Duration</Text>
                </View>
                <Text style={[styles.detailValue, { color: currentTheme.text }]}>
                  {(todaySleep.duration / 60).toFixed(1)}h
                </Text>
              </View>

              <View
                style={[
                  styles.detailRow,
                  { backgroundColor: getQualityColor(todaySleep.quality) + '15', borderRadius: 12, paddingVertical: 12 },
                ]}
              >
                <View style={styles.detailLeft}>
                  <Award size={20} color={getQualityColor(todaySleep.quality)} />
                  <Text style={[styles.detailLabel, { color: currentTheme.secondaryText }]}>Quality</Text>
                </View>
                <Text style={[styles.detailValue, { color: getQualityColor(todaySleep.quality), fontWeight: '700' }]}>
                  {getQualityLabel(todaySleep.quality)}
                </Text>
              </View>

              {todaySleep.notes && (
                <View style={[styles.notesSection, { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border }]}>
                  <Text style={[styles.notesLabel, { color: currentTheme.secondaryText }]}>Notes</Text>
                  <Text style={[styles.notesValue, { color: currentTheme.text }]}>{todaySleep.notes}</Text>
                </View>
              )}

              <View style={styles.todayActions}>
                <TouchableOpacity
                  style={[styles.editButton, { backgroundColor: '#8B5CF6' }]}
                  onPress={() => handleOpenModal(todaySleep)}
                >
                  <Edit2 size={18} color="#FFF" style={{ marginRight: 4 }} />
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteButton, { borderColor: '#EF4444' }]}
                  onPress={async () => {
                    if (removeSleepSession) {
                      try {
                        await removeSleepSession(todaySleep.id);
                        showNotification('Sleep record deleted successfully!', 'success');
                      } catch (error) {
                        showNotification('Failed to delete sleep record', 'error');
                      }
                    }
                  }}
                >
                  <X size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'overview' && !todaySleep && (
          <View style={[styles.emptyStateCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Moon size={48} color={currentTheme.secondaryText} />
            <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
              No sleep data for today
            </Text>
            <Text style={[styles.emptyStateSubtext, { color: currentTheme.secondaryText }]}>
              Tap the + button to log your sleep
            </Text>
          </View>
        )}

        {activeTab === 'weekly' && (
          <View style={[styles.tabContent, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.tabContentTitle, { color: currentTheme.text }]}>Last 7 Days</Text>
            <View style={styles.enhancedChart}>
              {last7Days.map((day, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.chartColumnContainer}
                  onPress={() => {
                    if (day.session) {
                      handleOpenModal(day.session);
                    } else {
                      setSelectedDate(day.date);
                      setEditingSession(null);
                      setBedTime('23:00');
                      setWakeTime('07:00');
                      setQuality('4');
                      setNotes('');
                      setShowModal(true);
                    }
                  }}
                >
                  <View style={styles.chartColumn}>
                    <View
                      style={[
                        styles.chartBar,
                        {
                          height: `${Math.min(Number(day.hours) * 12.5, 100)}%`,
                          backgroundColor: getQualityColor(day.quality),
                          opacity: day.session ? 1 : 0.4,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.chartDayLabel, { color: currentTheme.secondaryText }]}>
                    {day.day}
                  </Text>
                  <Text style={[styles.chartHoursLabel, { color: currentTheme.text }]}>
                    {Number(day.hours).toFixed(1)}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {activeTab === 'history' && (
          <View style={[styles.tabContent, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.tabContentTitle, { color: currentTheme.text }]}>Last 30 Days</Text>
            {last30Days.length > 0 ? (
              <FlatList
                scrollEnabled={false}
                data={last30Days}
                keyExtractor={item => item.id}
                renderItem={({ item, index }) => (
                  <View
                    style={[
                      styles.historyItem,
                      {
                        backgroundColor: currentTheme.secondaryBackground,
                        borderColor: currentTheme.border,
                      },
                      index !== last30Days.length - 1 && { marginBottom: 12 },
                    ]}
                  >
                    <TouchableOpacity
                      style={styles.historyContent}
                      onPress={() => handleOpenModal(item)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.historyLeft}>
                        <Text style={[styles.historyDate, { color: currentTheme.text }]}>
                          {new Date(item.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            weekday: 'short',
                          })}
                        </Text>
                        <View style={styles.historyDetails}>
                          <Text style={[styles.historyTimeRange, { color: currentTheme.secondaryText }]}>
                            {item.bedTime} - {item.wakeTime}
                          </Text>
                          <Text style={[styles.historyDuration, { color: currentTheme.secondaryText }]}>
                            {(item.duration / 60).toFixed(1)}h
                          </Text>
                        </View>
                      </View>
                      <View
                        style={[
                          styles.historyQualityBadge,
                          { backgroundColor: getQualityColor(item.quality) },
                        ]}
                      >
                        <Text style={styles.historyQualityText}>{item.quality}</Text>
                      </View>
                    </TouchableOpacity>
                    {item.notes && (
                      <Text style={[styles.historyNotes, { color: currentTheme.secondaryText }]}>
                        📝 {item.notes}
                      </Text>
                    )}
                  </View>
                )}
              />
            ) : (
              <View style={styles.emptyStateCard}>
                <Moon size={48} color={currentTheme.secondaryText} />
                <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
                  No sleep data yet
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Extra Spacing at Bottom */}
        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Full-Screen Modal for Adding/Editing Sleep */}
      <Modal visible={showModal} animationType="slide" transparent={false}>
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: currentTheme.background }]}>
          {/* Modal Header */}
          <View style={[styles.modalHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity
              onPress={() => setShowModal(false)}
              style={styles.modalCloseButton}
            >
              <X size={28} color={currentTheme.text} />
            </TouchableOpacity>
            <Text style={[styles.modalHeaderTitle, { color: currentTheme.text }]}>
              {editingSession ? 'Edit Sleep' : 'Log Sleep'}
            </Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Modal Content */}
          <ScrollView
            style={[styles.modalContent, { backgroundColor: currentTheme.background }]}
            contentContainerStyle={styles.modalContentContainer}
            showsVerticalScrollIndicator={false}
          >
            {/* Date Indicator */}
            <View style={[styles.dateSection, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <Text style={[styles.dateLabel, { color: currentTheme.secondaryText }]}>Date</Text>
              <Text style={[styles.dateValue, { color: currentTheme.text }]}>
                {new Date(selectedDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>

            {/* Time Format Toggle (24h / 12h) */}
            <View style={styles.inputSection}>
              <View style={styles.timeFormatToggle}>
                <TouchableOpacity
                  style={[
                    styles.formatButton,
                    {
                      backgroundColor: use24HourFormat ? '#8B5CF6' : currentTheme.secondaryBackground,
                      borderColor: use24HourFormat ? '#8B5CF6' : currentTheme.border,
                    },
                  ]}
                  onPress={() => {
                    setUse24HourFormat(true);
                    setBedTime('23:00');
                    setWakeTime('07:00');
                  }}
                >
                  <Text style={[styles.formatButtonText, { color: use24HourFormat ? '#FFF' : currentTheme.text }]}>
                    24 Hour
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.formatButton,
                    {
                      backgroundColor: !use24HourFormat ? '#8B5CF6' : currentTheme.secondaryBackground,
                      borderColor: !use24HourFormat ? '#8B5CF6' : currentTheme.border,
                    },
                  ]}
                  onPress={() => {
                    setUse24HourFormat(false);
                    setBedTime('11:00');
                    setWakeTime('7:00');
                  }}
                >
                  <Text style={[styles.formatButtonText, { color: !use24HourFormat ? '#FFF' : currentTheme.text }]}>
                    12 Hour
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bed Time Input */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeader}>
                <Clock size={20} color="#8B5CF6" style={{ marginRight: 8 }} />
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Bed Time</Text>
              </View>
              <View style={styles.timeInputGroup}>
                <TextInput
                  style={[styles.timeInput, { flex: 1, color: currentTheme.text, borderColor: bedTime && !isValidTimeFormat(bedTime, use24HourFormat) ? '#EF4444' : currentTheme.border, backgroundColor: currentTheme.secondaryBackground }]}
                  placeholder={use24HourFormat ? "HH:MM" : "H:MM"}
                  value={bedTime}
                  onChangeText={(text) => setBedTime(formatTimeInput(text, !use24HourFormat))}
                  keyboardType="decimal-pad"
                  maxLength={use24HourFormat ? 5 : 5}
                  placeholderTextColor={currentTheme.secondaryText}
                />
                {!use24HourFormat && (
                  <View style={styles.ampmGroup}>
                    <TouchableOpacity
                      style={[
                        styles.ampmButton,
                        {
                          backgroundColor: bedTimeAMPM === 'AM' ? '#8B5CF6' : currentTheme.secondaryBackground,
                          borderColor: bedTimeAMPM === 'AM' ? '#8B5CF6' : currentTheme.border,
                        },
                      ]}
                      onPress={() => setBedTimeAMPM('AM')}
                    >
                      <Text style={[styles.ampmButtonText, { color: bedTimeAMPM === 'AM' ? '#FFF' : currentTheme.text }]}>
                        AM
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.ampmButton,
                        {
                          backgroundColor: bedTimeAMPM === 'PM' ? '#8B5CF6' : currentTheme.secondaryBackground,
                          borderColor: bedTimeAMPM === 'PM' ? '#8B5CF6' : currentTheme.border,
                        },
                      ]}
                      onPress={() => setBedTimeAMPM('PM')}
                    >
                      <Text style={[styles.ampmButtonText, { color: bedTimeAMPM === 'PM' ? '#FFF' : currentTheme.text }]}>
                        PM
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
              {bedTime && bedTime.length >= 4 && !isValidTimeFormat(bedTime, use24HourFormat) && (
                <Text style={{ color: '#EF4444', fontSize: 11, marginTop: 4 }}>
                  {use24HourFormat ? 'Valid format: HH:MM (00:00-23:59)' : 'Valid format: H:MM (1:00-12:59)'}
                </Text>
              )}
            </View>

            {/* Wake Time Input */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeader}>
                <Moon size={20} color="#F59E0B" style={{ marginRight: 8 }} />
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Wake Time</Text>
              </View>
              <View style={styles.timeInputGroup}>
                <TextInput
                  style={[styles.timeInput, { flex: 1, color: currentTheme.text, borderColor: wakeTime && !isValidTimeFormat(wakeTime, use24HourFormat) ? '#EF4444' : currentTheme.border, backgroundColor: currentTheme.secondaryBackground }]}
                  placeholder={use24HourFormat ? "HH:MM" : "H:MM"}
                  value={wakeTime}
                  onChangeText={(text) => setWakeTime(formatTimeInput(text, !use24HourFormat))}
                  keyboardType="decimal-pad"
                  maxLength={use24HourFormat ? 5 : 5}
                  placeholderTextColor={currentTheme.secondaryText}
                />
                {!use24HourFormat && (
                  <View style={styles.ampmGroup}>
                    <TouchableOpacity
                      style={[
                        styles.ampmButton,
                        {
                          backgroundColor: wakeTimeAMPM === 'AM' ? '#8B5CF6' : currentTheme.secondaryBackground,
                          borderColor: wakeTimeAMPM === 'AM' ? '#8B5CF6' : currentTheme.border,
                        },
                      ]}
                      onPress={() => setWakeTimeAMPM('AM')}
                    >
                      <Text style={[styles.ampmButtonText, { color: wakeTimeAMPM === 'AM' ? '#FFF' : currentTheme.text }]}>
                        AM
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.ampmButton,
                        {
                          backgroundColor: wakeTimeAMPM === 'PM' ? '#8B5CF6' : currentTheme.secondaryBackground,
                          borderColor: wakeTimeAMPM === 'PM' ? '#8B5CF6' : currentTheme.border,
                        },
                      ]}
                      onPress={() => setWakeTimeAMPM('PM')}
                    >
                      <Text style={[styles.ampmButtonText, { color: wakeTimeAMPM === 'PM' ? '#FFF' : currentTheme.text }]}>
                        PM
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
              {wakeTime && wakeTime.length >= 4 && !isValidTimeFormat(wakeTime, use24HourFormat) && (
                <Text style={{ color: '#EF4444', fontSize: 11, marginTop: 4 }}>
                  {use24HourFormat ? 'Valid format: HH:MM (00:00-23:59)' : 'Valid format: H:MM (1:00-12:59)'}
                </Text>
              )}
            </View>

            {/* Duration Display */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeader}>
                <Activity size={20} color="#22C55E" style={{ marginRight: 8 }} />
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Duration</Text>
              </View>
              <View style={[styles.durationBox, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                <Text style={[styles.durationText, { color: currentTheme.text }]}>
                  {(() => {
                    let bed = bedTime;
                    let wake = wakeTime;
                    if (!use24HourFormat) {
                      bed = convertTo24Hour(bedTime, bedTimeAMPM);
                      wake = convertTo24Hour(wakeTime, wakeTimeAMPM);
                    }
                    return (calculateDuration(bed, wake) / 60).toFixed(1);
                  })()} hours
                </Text>
              </View>
            </View>

            {/* Quality Selection */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeader}>
                <Award size={20} color="#8B5CF6" style={{ marginRight: 8 }} />
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Sleep Quality</Text>
              </View>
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
              <Text style={[styles.qualityDescription, { color: currentTheme.secondaryText }]}>
                {getQualityLabel(parseInt(quality))}
              </Text>
            </View>

            {/* Notes Input */}
            <View style={styles.inputSection}>
              <View style={styles.inputHeader}>
                <FileText size={20} color="#06B6D4" style={{ marginRight: 8 }} />
                <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Notes (Optional)</Text>
                <Text style={[styles.characterCounter, { color: currentTheme.secondaryText }]}>
                  {notes.length}/50
                </Text>
              </View>
              <TextInput
                style={[styles.notesInput, { color: currentTheme.text, borderColor: currentTheme.border, backgroundColor: currentTheme.secondaryBackground }]}
                placeholder="How did you sleep?"
                value={notes}
                onChangeText={(text) => {
                  if (text.length <= 50) {
                    setNotes(text);
                  }
                }}
                multiline
                numberOfLines={4}
                maxLength={50}
                placeholderTextColor={currentTheme.secondaryText}
              />
            </View>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: currentTheme.border }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={[styles.cancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: '#8B5CF6' }]}
                onPress={handleSave}
              >
                <Text style={styles.saveButtonText}>Save Sleep</Text>
              </TouchableOpacity>
            </View>

            {/* Extra Spacing */}
            <View style={{ height: 24 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <ThemedNotification
        visible={notification.visible}
        message={notification.message}
        type={notification.type}
        duration={3000}
        onHide={hideNotification}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitleText: {
    fontSize: 24,
    fontWeight: '700',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  statsSection: {
    marginBottom: 24,
    gap: 12,
  },
  largeStatCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statInfo: {
    flex: 1,
  },
  statCardValue: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  statCardLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  statCardSubtext: {
    fontSize: 11,
  },
  insightCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    marginBottom: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  insightText: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  trendCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  trendValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  trendDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  tabContent: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    minHeight: 200,
  },
  tabContentTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  todaySessionDetails: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  notesSection: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  notesValue: {
    fontSize: 13,
    lineHeight: 18,
  },
  todayActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 12,
  },
  editButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  deleteButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  emptyStateCard: {
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
    borderWidth: 1,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 13,
    marginTop: 8,
  },
  enhancedChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 160,
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.03)',
    borderRadius: 12,
    padding: 12,
  },
  chartColumnContainer: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  chartColumn: {
    width: '100%',
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartBar: {
    width: '70%',
    borderRadius: 6,
    minHeight: 4,
  },
  chartDayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  chartHoursLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  historyItem: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
  historyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyLeft: {
    flex: 1,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  historyDetails: {
    gap: 2,
  },
  historyTimeRange: {
    fontSize: 12,
    fontWeight: '500',
  },
  historyDuration: {
    fontSize: 12,
    fontWeight: '500',
  },
  historyQualityBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyQualityText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  historyNotes: {
    fontSize: 12,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  modalCloseButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalContent: {
    flex: 1,
  },
  modalContentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  dateSection: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  dateLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  dateValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  inputSection: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  characterCounter: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 'auto',
  },
  timeInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  durationBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
  },
  durationText: {
    fontSize: 18,
    fontWeight: '700',
  },
  qualityContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  qualityButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    borderWidth: 2,
    alignItems: 'center',
  },
  qualityButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  qualityDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  timeFormatToggle: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  formatButton: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  formatButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  timeInputGroup: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  ampmGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  ampmButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 50,
  },
  ampmButtonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 14,
    textAlignVertical: 'top',
    minHeight: 120,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 2,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  saveButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
