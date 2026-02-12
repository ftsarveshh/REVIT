import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Switch, ActivityIndicator } from 'react-native';
import { User, Mail, Calendar, Edit2, Weight, Moon, Sun, ChevronRight, TrendingUp, Flame, Zap, Heart, Droplet, Utensils, Check, Settings, Smartphone, Watch, LogOut, Trash2, Zap as NotificationIcon, DollarSign, Download, FileText } from 'lucide-react-native';
import { useApp, THEME_CONFIG, ThemeType } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import ProgressCard from '@/components/ProgressCard';
import { formatReminderTimes } from '@/utilities/notificationService';

export default function ProfileScreen() {
  const { 
    userProfile, 
    updateUserProfile,
    calculateBMR,
    calculateMacronutrients,
    getHealthMetrics,
    getWeightGoalTimeline,
    getHealthRecommendationsFunc,
    getWaterIntakeRecommendation,
    getProteinIntakeRecommendation,
    getPhysicalAgeInfo,
    theme,
    isLoading,
    setAppTheme, 
    addWeightProgress, 
    weightProgress, 
    getWeightProgressHistory,
    exportMoneyData,
    exportAllData,
    getMoneyTablePreview,
    gridShape,
    setHabitGridShape,
  } = useApp();
  
  const { showAlert, showSuccess, showError, showInfo, showConfirm } = useAlert();
  
  const currentTheme = THEME_CONFIG[theme];
  
  // Fallback profile if data not loaded
  const profileData = userProfile || {
    name: 'User',
    email: 'email@example.com',
    weight: 75,
    height: 175,
    age: 30,
    gender: 'male' as const,
    fitnessGoal: 'maintain' as const,
    activityLevel: 'moderate' as const,
    targetWeight: 72,
    joinDate: new Date().toISOString(),
    profileImage: undefined,
  };
  
  // Get physical age info
  let physicalAgeInfo: any = null;
  try {
    physicalAgeInfo = getPhysicalAgeInfo?.() || {
      physicalAge: profileData.age,
      status: 'Average - On Track',
      color: '#F59E0B',
      explanation: 'Your physical age is aligned with your chronological age.',
    };
  } catch {
    console.warn('Physical age calculation error');
    physicalAgeInfo = {
      physicalAge: profileData.age,
      status: 'Average - On Track',
      color: '#F59E0B',
      explanation: 'Your physical age is aligned with your chronological age.',
    };
  }
  
  // State Management
  const [showEditModal, setShowEditModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showWeightModal, setShowWeightModal] = useState(false);
  const [showRecommendationsModal, setShowRecommendationsModal] = useState(false);
  const [showGoalTimeline, setShowGoalTimeline] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);
  const [showActivityDropdown, setShowActivityDropdown] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showMainSettings, setShowMainSettings] = useState(false);
  const [showAppIntegrations, setShowAppIntegrations] = useState(false);
  const [showDeviceIntegration, setShowDeviceIntegration] = useState(false);
  const [showUnitsSettings, setShowUnitsSettings] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [showCurrencySettings, setShowCurrencySettings] = useState(false);
  const [showMoneyExport, setShowMoneyExport] = useState(false);
  const [showGridShapeSettings, setShowGridShapeSettings] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [newWeight, setNewWeight] = useState('');
  const [weightNotes, setWeightNotes] = useState('');

  // Settings State
  const [appIntegrations, setAppIntegrations] = useState({
    strava: false,
    googleFit: false,
    fitbit: false,
    appleHealth: false,
  });

  const [deviceIntegrations, setDeviceIntegrations] = useState({
    fitbit: false,
    applWatch: false,
    garmin: false,
    samsungGear: false,
  });

  const [unitsSettings, setUnitsSettings] = useState({
    temperature: 'C' as 'C' | 'F',
    distance: 'km' as 'km' | 'miles',
    weight: 'kg' as 'kg' | 'lbs',
  });

  const [currencySettings, setCurrencySettings] = useState({
    symbol: (profileData?.currencySymbol || '₹') as '₹' | '$' | '€' | '¥' | '£',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    dailyReminder: true,
    workoutAlerts: true,
    hydrationReminder: true,
    nutritionAlerts: true,
    goalMilestones: true,
    deviceSync: true,
    moneyUpdateReminder: true,
    habitTrackingReminder: true,
  });
  
  const [editForm, setEditForm] = useState({
    name: profileData.name || '',
    email: profileData.email || '',
    weight: (profileData.weight ?? 75).toString(),
    height: (profileData.height ?? 175).toString(),
    age: (profileData.age ?? 30).toString(),
    gender: profileData.gender || 'male',
    fitnessGoal: profileData.fitnessGoal || 'maintain',
    activityLevel: profileData.activityLevel || 'moderate',
    targetWeight: (profileData.targetWeight ?? 72).toString(),
  });

  // Get comprehensive health metrics with fallbacks
  let healthMetrics: any = null;
  let macros: any = null;
  let goalTimeline: any = null;
  let recommendations: any[] = [];
  let waterIntake: number = 2;
  let proteinIntake: number = 120;

  try {
    healthMetrics = getHealthMetrics() || {
      bmi: { value: 24.5, category: 'Normal', color: '#10B981' },
      bmr: 1600,
      tdee: 2480,
      dailyCalories: 1980,
      weightToLose: 3,
      weeksToGoal: 6,
      calorieDeficit: 500,
    };
    macros = calculateMacronutrients(healthMetrics.dailyCalories) || {
      protein: { grams: 198, calories: 792, percentage: 40 },
      carbs: { grams: 173, calories: 692, percentage: 35 },
      fat: { grams: 55, calories: 495, percentage: 25 },
    };
    goalTimeline = getWeightGoalTimeline() || {
      weeksToGoal: 6,
      weightPerWeek: 0.5,
      message: 'Set your fitness goals',
    };
    recommendations = getHealthRecommendationsFunc() || ['Focus on balanced nutrition', 'Exercise regularly'];
    waterIntake = getWaterIntakeRecommendation() || 2;
    proteinIntake = getProteinIntakeRecommendation() || 120;
  } catch (error) {
    console.error('Error calculating metrics:', error);
  }

  // Helper function to safely display numbers - prevents NaN display
  const safeNumber = (value: any, fallback: number = 0, decimals: number = 1): string => {
    try {
      if (value === null || value === undefined) return fallback.toFixed(decimals);
      const num = typeof value === 'number' ? value : parseFloat(String(value));
      if (isNaN(num) || !isFinite(num)) return fallback.toFixed(decimals);
      return num.toFixed(decimals);
    } catch (error) {
      console.warn('safeNumber error:', error, 'using fallback:', fallback);
      return fallback.toFixed(decimals);
    }
  };

  const safeInteger = (value: any, fallback: number = 0): string => {
    try {
      if (value === null || value === undefined) return fallback.toString();
      const num = typeof value === 'number' ? value : parseInt(String(value));
      if (isNaN(num) || !isFinite(num)) return fallback.toString();
      return Math.round(num).toString();
    } catch (error) {
      console.warn('safeInteger error:', error, 'using fallback:', fallback);
      return fallback.toString();
    }
  };

  // Helper to format calorie/metric values with proper fallback
  const formatMetric = (value: any, fallback: string = '--'): string => {
    if (value === null || value === undefined || value === 'NaN') return fallback;
    const str = String(value);
    if (str === 'NaN' || !isFinite(Number(str))) return fallback;
    return str;
  };

  // Add loading check
  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: currentTheme.text, fontSize: 16 }}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  const handleSaveProfile = () => {
    const validation = validateFormInputs();
    if (!validation.isValid) {
      showError('Validation Error', validation.message);
      return;
    }

    const updatedProfile = {
      ...profileData,
      name: editForm.name,
      email: editForm.email,
      weight: parseFloat(editForm.weight),
      height: parseFloat(editForm.height),
      age: parseInt(editForm.age),
      gender: editForm.gender as 'male' | 'female' | 'other',
      fitnessGoal: editForm.fitnessGoal as 'lose' | 'maintain' | 'gain',
      activityLevel: editForm.activityLevel as 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive',
      targetWeight: parseFloat(editForm.targetWeight),
    };

    updateUserProfile(updatedProfile);
    setShowEditModal(false);
    showSuccess('Success', 'Profile updated successfully!');
  };

  const validateFormInputs = () => {
    if (!editForm.name.trim()) return { isValid: false, message: 'Name is required' };
    if (!editForm.email.trim()) return { isValid: false, message: 'Email is required' };
    if (isNaN(parseFloat(editForm.weight)) || parseFloat(editForm.weight) <= 0) {
      return { isValid: false, message: 'Valid weight is required' };
    }
    if (isNaN(parseFloat(editForm.height)) || parseFloat(editForm.height) <= 0) {
      return { isValid: false, message: 'Valid height is required' };
    }
    if (isNaN(parseInt(editForm.age)) || parseInt(editForm.age) < 13 || parseInt(editForm.age) > 120) {
      return { isValid: false, message: 'Age must be between 13 and 120' };
    }
    if (isNaN(parseFloat(editForm.targetWeight)) || parseFloat(editForm.targetWeight) <= 0) {
      return { isValid: false, message: 'Valid target weight is required' };
    }
    return { isValid: true, message: '' };
  };

  const openEditModal = () => {
    setEditForm({
      name: profileData.name || '',
      email: profileData.email || '',
      weight: (profileData.weight ?? 75).toString(),
      height: (profileData.height ?? 175).toString(),
      age: (profileData.age ?? 30).toString(),
      gender: profileData.gender || 'male',
      fitnessGoal: profileData.fitnessGoal || 'maintain',
      activityLevel: profileData.activityLevel || 'moderate',
      targetWeight: (profileData.targetWeight ?? 72).toString(),
    });
    setShowEditModal(true);
  };

  const handleAddWeightProgress = async () => {
    const weight = parseFloat(newWeight);
    if (isNaN(weight) || weight <= 0) {
      showError('Invalid Weight', 'Please enter a valid weight value');
      return;
    }

    try {
      await addWeightProgress(weight, weightNotes);
      showSuccess('Success', 'Weight progress recorded successfully!');
      setNewWeight('');
      setWeightNotes('');
      setShowWeightModal(false);
    } catch {
      showError('Error', 'Failed to record weight progress');
    }
  };

  const getProgressData = () => {
    if (weightProgress.length < 2) {
      return [];
    }

    const history = getWeightProgressHistory(30);
    if (history.length < 2) {
      return [];
    }

    const previousEntry = history[history.length - 2];
    const currentEntry = history[history.length - 1];

    if (!previousEntry || !currentEntry) return [];

    return [
      {
        metric: 'weight' as const,
        currentValue: currentEntry.weight,
        previousValue: previousEntry.weight,
        unit: 'kg',
        goal: profileData?.fitnessGoal || 'maintain',
      },
      {
        metric: 'bmi' as const,
        currentValue: currentEntry.bmi,
        previousValue: previousEntry.bmi,
        unit: '',
        goal: profileData?.fitnessGoal || 'maintain',
      },
    ];
  };

  const handleExportMoneyData = async (format: 'csv' | 'json') => {
    setExportLoading(true);
    try {
      const result = await exportAllData(format);
      if (result.success) {
        showSuccess(
          '✓ Download Complete',
          `Your file "${result.fileName}" has been downloaded successfully to your device.`
        );
        setShowMoneyExport(false);
      } else {
        showError('Download Failed', result.error || 'Failed to export data. Please try again.');
      }
    } catch (error) {
      showError('Error', 'An error occurred while exporting data.');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: currentTheme.background }]} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Profile</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={[styles.editButton, { backgroundColor: currentTheme.card }]} onPress={openEditModal}>
            <Edit2 size={20} color={currentTheme.accent} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.settingsButton, { backgroundColor: currentTheme.card }]} onPress={() => setShowSettingsMenu(true)}>
            <Settings size={20} color={currentTheme.accent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Profile Card */}
      <View style={[styles.profileCard, { backgroundColor: currentTheme.card }]}>
        <View style={[styles.avatarCircle, { backgroundColor: currentTheme.accent }]}>
          <User size={48} color="#FFFFFF" />
        </View>
        <Text style={[styles.userName, { color: currentTheme.text }]}>{profileData?.name || 'User'}</Text>
        <Text style={[styles.userEmail, { color: currentTheme.secondaryText }]}>{profileData?.email || 'email@example.com'}</Text>
        <Text style={[styles.userDetails, { color: currentTheme.secondaryText }]}>
          {profileData?.age || 30} years • {(profileData?.gender || 'male').charAt(0).toUpperCase() + (profileData?.gender || 'male').slice(1)}
        </Text>
      </View>

      {/* Primary Health Metrics */}
      <View style={styles.healthSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Health Metrics</Text>
        
        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, { backgroundColor: currentTheme.card }]}>
            <Weight size={24} color={currentTheme.accent} />
            <Text style={[styles.metricValue, { color: currentTheme.text }]}>{profileData?.weight || 75}</Text>
            <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>Weight (kg)</Text>
          </View>
          
          <View style={[styles.metricCard, { backgroundColor: currentTheme.card }]}>
            <TrendingUp size={24} color="#8B5CF6" />
            <Text style={[styles.metricValue, { color: currentTheme.text }]}>{profileData?.height || 175}</Text>
            <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>Height (cm)</Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: currentTheme.card }]}>
            <Heart size={24} color="#EC4899" />
            <Text style={[styles.metricValue, { color: currentTheme.text }]}>{profileData?.targetWeight || 72}</Text>
            <Text style={[styles.metricLabel, { color: currentTheme.secondaryText }]}>Target (kg)</Text>
          </View>
        </View>

        {/* BMI Card */}
        <View style={[styles.bmiCard, { backgroundColor: currentTheme.card }]}>
          <View style={styles.bmiHeader}>
            <Text style={[styles.bmiLabel, { color: currentTheme.secondaryText }]}>Body Mass Index (BMI)</Text>
            <View style={[styles.bmiBadge, { backgroundColor: (healthMetrics?.bmi?.color || '#10B981') + '20' }]}>
              <Text style={[styles.bmiBadgeText, { color: healthMetrics?.bmi?.color || '#10B981' }]}>
                {healthMetrics?.bmi?.category || 'Normal'}
              </Text>
            </View>
          </View>
          <Text style={[styles.bmiValue, { color: currentTheme.text }]}>{safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)}</Text>
          <View style={[styles.bmiBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <View style={[styles.bmiBarFill, { width: `${Math.min((parseFloat(safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)) / 40) * 100, 100)}%`, backgroundColor: healthMetrics?.bmi?.color || '#10B981' }]} />
          </View>
          <Text style={[styles.bmiInterpretation, { color: currentTheme.secondaryText }]}>
            {parseFloat(safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)) < 18.5 ? 'Underweight - Consult nutritionist for weight gain plan' : 
             parseFloat(safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)) < 25 ? 'Healthy weight range - Maintain current fitness level' :
             parseFloat(safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)) < 30 ? 'Overweight - Focus on balanced diet and exercise' :
             'Obese - Seek professional guidance for weight management'}
          </Text>
        </View>

        {/* Key Metrics */}
        <View style={styles.keyMetricsGrid}>
          <View style={[styles.keyMetricCard, { backgroundColor: currentTheme.card }]}>
            <Text style={[styles.keyMetricLabel, { color: currentTheme.secondaryText }]}>BMR</Text>
            <Text style={[styles.keyMetricValue, { color: currentTheme.text }]}>{safeInteger(Math.round(healthMetrics.bmr), 1600)}</Text>
            <Text style={[styles.keyMetricUnit, { color: currentTheme.secondaryText }]}>kcal/day</Text>
          </View>
          <View style={[styles.keyMetricCard, { backgroundColor: currentTheme.card }]}>
            <Text style={[styles.keyMetricLabel, { color: currentTheme.secondaryText }]}>TDEE</Text>
            <Text style={[styles.keyMetricValue, { color: currentTheme.text }]}>{safeInteger(healthMetrics.tdee, 2480)}</Text>
            <Text style={[styles.keyMetricUnit, { color: currentTheme.secondaryText }]}>kcal/day</Text>
          </View>
          <View style={[styles.keyMetricCard, { backgroundColor: currentTheme.card }]}>
            <Text style={[styles.keyMetricLabel, { color: currentTheme.secondaryText }]}>Activity</Text>
            <Text style={[styles.keyMetricValue, { color: currentTheme.text }]}>{(profileData?.activityLevel || 'moderate').charAt(0).toUpperCase() + (profileData?.activityLevel || 'moderate').slice(1)}</Text>
            <Text style={[styles.keyMetricUnit, { color: currentTheme.secondaryText }]}>Level</Text>
          </View>
        </View>
      </View>

      {/* Physical Age Section */}
      <View style={styles.physicalAgeSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Physical Age</Text>
        <View style={[styles.physicalAgeCard, { backgroundColor: currentTheme.card, borderLeftColor: physicalAgeInfo?.color || '#10B981', borderLeftWidth: 4 }]}>
          <View style={styles.physicalAgeHeader}>
            <View>
              <Text style={[styles.physicalAgeLabel, { color: currentTheme.secondaryText }]}>Your Physical Age</Text>
              <View style={styles.physicalAgeValueContainer}>
                <Text style={[styles.physicalAgeValue, { color: physicalAgeInfo?.color || '#10B981' }]}>
                  {safeNumber(physicalAgeInfo?.physicalAge || profileData.age, profileData.age, 1)}
                </Text>
                <Text style={[styles.physicalAgeYears, { color: currentTheme.secondaryText }]}>years</Text>
              </View>
            </View>
            <View style={[styles.physicalAgeDifference, { backgroundColor: (physicalAgeInfo?.color || '#10B981') + '20' }]}>
              <Text style={[styles.physicalAgeDifferenceText, { color: physicalAgeInfo?.color || '#10B981' }]}>
                {physicalAgeInfo?.physicalAge > profileData.age ? '+' : ''}{safeNumber(physicalAgeInfo?.physicalAge - profileData.age, 0, 1)}
              </Text>
            </View>
          </View>

          <View style={[styles.physicalAgeStatusBadge, { backgroundColor: (physicalAgeInfo?.color || '#10B981') + '20' }]}>
            <View style={[styles.physicalAgeStatusDot, { backgroundColor: physicalAgeInfo?.color || '#10B981' }]} />
            <Text style={[styles.physicalAgeStatusText, { color: physicalAgeInfo?.color || '#10B981' }]}>
              {physicalAgeInfo?.status || 'Average - On Track'}
            </Text>
          </View>

          <View style={[styles.physicalAgeExplanation, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Text style={[styles.physicalAgeExplanationText, { color: currentTheme.secondaryText }]}>
              {physicalAgeInfo?.explanation || 'Your physical age is aligned with your chronological age.'}
            </Text>
          </View>

          <View style={styles.physicalAgeComparison}>
            <View style={styles.comparisonItem}>
              <Text style={[styles.comparisonLabel, { color: currentTheme.secondaryText }]}>Chronological</Text>
              <Text style={[styles.comparisonValue, { color: currentTheme.text }]}>{profileData?.age || 30}</Text>
            </View>
            <View style={[styles.comparisonDivider, { backgroundColor: currentTheme.border }]} />
            <View style={styles.comparisonItem}>
              <Text style={[styles.comparisonLabel, { color: currentTheme.secondaryText }]}>Physical</Text>
              <Text style={[styles.comparisonValue, { color: physicalAgeInfo?.color || '#10B981' }]}>
                {safeNumber(physicalAgeInfo?.physicalAge || profileData.age, profileData.age, 1)}
              </Text>
            </View>
          </View>

          <View style={[styles.physicalAgeFactorsCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Text style={[styles.physicalAgeFactorsTitle, { color: currentTheme.text }]}>Key Factors</Text>
            <View style={styles.factorsList}>
              <View style={styles.factorItem}>
                <Text style={[styles.factorLabel, { color: currentTheme.secondaryText }]}>BMI: {safeNumber(healthMetrics?.bmi?.value || 24.5, 24.5, 1)}</Text>
                <Text style={[styles.factorStatus, { color: currentTheme.text }]}>
                  {healthMetrics?.bmi?.category || 'Normal'} ({healthMetrics?.bmi?.color ? '✓' : ''})
                </Text>
              </View>
              <View style={styles.factorItem}>
                <Text style={[styles.factorLabel, { color: currentTheme.secondaryText }]}>Activity: {(profileData?.activityLevel || 'moderate').charAt(0).toUpperCase() + (profileData?.activityLevel || 'moderate').slice(1)}</Text>
                <Text style={[styles.factorStatus, { color: currentTheme.text }]}>Level tracked</Text>
              </View>
              <View style={styles.factorItem}>
                <Text style={[styles.factorLabel, { color: currentTheme.secondaryText }]}>Goal: {profileData?.fitnessGoal === 'lose' ? 'Weight Loss' : profileData?.fitnessGoal === 'gain' ? 'Weight Gain' : 'Maintenance'}</Text>
                <Text style={[styles.factorStatus, { color: currentTheme.text }]}>Progress: {goalTimeline?.weeksToGoal || 0} weeks</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Calorie & Nutrition Card */}
      <View style={[styles.nutritionCard, { backgroundColor: currentTheme.card }]}>
        <View style={styles.nutritionHeader}>
          <Text style={[styles.nutritionLabel, { color: currentTheme.secondaryText }]}>Daily Nutrition Target</Text>
          <View style={[styles.goalBadge, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Text style={[styles.goalBadgeText, { color: currentTheme.accent }]}>
              {(profileData?.fitnessGoal || 'maintain') === 'lose' ? '↓ Loss' : (profileData?.fitnessGoal || 'maintain') === 'gain' ? '↑ Gain' : '→ Maintain'}
            </Text>
          </View>
        </View>

        {/* Main Calorie Display */}
        <View style={styles.calorieMainDisplay}>
          <View style={styles.calorieCircle}>
            <Flame size={32} color={currentTheme.accent} />
            <Text style={[styles.calorieMainValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(healthMetrics?.dailyCalories || 1980, 1980), '1980')}</Text>
            <Text style={[styles.calorieMainUnit, { color: currentTheme.secondaryText }]}>kcal/day</Text>
          </View>
        </View>

        {/* Macro Breakdown */}
        <View style={styles.macroGrid}>
          <View style={[styles.macroCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Utensils size={18} color="#FF6B6B" />
            <Text style={[styles.macroValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(macros?.protein?.grams || 0, 0), '0')}g</Text>
            <Text style={[styles.macroLabel, { color: currentTheme.secondaryText }]}>Protein</Text>
            <Text style={[styles.macroCalories, { color: currentTheme.secondaryText }]}>{formatMetric(safeInteger(macros?.protein?.calories || 0, 0), '0')} cal</Text>
          </View>
          <View style={[styles.macroCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Zap size={18} color="#FFB238" />
            <Text style={[styles.macroValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(macros?.carbs?.grams || 0, 0), '0')}g</Text>
            <Text style={[styles.macroLabel, { color: currentTheme.secondaryText }]}>Carbs</Text>
            <Text style={[styles.macroCalories, { color: currentTheme.secondaryText }]}>{formatMetric(safeInteger(macros?.carbs?.calories || 0, 0), '0')} cal</Text>
          </View>
          <View style={[styles.macroCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
            <Heart size={18} color="#FF9999" />
            <Text style={[styles.macroValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(macros?.fat?.grams || 0, 0), '0')}g</Text>
            <Text style={[styles.macroLabel, { color: currentTheme.secondaryText }]}>Fat</Text>
            <Text style={[styles.macroCalories, { color: currentTheme.secondaryText }]}>{formatMetric(safeInteger(macros?.fat?.calories || 0, 0), '0')} cal</Text>
          </View>
        </View>
      </View>

      {/* Advanced Metrics Section */}
      <View style={styles.advancedMetricsSection}>
        <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Advanced Metrics</Text>
        
        <View style={styles.metricsRow}>
          <View style={[styles.advancedMetricCard, { backgroundColor: currentTheme.card }]}>
            <Droplet size={24} color="#3B82F6" />
            <Text style={[styles.advMetricValue, { color: currentTheme.text }]}>{waterIntake}</Text>
            <Text style={[styles.advMetricLabel, { color: currentTheme.secondaryText }]}>Liters/Day</Text>
            <Text style={[styles.advMetricSubLabel, { color: currentTheme.secondaryText }]}>Water</Text>
          </View>

          <View style={[styles.advancedMetricCard, { backgroundColor: currentTheme.card }]}>
            <Utensils size={24} color="#EC4899" />
            <Text style={[styles.advMetricValue, { color: currentTheme.text }]}>{proteinIntake}</Text>
            <Text style={[styles.advMetricLabel, { color: currentTheme.secondaryText }]}>g/Day</Text>
            <Text style={[styles.advMetricSubLabel, { color: currentTheme.secondaryText }]}>Protein</Text>
          </View>

          <View style={[styles.advancedMetricCard, { backgroundColor: currentTheme.card }]}>
            <Flame size={24} color="#10B981" />
            <Text style={[styles.advMetricValue, { color: currentTheme.text }]}>{safeInteger(calculateBMR(), 1600)}</Text>
            <Text style={[styles.advMetricLabel, { color: currentTheme.secondaryText }]}>kcal</Text>
            <Text style={[styles.advMetricSubLabel, { color: currentTheme.secondaryText }]}>BMR</Text>
          </View>
        </View>
      </View>

      {/* Progress Tracking */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Progress Tracking</Text>
          <TouchableOpacity 
            style={[styles.progressAddButton, { backgroundColor: currentTheme.accent }]}
            onPress={() => setShowWeightModal(true)}
          >
            <Text style={[styles.progressAddButtonText, { color: '#FFFFFF' }]}>+ Log Weight</Text>
          </TouchableOpacity>
        </View>
        
        {getProgressData().length > 0 ? (
          <ProgressCard 
            title="Weight & BMI Progress"
            data={getProgressData()}
            description="Track your weight and BMI changes over time to monitor your fitness journey."
          />
        ) : (
          <View style={[styles.emptyProgressCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <TrendingUp size={40} color={currentTheme.secondaryText} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyProgressTitle, { color: currentTheme.text }]}>Start Tracking Your Progress</Text>
            <Text style={[styles.emptyProgressDesc, { color: currentTheme.secondaryText }]}>
              Log at least 2 weight entries to see your progress visualization
            </Text>
            <TouchableOpacity 
              style={[styles.emptyProgressButton, { backgroundColor: currentTheme.accent }]}
              onPress={() => setShowWeightModal(true)}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Log First Weight Entry</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Goal Timeline Section */}
      <View style={styles.goalSection}>
        <View style={styles.goalHeader}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Weight Goal Timeline</Text>
          <TouchableOpacity onPress={() => setShowGoalTimeline(true)}>
            <ChevronRight size={20} color={currentTheme.accent} />
          </TouchableOpacity>
        </View>
        <View style={[styles.goalCard, { backgroundColor: currentTheme.card }]}>
          <View style={styles.goalMetric}>
            <Text style={[styles.goalLabel, { color: currentTheme.secondaryText }]}>Current Goal</Text>
            <Text style={[styles.goalValue, { color: currentTheme.text }]}>
              {profileData?.fitnessGoal === 'lose' ? '↓ Lose Weight' : profileData?.fitnessGoal === 'gain' ? '↑ Gain Weight' : '→ Maintain'}
            </Text>
          </View>
          <View style={styles.goalDivider} />
          <View style={styles.goalMetric}>
            <Text style={[styles.goalLabel, { color: currentTheme.secondaryText }]}>Timeline</Text>
            <Text style={[styles.goalValue, { color: currentTheme.text }]}>{goalTimeline?.weeksToGoal || 0} weeks</Text>
          </View>
          <View style={styles.goalDivider} />
          <View style={styles.goalMetric}>
            <Text style={[styles.goalLabel, { color: currentTheme.secondaryText }]}>Target Weight</Text>
            <Text style={[styles.goalValue, { color: currentTheme.text }]}>{profileData?.targetWeight || 72} kg</Text>
          </View>
        </View>
        <Text style={[styles.goalTimeline, { color: currentTheme.secondaryText }]}>{goalTimeline?.message || 'Set your fitness goals'}</Text>
      </View>

      {/* Recommendations Section */}
      <View style={styles.recommendationsSection}>
        <View style={styles.recommendationsHeader}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Health Recommendations</Text>
          <TouchableOpacity 
            style={[styles.recommendationsViewMore, { backgroundColor: currentTheme.tertiaryBackground }]}
            onPress={() => setShowRecommendationsModal(true)}
          >
            <Text style={[styles.viewMoreText, { color: currentTheme.accent }]}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {recommendations.slice(0, 2).map((rec, index) => (
          <View key={index} style={[styles.recommendationItem, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.recommendationIcon, { backgroundColor: currentTheme.accent + '20' }]}>
              <Check size={16} color={currentTheme.accent} />
            </View>
            <Text style={[styles.recommendationText, { color: currentTheme.text }]}>{rec}</Text>
          </View>
        ))}
      </View>
      <View style={{ height: 40 }} />

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Text style={[styles.modalClose, { color: currentTheme.accent }]}>✕</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Edit Profile</Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
              {/* Personal Information */}
              <Text style={[styles.formSectionTitle, { color: currentTheme.text }]}>Personal Information</Text>
              
              <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Full Name</Text>
              <TextInput
                style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                placeholder="Your Name"
                placeholderTextColor={currentTheme.secondaryText}
                value={editForm.name}
                onChangeText={(text) => setEditForm({...editForm, name: text})}
              />

              <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Email</Text>
              <TextInput
                style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                placeholder="Email Address"
                placeholderTextColor={currentTheme.secondaryText}
                value={editForm.email}
                onChangeText={(text) => setEditForm({...editForm, email: text})}
              />

              {/* Physical Metrics */}
              <Text style={[styles.formSectionTitle, { color: currentTheme.text }]}>Physical Metrics</Text>
              
              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Weight (kg)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                    placeholder="Weight"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={editForm.weight}
                    onChangeText={(text) => setEditForm({...editForm, weight: text})}
                    keyboardType="decimal-pad"
                  />
                </View>
                <View style={styles.inputHalf}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Height (cm)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                    placeholder="Height"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={editForm.height}
                    onChangeText={(text) => setEditForm({...editForm, height: text})}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputHalf}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Age</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                    placeholder="Age"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={editForm.age}
                    onChangeText={(text) => setEditForm({...editForm, age: text})}
                    keyboardType="number-pad"
                  />
                </View>
                <View style={styles.inputHalf}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Gender</Text>
                  <TouchableOpacity
                    style={[styles.pickerContainer, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                    onPress={() => setShowGenderDropdown(!showGenderDropdown)}
                  >
                    <Text style={{ color: currentTheme.text, fontSize: 15, paddingVertical: 12, paddingHorizontal: 12 }}>
                      {editForm.gender === 'male' ? 'Male' : editForm.gender === 'female' ? 'Female' : 'Other'}
                    </Text>
                  </TouchableOpacity>
                  {showGenderDropdown && (
                    <View style={[styles.dropdownMenu, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                      {['male', 'female', 'other'].map((option) => (
                        <TouchableOpacity
                          key={option}
                          style={[styles.dropdownItem, { backgroundColor: editForm.gender === option ? currentTheme.accent + '20' : 'transparent' }]}
                          onPress={() => {
                            setEditForm({...editForm, gender: option as 'male' | 'female' | 'other'});
                            setShowGenderDropdown(false);
                          }}
                        >
                          <Text style={[styles.dropdownItemText, { color: currentTheme.text, fontWeight: editForm.gender === option ? '700' : '500' }]}>
                            {option === 'male' ? 'Male' : option === 'female' ? 'Female' : 'Other'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Target Weight (kg)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                placeholder="Target Weight"
                placeholderTextColor={currentTheme.secondaryText}
                value={editForm.targetWeight}
                onChangeText={(text) => setEditForm({...editForm, targetWeight: text})}
                keyboardType="decimal-pad"
              />

              {/* Fitness Goals */}
              <Text style={[styles.formSectionTitle, { color: currentTheme.text }]}>Fitness Goals</Text>
              
              <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Goal</Text>
              <View style={styles.goalSelector}>
                {(['lose', 'maintain', 'gain'] as const).map(goal => (
                  <TouchableOpacity
                    key={goal}
                    style={[
                      styles.goalOption,
                      { backgroundColor: currentTheme.tertiaryBackground },
                      editForm.fitnessGoal === goal && [styles.goalOptionActive, { backgroundColor: currentTheme.accent + '20', borderColor: currentTheme.accent }]
                    ]}
                    onPress={() => setEditForm({...editForm, fitnessGoal: goal})}
                  >
                    <Text style={[
                      styles.goalOptionText,
                      editForm.fitnessGoal === goal && [styles.goalOptionTextActive, { color: currentTheme.accent }]
                    ]}>
                      {goal === 'lose' ? '↓ Lose' : goal === 'gain' ? '↑ Gain' : '→ Maintain'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Activity Level</Text>
              <TouchableOpacity
                style={[styles.pickerContainer, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                onPress={() => setShowActivityDropdown(!showActivityDropdown)}
              >
                <Text style={{ color: currentTheme.text, fontSize: 15, paddingVertical: 12, paddingHorizontal: 12 }}>
                  {editForm.activityLevel === 'sedentary' ? 'Sedentary' : editForm.activityLevel === 'light' ? 'Light Exercise' : editForm.activityLevel === 'moderate' ? 'Moderate Exercise' : editForm.activityLevel === 'active' ? 'Active' : 'Very Active'}
                </Text>
              </TouchableOpacity>
              {showActivityDropdown && (
                <View style={[styles.dropdownMenu, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                  {(['sedentary', 'light', 'moderate', 'active', 'veryActive'] as const).map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.dropdownItem, { backgroundColor: editForm.activityLevel === option ? currentTheme.accent + '20' : 'transparent' }]}
                      onPress={() => {
                        setEditForm({...editForm, activityLevel: option});
                        setShowActivityDropdown(false);
                      }}
                    >
                      <Text style={[styles.dropdownItemText, { color: currentTheme.text, fontWeight: editForm.activityLevel === option ? '700' : '500' }]}>
                        {option === 'sedentary' ? 'Sedentary' : option === 'light' ? 'Light Exercise' : option === 'moderate' ? 'Moderate Exercise' : option === 'active' ? 'Active' : 'Very Active'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <TouchableOpacity style={[styles.saveButton, { backgroundColor: currentTheme.accent }]} onPress={handleSaveProfile}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.cancelButton, { backgroundColor: currentTheme.tertiaryBackground }]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={[styles.cancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Theme Selection Modal */}
      <Modal
        visible={showThemeModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowThemeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Choose Theme</Text>
              <TouchableOpacity onPress={() => setShowThemeModal(false)}>
                <Text style={[styles.cancelText, { color: currentTheme.accent }]}>Done</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.themeOptionsContainer}>
              {(['light', 'dark'] as ThemeType[]).map(themeOption => (
                <TouchableOpacity
                  key={themeOption}
                  style={[
                    styles.themeOptionCard,
                    { backgroundColor: currentTheme.tertiaryBackground, borderColor: theme === themeOption ? currentTheme.accent : currentTheme.border },
                    { borderWidth: theme === themeOption ? 2 : 1 }
                  ]}
                  onPress={() => {
                    setAppTheme(themeOption);
                    setShowThemeModal(false);
                  }}
                >
                  <View style={styles.themeOptionContent}>
                    <View style={[styles.themePreview, { backgroundColor: THEME_CONFIG[themeOption].background }]} />
                    <View>
                      <Text style={[styles.themeOptionTitle, { color: currentTheme.text, fontWeight: theme === themeOption ? '700' : '600' }]}>
                        {themeOption === 'light' ? '☀️ Light' : '🌙 Dark'} Theme
                      </Text>
                      <Text style={[styles.themeOptionDesc, { color: currentTheme.secondaryText }]}>
                        {themeOption === 'light' ? 'Bright and clean' : 'Easy on the eyes'}
                      </Text>
                    </View>
                  </View>
                  {theme === themeOption && (
                    <View style={[styles.checkmark, { backgroundColor: currentTheme.accent }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Grid Shape Selection Modal */}
      <Modal
        visible={showGridShapeSettings}
        animationType="slide"
        transparent
        onRequestClose={() => setShowGridShapeSettings(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Habit Grid Shape</Text>
              <TouchableOpacity onPress={() => setShowGridShapeSettings(false)}>
                <Text style={[styles.cancelText, { color: currentTheme.accent }]}>Done</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.themeOptionsContainer}>
              {(['rounded_square', 'circle'] as const).map((shapeOption: 'rounded_square' | 'circle') => (
                <TouchableOpacity
                  key={shapeOption}
                  style={[
                    styles.themeOptionCard,
                    { backgroundColor: currentTheme.tertiaryBackground, borderColor: gridShape === shapeOption ? currentTheme.accent : currentTheme.border },
                    { borderWidth: gridShape === shapeOption ? 2 : 1 }
                  ]}
                  onPress={() => {
                    setHabitGridShape(shapeOption);
                    setShowGridShapeSettings(false);
                  }}
                >
                  <View style={styles.themeOptionContent}>
                    <View style={[styles.gridShapePreview, { backgroundColor: currentTheme.accent, borderRadius: shapeOption === 'circle' ? 8 : 4 }]} />
                    <View>
                      <Text style={[styles.themeOptionTitle, { color: currentTheme.text, fontWeight: gridShape === shapeOption ? '700' : '600' }]}>
                        {shapeOption === 'circle' ? '⭕ Circles' : '⬜ Rounded Squares'}
                      </Text>
                      <Text style={[styles.themeOptionDesc, { color: currentTheme.secondaryText }]}>
                        {shapeOption === 'circle' ? 'Circular habit grid cells' : 'Rounded square habit grid cells'}
                      </Text>
                    </View>
                  </View>
                  {gridShape === shapeOption && (
                    <View style={[styles.checkmark, { backgroundColor: currentTheme.accent }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Weight Progress Modal */}
      <Modal
        visible={showWeightModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowWeightModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.weightModalContent, { backgroundColor: currentTheme.card }]}>
            <View style={styles.weightModalHeader}>
              <TouchableOpacity onPress={() => setShowWeightModal(false)}>
                <Text style={[styles.weightModalClose, { color: currentTheme.accent }]}>✕</Text>
              </TouchableOpacity>
              <Text style={[styles.weightModalTitle, { color: currentTheme.text }]}>Log Weight</Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView style={styles.weightModalBody} keyboardShouldPersistTaps="handled">
              <View style={styles.weightInputGroup}>
                <Text style={[styles.weightInputLabel, { color: currentTheme.text }]}>Weight (kg)</Text>
                <TextInput
                  style={[styles.weightInput, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="Enter your weight"
                  placeholderTextColor={currentTheme.secondaryText}
                  value={newWeight}
                  onChangeText={setNewWeight}
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.weightInputGroup}>
                <Text style={[styles.weightInputLabel, { color: currentTheme.text }]}>Notes (Optional)</Text>
                <TextInput
                  style={[styles.weightNotesInput, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="e.g., After workout, Morning weight..."
                  placeholderTextColor={currentTheme.secondaryText}
                  value={weightNotes}
                  onChangeText={setWeightNotes}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.weightInfoBox}>
                <View style={styles.weightInfoRow}>
                  <Text style={[styles.weightInfoLabel, { color: currentTheme.secondaryText }]}>Current Weight:</Text>
                  <Text style={[styles.weightInfoValue, { color: currentTheme.text }]}>{profileData?.weight || 75} kg</Text>
                </View>
                <View style={styles.weightInfoRow}>
                  <Text style={[styles.weightInfoLabel, { color: currentTheme.secondaryText }]}>Target Weight:</Text>
                  <Text style={[styles.weightInfoValue, { color: currentTheme.text }]}>{profileData?.targetWeight || 72} kg</Text>
                </View>
                <View style={styles.weightInfoRow}>
                  <Text style={[styles.weightInfoLabel, { color: currentTheme.secondaryText }]}>Difference:</Text>
                  <Text style={[styles.weightInfoValue, { color: (healthMetrics?.weightToLose || 0) > 0 ? '#EF4444' : '#22C55E' }]}>
                    {safeNumber(healthMetrics?.weightToLose || 0, 0, 1)} kg
                  </Text>
                </View>
              </View>

              <TouchableOpacity 
                style={[styles.weightSubmitButton, { backgroundColor: currentTheme.accent }]}
                onPress={handleAddWeightProgress}
              >
                <Text style={styles.weightSubmitButtonText}>Log Weight Progress</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.weightCancelButton, { backgroundColor: currentTheme.tertiaryBackground }]}
                onPress={() => setShowWeightModal(false)}
              >
                <Text style={[styles.weightCancelButtonText, { color: currentTheme.text }]}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Recommendations Modal */}
      <Modal
        visible={showRecommendationsModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRecommendationsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={() => setShowRecommendationsModal(false)}>
                <Text style={[styles.modalClose, { color: currentTheme.accent }]}>✕</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Health Recommendations</Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
              {recommendations.map((rec, index) => (
                <View key={index} style={[styles.recommendationItemFull, { backgroundColor: currentTheme.tertiaryBackground }]}>
                  <View style={[styles.recommendationIconFull, { backgroundColor: currentTheme.accent + '20' }]}>
                    <Check size={18} color={currentTheme.accent} />
                  </View>
                  <Text style={[styles.recommendationTextFull, { color: currentTheme.text }]}>{rec}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Goal Timeline Modal */}
      <Modal
        visible={showGoalTimeline}
        animationType="slide"
        transparent
        onRequestClose={() => setShowGoalTimeline(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={() => setShowGoalTimeline(false)}>
                <Text style={[styles.modalClose, { color: currentTheme.accent }]}>✕</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Weight Goal Timeline</Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
              <View style={[styles.timelineCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
                <Text style={[styles.timelineCardTitle, { color: currentTheme.text }]}>Current Status</Text>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Current Weight:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>{profileData?.weight || 75} kg</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Target Weight:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>{profileData?.targetWeight || 72} kg</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Weight to {profileData?.fitnessGoal === 'lose' ? 'Lose' : 'Gain'}:</Text>
                  <Text style={[styles.timelineValue, { color: profileData?.fitnessGoal === 'lose' ? '#EF4444' : '#10B981' }]}>
                    {Math.abs((profileData?.weight || 75) - (profileData?.targetWeight || 72)).toFixed(1)} kg
                  </Text>
                </View>
              </View>

              <View style={[styles.timelineCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
                <Text style={[styles.timelineCardTitle, { color: currentTheme.text }]}>Timeline Breakdown</Text>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Target Rate:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>0.5 kg/week (healthy)</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Weeks to Goal:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(goalTimeline?.weeksToGoal || 0, 6), '0')}</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Months to Goal:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>{formatMetric(safeNumber(((goalTimeline?.weeksToGoal || 0) / 4), 1.5, 1), '0.0')}</Text>
                </View>
              </View>

              <View style={[styles.timelineCard, { backgroundColor: currentTheme.tertiaryBackground }]}>
                <Text style={[styles.timelineCardTitle, { color: currentTheme.text }]}>Daily Requirements</Text>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Calorie {profileData?.fitnessGoal === 'lose' ? 'Deficit' : 'Surplus'}:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>~{formatMetric(safeInteger(Math.abs(healthMetrics?.calorieDeficit || 500), 500), '500')} kcal/day</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Daily Target:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>{formatMetric(safeInteger(healthMetrics?.dailyCalories || 2000, 2000), '2000')} kcal</Text>
                </View>
                <View style={styles.timelineRow}>
                  <Text style={[styles.timelineLabel, { color: currentTheme.secondaryText }]}>Weekly {profileData?.fitnessGoal === 'lose' ? 'Loss' : 'Gain'}:</Text>
                  <Text style={[styles.timelineValue, { color: currentTheme.text }]}>~0.5 kg/week</Text>
                </View>
              </View>

              <View style={[styles.infoBox, { backgroundColor: currentTheme.accent + '15' }]}>
                <Text style={[styles.infoBoxText, { color: currentTheme.text }]}>
                  {goalTimeline?.message || 'Set your fitness goals to see timeline'}
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Settings Menu Modal - Opens main settings */}
      <Modal
        visible={showSettingsMenu}
        animationType="fade"
        transparent
        onRequestClose={() => setShowSettingsMenu(false)}
      >
        <View style={[styles.settingsMenuOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.3)' }]}>
          <TouchableOpacity 
            style={styles.settingsMenuTouchable}
            activeOpacity={1}
            onPress={() => setShowSettingsMenu(false)}
          >
            <View style={[styles.settingsMenuContainer, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <TouchableOpacity 
                style={styles.settingsMenuItem}
                onPress={() => {
                  setShowMainSettings(true);
                  setShowSettingsMenu(false);
                }}
              >
                <View style={styles.settingsMenuIconContainer}>
                  <Settings size={18} color={currentTheme.accent} />
                </View>
                <Text style={[styles.settingsMenuItemText, { color: currentTheme.text }]}>All Settings</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.settingsMenuItem}
                onPress={() => {
                  setShowThemeModal(true);
                  setShowSettingsMenu(false);
                }}
              >
                <View style={styles.settingsMenuIconContainer}>
                  {theme === 'light' ? <Sun size={18} color={currentTheme.accent} /> : <Moon size={18} color={currentTheme.accent} />}
                </View>
                <Text style={[styles.settingsMenuItemText, { color: currentTheme.text }]}>
                  {theme === 'light' ? 'Light' : 'Dark'} Theme
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.settingsMenuItem}
                onPress={() => {
                  setShowEditModal(true);
                  setShowSettingsMenu(false);
                }}
              >
                <View style={styles.settingsMenuIconContainer}>
                  <Edit2 size={18} color={currentTheme.accent} />
                </View>
                <Text style={[styles.settingsMenuItemText, { color: currentTheme.text }]}>Edit Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.settingsMenuItem, styles.settingsMenuItemLast]}
                onPress={() => {
                  showInfo('Help & Support', 'For assistance, please contact support@app.com');
                  setShowSettingsMenu(false);
                }}
              >
                <View style={styles.settingsMenuIconContainer}>
                  <ChevronRight size={18} color={currentTheme.accent} />
                </View>
                <Text style={[styles.settingsMenuItemText, { color: currentTheme.text }]}>Help & Support</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Main Settings Modal */}
      <Modal
        visible={showMainSettings}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowMainSettings(false)}
      >
        <View style={[styles.settingsModalContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.settingsModalHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowMainSettings(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Settings</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.settingsModalBody} contentContainerStyle={styles.settingsModalContent}>
            {/* App Integrations Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>App Integrations</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowAppIntegrations(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <Smartphone size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>Connected Apps</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Device Integration Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Device Integration</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowDeviceIntegration(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <Watch size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>Connected Devices</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Units & Measurements Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Units & Measurements</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowUnitsSettings(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <TrendingUp size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>
                    {unitsSettings.temperature}°/{unitsSettings.distance}/{unitsSettings.weight}
                  </Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Currency Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Currency Settings</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowCurrencySettings(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <DollarSign size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>
                    {currencySettings.symbol} Currency
                  </Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Export Data Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Export Data</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowMoneyExport(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <Download size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>Export Habits & Financial Data</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Notifications Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Notifications & Reminders</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowNotificationSettings(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <NotificationIcon size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>Manage Alerts</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Account Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Account</Text>
              <View style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, flexDirection: 'column', alignItems: 'flex-start', paddingHorizontal: 12, paddingVertical: 12 }]}>
                <View style={styles.accountInfoRow}>
                  <Mail size={20} color={currentTheme.secondaryText} />
                  <View style={styles.accountInfoTextContainer}>
                    <Text style={[styles.accountInfoLabel, { color: currentTheme.secondaryText }]}>Email</Text>
                    <Text style={[styles.accountInfoValue, { color: currentTheme.text }]}>{userProfile?.email || 'email@example.com'}</Text>
                  </View>
                </View>
                <View style={[styles.accountInfoRow, { marginTop: 12 }]}>
                  <Calendar size={20} color={currentTheme.secondaryText} />
                  <View style={styles.accountInfoTextContainer}>
                    <Text style={[styles.accountInfoLabel, { color: currentTheme.secondaryText }]}>Member Since</Text>
                    <Text style={[styles.accountInfoValue, { color: currentTheme.text }]}>
                      {userProfile?.joinDate ? new Date(userProfile.joinDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Recently'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Appearance Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Appearance</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowThemeModal(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  {theme === 'light' ? (
                    <Sun size={20} color={currentTheme.accent} />
                  ) : (
                    <Moon size={20} color={currentTheme.accent} />
                  )}
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>
                    {theme === 'light' ? 'Light' : 'Dark'} Theme
                  </Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Habit Grid Shape Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Habit Grid View</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => setShowGridShapeSettings(true)}
              >
                <View style={styles.settingsOptionLeft}>
                  <Flame size={20} color={currentTheme.accent} />
                  <Text style={[styles.settingsOptionText, { color: currentTheme.text }]}>
                    Grid Shape: {gridShape === 'circle' ? 'Circles' : 'Rounded Squares'}
                  </Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            {/* Account Actions Section */}
            <View style={styles.settingsSection}>
              <Text style={[styles.settingsSectionTitle, { color: currentTheme.text }]}>Account Actions</Text>
              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                onPress={() => {
                  showConfirm(
                    'Logout',
                    'Are you sure you want to logout?',
                    async () => {
                      showSuccess('Success', 'You have been logged out.');
                      setShowMainSettings(false);
                    }
                  );
                }}
              >
                <View style={styles.settingsOptionLeft}>
                  <LogOut size={20} color="#EF4444" />
                  <Text style={[styles.settingsOptionText, { color: '#EF4444' }]}>Logout</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.settingsOption, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, marginTop: 8 }]}
                onPress={() => {
                  showConfirm(
                    'Delete Account',
                    'This action cannot be undone. All your data will be permanently deleted. Are you sure?',
                    async () => {
                      showSuccess('Account Deleted', 'Your account has been permanently deleted.');
                      setShowMainSettings(false);
                    }
                  );
                }}
              >
                <View style={styles.settingsOptionLeft}>
                  <Trash2 size={20} color="#EF4444" />
                  <Text style={[styles.settingsOptionText, { color: '#EF4444' }]}>Delete Account</Text>
                </View>
                <ChevronRight size={20} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* App Integrations Modal */}
      <Modal
        visible={showAppIntegrations}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowAppIntegrations(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowAppIntegrations(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>App Integrations</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Strava</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Sync running and cycling activities</Text>
              </View>
              <Switch 
                value={appIntegrations.strava}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, strava: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.strava ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Google Fit</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Import steps and health metrics</Text>
              </View>
              <Switch 
                value={appIntegrations.googleFit}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, googleFit: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.googleFit ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Apple Health</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Sync health data from Apple Health</Text>
              </View>
              <Switch 
                value={appIntegrations.appleHealth}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, appleHealth: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.appleHealth ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={[styles.integrationItem, styles.integrationItemLast]}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Fitbit</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Connect your Fitbit account</Text>
              </View>
              <Switch 
                value={appIntegrations.fitbit}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, fitbit: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.fitbit ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Device Integration Modal */}
      <Modal
        visible={showDeviceIntegration}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowDeviceIntegration(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowDeviceIntegration(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Device Integration</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Fitbit</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Sync with Fitbit tracker or smartwatch</Text>
              </View>
              <Switch 
                value={deviceIntegrations.fitbit}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, fitbit: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.fitbit ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Apple Watch</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Connect Apple Watch for real-time tracking</Text>
              </View>
              <Switch 
                value={deviceIntegrations.applWatch}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, applWatch: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.applWatch ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.integrationItem}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Garmin</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Sync with Garmin wearables</Text>
              </View>
              <Switch 
                value={deviceIntegrations.garmin}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, garmin: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.garmin ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={[styles.integrationItem, styles.integrationItemLast]}>
              <View>
                <Text style={[styles.integrationTitle, { color: currentTheme.text }]}>Samsung Galaxy</Text>
                <Text style={[styles.integrationDesc, { color: currentTheme.secondaryText }]}>Connect Galaxy Watch and wearables</Text>
              </View>
              <Switch 
                value={deviceIntegrations.samsungGear}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, samsungGear: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.samsungGear ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Units & Measurements Modal */}
      <Modal
        visible={showUnitsSettings}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowUnitsSettings(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowUnitsSettings(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Units & Measurements</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>Temperature</Text>
              <View style={styles.unitOptions}>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.temperature === 'C' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, temperature: 'C'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.temperature === 'C' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>°C (Celsius)</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.temperature === 'F' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, temperature: 'F'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.temperature === 'F' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>°F (Fahrenheit)</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>Distance</Text>
              <View style={styles.unitOptions}>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.distance === 'km' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, distance: 'km'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.distance === 'km' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>KM</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.distance === 'miles' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, distance: 'miles'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.distance === 'miles' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>Miles</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>Weight</Text>
              <View style={styles.unitOptions}>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.weight === 'kg' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, weight: 'kg'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.weight === 'kg' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>KG</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.unitButton, unitsSettings.weight === 'lbs' && { backgroundColor: currentTheme.accent }]}
                  onPress={() => setUnitsSettings({...unitsSettings, weight: 'lbs'})}
                >
                  <Text style={[styles.unitButtonText, unitsSettings.weight === 'lbs' && { color: '#FFFFFF', fontWeight: '700' }, { color: currentTheme.text }]}>LBS</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Notifications & Reminders Modal */}
      <Modal
        visible={showNotificationSettings}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowNotificationSettings(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowNotificationSettings(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Notifications & Reminders</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            <View style={styles.notificationItem}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Daily Reminder</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Get daily wellness reminder</Text>
              </View>
              <Switch 
                value={notificationSettings.dailyReminder}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, dailyReminder: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.dailyReminder ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Workout Alerts</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Notifications for workout goals</Text>
              </View>
              <Switch 
                value={notificationSettings.workoutAlerts}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, workoutAlerts: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.workoutAlerts ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Hydration Reminder</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Remind me to drink water</Text>
              </View>
              <Switch 
                value={notificationSettings.hydrationReminder}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, hydrationReminder: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.hydrationReminder ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Nutrition Alerts</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Meal and nutrition tracking alerts</Text>
              </View>
              <Switch 
                value={notificationSettings.nutritionAlerts}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, nutritionAlerts: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.nutritionAlerts ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Goal Milestones</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Celebrate your achievements</Text>
              </View>
              <Switch 
                value={notificationSettings.goalMilestones}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, goalMilestones: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.goalMilestones ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Money Update Reminders</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>3 daily reminders at {formatReminderTimes()}</Text>
                {notificationSettings.moneyUpdateReminder && (
                  <Text style={[styles.notificationDesc, { color: currentTheme.accent, marginTop: 4, fontSize: 12 }]}>✓ Enabled</Text>
                )}
              </View>
              <Switch 
                value={notificationSettings.moneyUpdateReminder}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, moneyUpdateReminder: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.moneyUpdateReminder ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={styles.notificationItem}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Habit Tracking Reminders</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Daily reminders to track your habits throughout the day</Text>
                {notificationSettings.habitTrackingReminder && (
                  <Text style={[styles.notificationDesc, { color: currentTheme.accent, marginTop: 4, fontSize: 12 }]}>✓ 3 reminders daily</Text>
                )}
              </View>
              <Switch 
                value={notificationSettings.habitTrackingReminder}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, habitTrackingReminder: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.habitTrackingReminder ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            <View style={[styles.notificationItem, styles.notificationItemLast]}>
              <View>
                <Text style={[styles.notificationTitle, { color: currentTheme.text }]}>Device Sync Updates</Text>
                <Text style={[styles.notificationDesc, { color: currentTheme.secondaryText }]}>Notifications when devices sync</Text>
              </View>
              <Switch 
                value={notificationSettings.deviceSync}
                onValueChange={(value) => setNotificationSettings({...notificationSettings, deviceSync: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={notificationSettings.deviceSync ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Currency Settings Modal */}
      <Modal
        visible={showCurrencySettings}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowCurrencySettings(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowCurrencySettings(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Currency Symbol</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>Select Currency</Text>
              <View style={styles.currencyOptions}>
                {['₹', '$', '€', '¥', '£'].map((symbol) => {
                  const currencyNames: Record<string, string> = {
                    '₹': 'Indian Rupee (₹)',
                    '$': 'US Dollar ($)',
                    '€': 'Euro (€)',
                    '¥': 'Chinese Yuan (¥)',
                    '£': 'British Pound (£)',
                  };
                  
                  return (
                    <TouchableOpacity 
                      key={symbol}
                      style={[
                        styles.currencyButton, 
                        currencySettings.symbol === symbol && { backgroundColor: currentTheme.accent }
                      ]}
                      onPress={() => {
                        setCurrencySettings({...currencySettings, symbol: symbol as '₹' | '$' | '€' | '¥' | '£'});
                        // Update the user profile with the selected currency
                        const updatedProfile = {
                          ...userProfile,
                          currencySymbol: symbol as '₹' | '$' | '€' | '¥' | '£',
                        };
                        updateUserProfile(updatedProfile);
                      }}
                    >
                      <Text style={[
                        styles.currencyButtonText, 
                        currencySettings.symbol === symbol && { color: '#FFFFFF', fontWeight: '700' }, 
                        { color: currentTheme.text }
                      ]}>
                        {currencyNames[symbol]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.currencyInfoBox, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <Text style={[styles.currencyInfoTitle, { color: currentTheme.text }]}>Selected Currency</Text>
              <Text style={[styles.currencyInfoValue, { color: currentTheme.accent }]}>{currencySettings.symbol}</Text>
              <Text style={[styles.currencyInfoDesc, { color: currentTheme.secondaryText }]}>
                This symbol will be used in the Money section and all expense/income entries throughout the app.
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Export Data Modal */}
      <Modal
        visible={showMoneyExport}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowMoneyExport(false)}
      >
        <View style={[styles.subSettingsContainer, { backgroundColor: currentTheme.background }]}>
          <View style={[styles.subSettingsHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
            <TouchableOpacity onPress={() => setShowMoneyExport(false)}>
              <Text style={[styles.settingsModalClose, { color: currentTheme.accent }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[styles.settingsModalTitle, { color: currentTheme.text }]}>Export All Data</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView style={styles.subSettingsBody}>
            {/* Export Information */}
            <View style={[styles.exportInfoBox, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <FileText size={24} color={currentTheme.accent} style={{ marginRight: 10 }} />
                <Text style={[styles.exportInfoTitle, { color: currentTheme.text }]}>Export Your Data</Text>
              </View>
              <Text style={[styles.exportInfoDesc, { color: currentTheme.secondaryText }]}>
                Download all your habit tracking data and financial data including transactions, expenses, income, and budget information in a readable Excel or CSV format.
              </Text>
            </View>

            {/* Export Format Selection */}
            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>Select Export Format</Text>
              
              {/* CSV Option */}
              <TouchableOpacity
                style={[
                  styles.exportFormatOption,
                  { 
                    backgroundColor: exportFormat === 'csv' ? currentTheme.accent + '20' : currentTheme.card,
                    borderColor: exportFormat === 'csv' ? currentTheme.accent : currentTheme.border,
                  }
                ]}
                onPress={() => setExportFormat('csv')}
              >
                <View style={styles.exportFormatLeft}>
                  <View style={[styles.exportFormatRadio, { borderColor: exportFormat === 'csv' ? currentTheme.accent : currentTheme.border }]}>
                    {exportFormat === 'csv' && (
                      <View style={[styles.exportFormatRadioInner, { backgroundColor: currentTheme.accent }]} />
                    )}
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.exportFormatTitle, { color: currentTheme.text }]}>Excel Format (.csv)</Text>
                    <Text style={[styles.exportFormatDesc, { color: currentTheme.secondaryText }]}>
                      Best for Excel spreadsheets. Easy to analyze, filter, and create charts from your data.
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* JSON Option */}
              <TouchableOpacity
                style={[
                  styles.exportFormatOption,
                  { 
                    backgroundColor: exportFormat === 'json' ? currentTheme.accent + '20' : currentTheme.card,
                    borderColor: exportFormat === 'json' ? currentTheme.accent : currentTheme.border,
                    marginTop: 12,
                  }
                ]}
                onPress={() => setExportFormat('json')}
              >
                <View style={styles.exportFormatLeft}>
                  <View style={[styles.exportFormatRadio, { borderColor: exportFormat === 'json' ? currentTheme.accent : currentTheme.border }]}>
                    {exportFormat === 'json' && (
                      <View style={[styles.exportFormatRadioInner, { backgroundColor: currentTheme.accent }]} />
                    )}
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.exportFormatTitle, { color: currentTheme.text }]}>JSON Format (.json)</Text>
                    <Text style={[styles.exportFormatDesc, { color: currentTheme.secondaryText }]}>
                      Best for data backup and app integration. Preserves all data structure.
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Export What&apos;s Included */}
            <View style={styles.unitSection}>
              <Text style={[styles.unitSectionTitle, { color: currentTheme.text }]}>What&apos;s Included</Text>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>All habit tracking data (6 months)</Text>
              </View>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>Habit completion stats & streaks</Text>
              </View>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>All income entries with dates</Text>
              </View>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>All expense entries with categories</Text>
              </View>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>Budget limits and spending details</Text>
              </View>
              <View style={[styles.exportChecklistItem, { borderColor: currentTheme.border, borderBottomWidth: 0 }]}>
                <Check size={18} color="#22C55E" style={{ marginRight: 10 }} />
                <Text style={[styles.exportChecklistText, { color: currentTheme.text }]}>Summary analytics for all data</Text>
              </View>
            </View>

            {/* Export Buttons */}
            <View style={styles.exportButtonsContainer}>
              <TouchableOpacity
                style={[styles.exportCancelBtn, { borderColor: currentTheme.border }]}
                onPress={() => setShowMoneyExport(false)}
                disabled={exportLoading}
              >
                <Text style={[styles.exportCancelBtnText, { color: currentTheme.text }]}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.exportConfirmBtn, { backgroundColor: currentTheme.accent }]}
                onPress={() => handleExportMoneyData(exportFormat)}
                disabled={exportLoading}
              >
                {exportLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Download size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.exportConfirmBtnText}>Export as {exportFormat.toUpperCase()}</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 48,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  profileCard: {
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    marginBottom: 6,
  },
  userDetails: {
    fontSize: 11,
  },
  healthSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  metricCard: {
    flex: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 11,
  },
  bmiCard: {
    borderRadius: 14,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  bmiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bmiLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  bmiBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bmiBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bmiValue: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 12,
  },
  bmiBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },
  bmiBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  bmiInterpretation: {
    fontSize: 12,
    lineHeight: 16,
  },
  nutritionCard: {
    borderRadius: 14,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  nutritionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  goalBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  goalBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  calorieMainDisplay: {
    alignItems: 'center',
    marginBottom: 20,
  },
  calorieCircle: {
    alignItems: 'center',
  },
  calorieMainValue: {
    fontSize: 32,
    fontWeight: '700',
    marginTop: 8,
  },
  calorieMainUnit: {
    fontSize: 12,
    marginTop: 4,
  },
  macroGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  macroCard: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
  },
  macroLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  macroCalories: {
    fontSize: 11,
    marginTop: 2,
  },
  keyMetricsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  keyMetricCard: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  keyMetricLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  keyMetricValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  keyMetricUnit: {
    fontSize: 11,
    marginTop: 2,
  },
  planSection: {
    marginBottom: 16,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  planButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  planCard: {
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  planName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 13,
    marginBottom: 12,
  },
  planFeaturesContainer: {
    gap: 8,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureCheckmark: {
    fontWeight: '700',
    fontSize: 14,
  },
  featureText: {
    fontSize: 13,
    flex: 1,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressAddButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  progressAddButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyProgressCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  emptyProgressTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyProgressDesc: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
  },
  emptyProgressButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  infoSection: {
    marginBottom: 16,
  },
  infoCard: {
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  themeSection: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  themeSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  themeButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  themeOptionsContainer: {
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  themeOptionCard: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  themeOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  themePreview: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
  },
  gridShapePreview: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  themeOptionTitle: {
    fontSize: 15,
    marginBottom: 4,
  },
  themeOptionDesc: {
    fontSize: 12,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  modalClose: {
    fontSize: 24,
    fontWeight: '600',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalBody: {
    paddingBottom: 20,
  },
  formSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1,
  },
  pickerContainer: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
    height: 50,
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputHalf: {
    flex: 1,
  },
  goalSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  goalOption: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  goalOptionActive: {
    borderWidth: 2,
  },
  goalOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  goalOptionTextActive: {
  },
  saveButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  planOption: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planOptionName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  planOptionDesc: {
    fontSize: 13,
    marginBottom: 8,
  },
  planOptionFeatures: {
    gap: 4,
  },
  planOptionFeature: {
    fontSize: 12,
  },
  planCheckmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weightModalContent: {
    flex: 1,
    marginTop: 'auto',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  weightModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  weightModalClose: {
    fontSize: 24,
    fontWeight: '600',
  },
  weightModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  weightModalBody: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  weightInputGroup: {
    marginBottom: 20,
  },
  weightInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  weightInput: {
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  weightNotesInput: {
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    textAlignVertical: 'top',
  },
  weightInfoBox: {
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
  },
  weightInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  weightInfoLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  weightInfoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  weightSubmitButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  weightSubmitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  weightCancelButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  weightCancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Goal Section Styles
  goalSection: {
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalCard: {
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  goalMetric: {
    flex: 1,
    alignItems: 'center',
  },
  goalLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  goalValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  goalDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  goalTimeline: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 18,
  },
  // Advanced Metrics Styles
  advancedMetricsSection: {
    marginBottom: 16,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  advancedMetricCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  advMetricValue: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 8,
  },
  advMetricLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  advMetricSubLabel: {
    fontSize: 10,
    marginTop: 2,
  },
  // Physical Age Styles
  physicalAgeSection: {
    marginBottom: 16,
  },
  physicalAgeCard: {
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  physicalAgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  physicalAgeLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 6,
  },
  physicalAgeValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  physicalAgeValue: {
    fontSize: 36,
    fontWeight: '800',
  },
  physicalAgeYears: {
    fontSize: 14,
    fontWeight: '500',
  },
  physicalAgeDifference: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 70,
    alignItems: 'center',
  },
  physicalAgeDifferenceText: {
    fontSize: 14,
    fontWeight: '700',
  },
  physicalAgeStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 14,
    gap: 8,
  },
  physicalAgeStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  physicalAgeStatusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  physicalAgeExplanation: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  physicalAgeExplanationText: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 18,
  },
  physicalAgeComparison: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 14,
    marginBottom: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  comparisonItem: {
    alignItems: 'center',
    flex: 1,
  },
  comparisonLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 4,
  },
  comparisonValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  comparisonDivider: {
    width: 1,
    height: 40,
  },
  physicalAgeFactorsCard: {
    borderRadius: 10,
    padding: 12,
  },
  physicalAgeFactorsTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  factorsList: {
    gap: 8,
  },
  factorItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  factorLabel: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  factorStatus: {
    fontSize: 11,
    fontWeight: '600',
  },
  // Recommendations Styles
  recommendationsSection: {
    marginBottom: 16,
  },
  recommendationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  recommendationsViewMore: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  viewMoreText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recommendationItem: {
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  recommendationIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  recommendationText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  recommendationItemFull: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  recommendationIconFull: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  recommendationTextFull: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    lineHeight: 20,
  },
  // Timeline Modal Styles
  timelineCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  timelineCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  timelineLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  timelineValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  infoBox: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  infoBoxText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
    textAlign: 'center',
  },
  // Custom Dropdown Styles
  dropdownMenu: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 14,
  },
  // Settings Menu Styles
  settingsMenuOverlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  settingsMenuTouchable: {
    width: '100%',
    height: '100%',
  },
  settingsMenuContainer: {
    borderRadius: 12,
    marginTop: 100,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    overflow: 'hidden',
    minWidth: 150,
  },
  settingsMenuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  settingsMenuItemLast: {
    borderBottomWidth: 0,
  },
  settingsMenuIconContainer: {
    marginRight: 10,
    width: 20,
    alignItems: 'center',
  },
  settingsMenuItemText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  // Main Settings Modal Styles
  settingsModalContainer: {
    flex: 1,
  },
  settingsModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  settingsModalClose: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingsModalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  settingsModalBody: {
    flex: 1,
  },
  settingsModalContent: {
    padding: 16,
    paddingBottom: 40,
  },
  settingsSection: {
    marginBottom: 24,
  },
  settingsSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingsOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  settingsOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsOptionText: {
    fontSize: 15,
    fontWeight: '500',
    marginLeft: 12,
  },
  // Sub Settings Styles
  subSettingsContainer: {
    flex: 1,
  },
  subSettingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  subSettingsBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  integrationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  integrationItemLast: {
    borderBottomWidth: 0,
  },
  integrationTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  integrationDesc: {
    fontSize: 13,
    fontWeight: '400',
  },
  // Units Settings Styles
  unitSection: {
    marginBottom: 28,
  },
  unitSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  unitOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    alignItems: 'center',
  },
  unitButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Notification Settings Styles
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  notificationItemLast: {
    borderBottomWidth: 0,
  },
  notificationTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  notificationDesc: {
    fontSize: 13,
    fontWeight: '400',
  },
  // Account Info Styles in Settings
  accountInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  accountInfoTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  accountInfoLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  accountInfoValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  // Currency Settings Styles
  currencyOptions: {
    flexDirection: 'column',
    gap: 10,
  },
  currencyButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    alignItems: 'center',
  },
  currencyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  currencyInfoBox: {
    marginTop: 20,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
  },
  currencyInfoTitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  currencyInfoValue: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  currencyInfoDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  // Export Modal Styles
  exportInfoBox: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 24,
  },
  exportInfoTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  exportInfoDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  exportFormatOption: {
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  exportFormatLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  exportFormatRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportFormatRadioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  exportFormatTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  exportFormatDesc: {
    fontSize: 11,
    marginTop: 4,
    lineHeight: 14,
  },
  exportChecklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  exportChecklistText: {
    fontSize: 13,
    fontWeight: '500',
  },
  exportButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 40,
  },
  exportCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exportCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  exportConfirmBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  exportConfirmBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
