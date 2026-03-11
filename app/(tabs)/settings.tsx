import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity, Alert, Share, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import {
  ChevronRight,
  Moon,
  Sun,
  Bell,
  Lock,
  HelpCircle,
  LogOut,
  Smartphone,
  Wifi,
  Zap,
  DollarSign,
  Download,
  AlertCircle,
  Mail,
  Calendar,
  Edit3,
  Grid,
  Trash2,
  Smartphone as AppIcon,
  ArrowLeft,
  X,
} from 'lucide-react-native';
import EditProfileModal from '@/app/components/EditProfileModal';
import { UserProfileRepository, UserProfileDTO } from '@/repositories/UserProfileRepository';
import { AccountInfoCardProps, SettingItemProps } from '@/types';

export default function SettingsScreen() {
  const { 
    theme, 
    setAppTheme, 
    temperatureUnit,
    distanceUnit,
    weightUnit,
    currencySymbol,
    gridShape,
    setHabitGridShape,
    setAppTemperatureUnit,
    setAppDistanceUnit,
    setAppWeightUnit,
    setAppCurrencySymbol,
  } = useApp();
  const router = useRouter();
  const currentTheme = THEME_CONFIG[theme];
  const profileRepo = new UserProfileRepository();
  
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(theme === 'dark');
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfileDTO | null>(null);
  
  // Modal visibility states
  const [showUnitsModal, setShowUnitsModal] = useState(false);
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [showGridModal, setShowGridModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showAppIntegrationsModal, setShowAppIntegrationsModal] = useState(false);
  const [showDeviceIntegrationModal, setShowDeviceIntegrationModal] = useState(false);
  
  // Local temp states for modal selections (before applying)
  const [tempTemperatureUnit, setTempTemperatureUnit] = useState<'C' | 'F'>(temperatureUnit);
  const [tempDistanceUnit, setTempDistanceUnit] = useState<'km' | 'miles'>(distanceUnit);
  const [tempWeightUnit, setTempWeightUnit] = useState<'kg' | 'lbs'>(weightUnit);
  const [tempCurrencySymbol, setTempCurrencySymbol] = useState<'₹' | '$' | '€' | '¥' | '£'>(currencySymbol);
  const [tempGridShape, setTempGridShape] = useState<'rounded_square' | 'circle'>(gridShape);
  const [exportFormat, setExportFormat] = useState('csv');
  
  const [alertsManagementEnabled, setAlertsManagementEnabled] = useState(true);
  const [connectedAppsCount, setConnectedAppsCount] = useState(0);
  const [connectedDevicesCount, setConnectedDevicesCount] = useState(0);

  // App & Device Integration States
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

  useEffect(() => {
    loadUserProfile();
    updateIntegrationCounts();
  }, []);

  useEffect(() => {
    updateIntegrationCounts();
  }, [appIntegrations, deviceIntegrations]);

  const updateIntegrationCounts = () => {
    const appCount = Object.values(appIntegrations).filter(Boolean).length;
    const deviceCount = Object.values(deviceIntegrations).filter(Boolean).length;
    setConnectedAppsCount(appCount);
    setConnectedDevicesCount(deviceCount);
  };

  const loadUserProfile = async () => {
    try {
      const profile = await profileRepo.get();
      setUserProfile(profile);
    } catch (error) {
      console.error('Failed to load user profile:', error);
      setUserProfile(null);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setAppTheme(newTheme);
    setDarkModeEnabled(newTheme === 'dark');
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: () => {} }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {} }
      ]
    );
  };

  const handleExportData = () => {
    setShowExportModal(true);
  };

  // Get grid shape display text
  const getGridShapeText = () => {
    return gridShape === 'circle' ? '⭕ Circles' : '⬜ Rounded Squares';
  };

  // Get units display text
  const getUnitsDisplayText = () => {
    return `${temperatureUnit}° / ${distanceUnit} / ${weightUnit}`;
  };

  // Get currency symbol with label
  const getCurrencyLabel = (symbol: string) => {
    const currencies: Record<string, string> = {
      '₹': 'Indian Rupee (₹)',
      '$': 'US Dollar ($)',
      '€': 'Euro (€)',
      '¥': 'Chinese Yuan (¥)',
      '£': 'British Pound (£)',
    };
    return currencies[symbol] || symbol;
  };

  const SettingItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement,
    disabled = false,
  }: SettingItemProps) => (
    <TouchableOpacity
      style={[
        styles.settingItemCard,
        { 
          borderColor: currentTheme.border,
          backgroundColor: currentTheme.tertiaryBackground,
        },
        disabled && { opacity: 0.6 }
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={disabled}
    >
      <View style={styles.settingContent}>
        <Icon size={24} color={disabled ? currentTheme.secondaryText : currentTheme.accent} />
        <View style={styles.settingText}>
          <Text style={[styles.settingTitle, { color: currentTheme.text }]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.settingSubtitle, { color: currentTheme.secondaryText }]}>
              {subtitle}
            </Text>
          )}
        </View>
      </View>
      {rightElement}
    </TouchableOpacity>
  );

  const AccountInfoCard = ({ icon: IconComponent, label, value }: AccountInfoCardProps) => (
    <View
      style={[
        styles.accountInfoCard,
        {
          borderColor: currentTheme.border,
          backgroundColor: currentTheme.tertiaryBackground,
        },
      ]}
    >
      <View style={styles.infoContent}>
        <IconComponent size={20} color={currentTheme.accent} />
        <View style={styles.infoText}>
          <Text style={[styles.infoLabel, { color: currentTheme.secondaryText }]}>
            {label}
          </Text>
          <Text style={[styles.infoValue, { color: currentTheme.text }]}>
            {value}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: currentTheme.secondaryBackground }
      ]}
      edges={['top', 'bottom']}
    >
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: currentTheme.text }]}>
            Settings
          </Text>
        </View>

        {/* DISPLAY SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            DISPLAY
          </Text>
          <SettingItem
            icon={darkModeEnabled ? Moon : Sun}
            title={darkModeEnabled ? 'Dark Mode' : 'Light Mode'}
            subtitle="Switch theme"
            onPress={toggleTheme}
            rightElement={
              <Switch
                value={darkModeEnabled}
                onValueChange={toggleTheme}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent }}
                thumbColor={currentTheme.secondaryText}
              />
            }
          />
        </View>

        {/* APP INTEGRATIONS SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            APP INTEGRATIONS
          </Text>
          <SettingItem
            icon={AppIcon}
            title="Connected Apps"
            subtitle={connectedAppsCount > 0 ? `${connectedAppsCount} app${connectedAppsCount > 1 ? 's' : ''} connected` : 'Connect external apps'}
            onPress={() => setShowAppIntegrationsModal(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* DEVICE INTEGRATION SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            DEVICE INTEGRATION
          </Text>
          <SettingItem
            icon={Smartphone}
            title="Connected Devices"
            subtitle={connectedDevicesCount > 0 ? `${connectedDevicesCount} device${connectedDevicesCount > 1 ? 's' : ''} connected` : 'Connect wearables'}
            onPress={() => setShowDeviceIntegrationModal(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* UNITS & MEASUREMENTS SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            UNITS & MEASUREMENTS
          </Text>
          <SettingItem
            icon={Zap}
            title={`${getUnitsDisplayText()}`}
            subtitle={temperatureUnit === 'C' && distanceUnit === 'km' && weightUnit === 'kg' ? 'Metric units' : 'Imperial units'}
            onPress={() => setShowUnitsModal(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* CURRENCY SETTINGS SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            CURRENCY SETTINGS
          </Text>
          <SettingItem
            icon={DollarSign}
            title={`${currencySymbol} Currency`}
            subtitle={getCurrencyLabel(currencySymbol)}
            onPress={() => setShowCurrencyModal(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* ACCOUNT ACTIONS SECTION - Export Format */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            EXPORT DATA
          </Text>
          <SettingItem
            icon={Download}
            title="Export Habits & Financial Data"
            subtitle={`Format: ${exportFormat.toUpperCase()}`}
            onPress={handleExportData}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* NOTIFICATIONS Section */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            NOTIFICATIONS
          </Text>
          <SettingItem
            icon={Bell}
            title="Push Notifications"
            subtitle="Enable notifications"
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent }}
                thumbColor={currentTheme.secondaryText}
              />
            }
          />
        </View>

        {/* NOTIFICATIONS & REMINDERS SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            NOTIFICATIONS & REMINDERS
          </Text>
          <SettingItem
            icon={AlertCircle}
            title="Manage Alerts"
            subtitle="Configure reminder times"
            onPress={() => Alert.alert('Manage Alerts', 'Set custom notification and reminder options')}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* ACCOUNT SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            ACCOUNT
          </Text>
          
          {/* Email Card */}
          <AccountInfoCard
            icon={Mail}
            label="Email"
            value={userProfile?.email || 'john.doe@example.com'}
          />

          {/* Member Since Card */}
          <AccountInfoCard
            icon={Calendar}
            label="Member Since"
            value={userProfile?.joinDate || '1 January 2026'}
          />

          {/* Edit Profile Button */}
          <SettingItem
            icon={Edit3}
            title="Edit Profile"
            subtitle="Update personal information"
            onPress={() => setEditProfileVisible(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* HABIT GRID VIEW SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            HABIT GRID VIEW
          </Text>
          <SettingItem
            icon={Grid}
            title={`Grid Shape: ${getGridShapeText()}`}
            subtitle="Customize habit display"
            onPress={() => setShowGridModal(true)}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* SECURITY & PRIVACY SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            SECURITY & PRIVACY
          </Text>
          <SettingItem
            icon={Lock}
            title="Privacy Policy"
            subtitle="View our privacy policy"
            onPress={() => Alert.alert('Privacy Policy', 'Read our complete privacy and data protection policy')}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
          <SettingItem
            icon={HelpCircle}
            title="Help & Support"
            subtitle="Get help with your account"
            onPress={() => Alert.alert('Help & Support', 'Access our support resources and FAQs')}
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* ACCOUNT ACTIONS SECTION */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            ACCOUNT ACTIONS
          </Text>
          <SettingItem
            icon={LogOut}
            title="Logout"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            rightElement={<ChevronRight size={20} color={currentTheme.accent} />}
          />
          <SettingItem
            icon={Trash2}
            title="Delete Account"
            subtitle="Permanently delete your account"
            onPress={handleDeleteAccount}
            rightElement={<ChevronRight size={20} color="#FF6B6B" />}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.versionText, { color: currentTheme.secondaryText }]}>
            App Version 1.0.0
          </Text>
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={editProfileVisible}
        onClose={() => setEditProfileVisible(false)}
        onSave={(profile) => {
          setUserProfile(profile);
          loadUserProfile();
        }}
      />

      {/* Units & Measurements Modal */}
      <Modal
        visible={showUnitsModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowUnitsModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Units & Measurements</Text>
              <TouchableOpacity onPress={() => setShowUnitsModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Temperature */}
              <Text style={[styles.unitSectionLabel, { color: currentTheme.accent }]}>Temperature</Text>
              <View style={styles.unitButtonGroup}>
                {['C', 'F'].map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.unitButton,
                      {
                        backgroundColor: tempTemperatureUnit === unit ? currentTheme.accent : currentTheme.tertiaryBackground,
                        borderColor: currentTheme.border,
                      },
                    ]}
                    onPress={() => setTempTemperatureUnit(unit as 'C' | 'F')}
                  >
                    <Text
                      style={{
                        color: tempTemperatureUnit === unit ? '#FFFFFF' : currentTheme.text,
                        fontWeight: '600',
                        fontSize: 16,
                      }}
                    >
                      {unit}°
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Distance */}
              <Text style={[styles.unitSectionLabel, { color: currentTheme.accent, marginTop: 20 }]}>Distance</Text>
              <View style={styles.unitButtonGroup}>
                {['km', 'miles'].map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.unitButton,
                      {
                        backgroundColor: tempDistanceUnit === unit ? currentTheme.accent : currentTheme.tertiaryBackground,
                        borderColor: currentTheme.border,
                      },
                    ]}
                    onPress={() => setTempDistanceUnit(unit as 'km' | 'miles')}
                  >
                    <Text
                      style={{
                        color: tempDistanceUnit === unit ? '#FFFFFF' : currentTheme.text,
                        fontWeight: '600',
                        fontSize: 16,
                      }}
                    >
                      {unit}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Weight */}
              <Text style={[styles.unitSectionLabel, { color: currentTheme.accent, marginTop: 20 }]}>Weight</Text>
              <View style={styles.unitButtonGroup}>
                {['kg', 'lbs'].map((unit) => (
                  <TouchableOpacity
                    key={unit}
                    style={[
                      styles.unitButton,
                      {
                        backgroundColor: tempWeightUnit === unit ? currentTheme.accent : currentTheme.tertiaryBackground,
                        borderColor: currentTheme.border,
                      },
                    ]}
                    onPress={() => setTempWeightUnit(unit as 'kg' | 'lbs')}
                  >
                    <Text
                      style={{
                        color: tempWeightUnit === unit ? '#FFFFFF' : currentTheme.text,
                        fontWeight: '600',
                        fontSize: 16,
                      }}
                    >
                      {unit}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Apply Settings Button */}
              <TouchableOpacity
                style={[
                  styles.applyButton,
                  {
                    backgroundColor: currentTheme.accent,
                    marginVertical: 32,
                    marginHorizontal: 16,
                  },
                ]}
                onPress={async () => {
                  try {
                    await setAppTemperatureUnit(tempTemperatureUnit);
                    await setAppDistanceUnit(tempDistanceUnit);
                    await setAppWeightUnit(tempWeightUnit);
                    setShowUnitsModal(false);
                  } catch (error) {
                    console.error('Failed to update units settings:', error);
                    Alert.alert('Error', 'Failed to update settings. Please try again.');
                  }
                }}
              >
                <Text style={styles.applyButtonText}>Apply Settings</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Currency Modal */}
      <Modal
        visible={showCurrencyModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCurrencyModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Select Currency</Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {(['₹', '$', '€', '¥', '£'] as const).map((currency) => (
                <TouchableOpacity
                  key={currency}
                  style={[
                    styles.optionItem,
                    {
                      backgroundColor: tempCurrencySymbol === currency ? currentTheme.accent + '20' : 'transparent',
                      borderColor: tempCurrencySymbol === currency ? currentTheme.accent : currentTheme.border,
                    },
                  ]}
                  onPress={() => setTempCurrencySymbol(currency)}
                >
                  <View style={styles.optionContent}>
                    <Text style={[styles.optionCurrency, { color: currentTheme.accent }]}>{currency}</Text>
                    <View>
                      <Text style={[styles.optionLabel, { color: currentTheme.text, fontWeight: tempCurrencySymbol === currency ? '600' : '500' }]}>
                        {getCurrencyLabel(currency)}
                      </Text>
                    </View>
                  </View>
                  {tempCurrencySymbol === currency && (
                    <View style={[styles.checkmark, { backgroundColor: currentTheme.accent }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
              
              <TouchableOpacity
                style={[
                  styles.applyButton,
                  {
                    backgroundColor: currentTheme.accent,
                    marginVertical: 32,
                    marginHorizontal: 16,
                  },
                ]}
                onPress={async () => {
                  try {
                    await setAppCurrencySymbol(tempCurrencySymbol);
                    setShowCurrencyModal(false);
                  } catch (error) {
                    console.error('Failed to update currency setting:', error);
                    Alert.alert('Error', 'Failed to update currency. Please try again.');
                  }
                }}
              >
                <Text style={styles.applyButtonText}>Apply Currency</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Grid Shape Modal */}
      <Modal
        visible={showGridModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowGridModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Habit Grid Shape</Text>
              <TouchableOpacity onPress={() => setShowGridModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {[
                { id: 'rounded_square', icon: '⬜', label: 'Rounded Squares', description: 'Rounded square habit grid cells' },
                { id: 'circle', icon: '⭕', label: 'Circles', description: 'Circular habit grid cells' },
              ].map((shape) => (
                <TouchableOpacity
                  key={shape.id}
                  style={[
                    styles.optionItem,
                    {
                      backgroundColor: tempGridShape === shape.id ? currentTheme.accent + '20' : 'transparent',
                      borderColor: tempGridShape === shape.id ? currentTheme.accent : currentTheme.border,
                    },
                  ]}
                  onPress={() => setTempGridShape(shape.id as 'rounded_square' | 'circle')}
                >
                  <View style={styles.optionContent}>
                    <Text style={[styles.gridShapeIcon, { fontSize: 32, marginRight: 12 }]}>{shape.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionLabel, { color: currentTheme.text, fontWeight: tempGridShape === shape.id ? '600' : '500' }]}>
                        {shape.label}
                      </Text>
                      <Text style={[styles.optionDescription, { color: currentTheme.secondaryText }]}>{shape.description}</Text>
                    </View>
                  </View>
                  {tempGridShape === shape.id && (
                    <View style={[styles.checkmark, { backgroundColor: currentTheme.accent }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
              
              <TouchableOpacity
                style={[
                  styles.applyButton,
                  {
                    backgroundColor: currentTheme.accent,
                    marginVertical: 32,
                    marginHorizontal: 16,
                  },
                ]}
                onPress={async () => {
                  try {
                    await setHabitGridShape(tempGridShape);
                    setShowGridModal(false);
                  } catch (error) {
                    console.error('Failed to update grid shape:', error);
                    Alert.alert('Error', 'Failed to update grid shape. Please try again.');
                  }
                }}
              >
                <Text style={styles.applyButtonText}>Apply Shape</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Export Format Modal */}
      <Modal
        visible={showExportModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowExportModal(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={[styles.modalHeader, { borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Export Data Format</Text>
              <TouchableOpacity onPress={() => setShowExportModal(false)}>
                <X size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {[
                { id: 'csv', label: 'CSV Format', description: 'Compatible with Excel, Google Sheets, or spreadsheet apps', icon: '📊' },
                { id: 'json', label: 'JSON Format', description: 'Raw data format for developers and advanced users', icon: '{ }' },
              ].map((format) => (
                <TouchableOpacity
                  key={format.id}
                  style={[
                    styles.optionItem,
                    {
                      backgroundColor: exportFormat === format.id ? currentTheme.accent + '20' : 'transparent',
                      borderColor: exportFormat === format.id ? currentTheme.accent : currentTheme.border,
                    },
                  ]}
                  onPress={() => setExportFormat(format.id as 'csv' | 'json')}
                >
                  <View style={styles.optionContent}>
                    <Text style={[styles.gridShapeIcon, { fontSize: 28, marginRight: 12 }]}>{format.icon}</Text>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.optionLabel, { color: currentTheme.text, fontWeight: exportFormat === format.id ? '600' : '500' }]}>
                        {format.label}
                      </Text>
                      <Text style={[styles.optionDescription, { color: currentTheme.secondaryText }]}>{format.description}</Text>
                    </View>
                  </View>
                  {exportFormat === format.id && (
                    <View style={[styles.checkmark, { backgroundColor: currentTheme.accent }]}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[
                  styles.applyButton,
                  {
                    backgroundColor: currentTheme.accent,
                    marginVertical: 32,
                    marginHorizontal: 16,
                  },
                ]}
                onPress={() => {
                  // Trigger export logic here
                  Alert.alert('Success', `Your data will be exported as ${exportFormat.toUpperCase()}`);
                  setShowExportModal(false);
                }}
              >
                <Text style={styles.applyButtonText}>Export Now</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* App Integrations Modal */}
      <Modal
        visible={showAppIntegrationsModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowAppIntegrationsModal(false)}
      >
        <View style={[{ backgroundColor: currentTheme.background, flex: 1 }]}>
          <View style={[{ backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border, borderBottomWidth: 1, paddingTop: 12, paddingBottom: 12, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
            <TouchableOpacity onPress={() => setShowAppIntegrationsModal(false)}>
              <Text style={[{ color: currentTheme.accent, fontSize: 16, fontWeight: '500' }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[{ color: currentTheme.text, fontSize: 18, fontWeight: '600' }]}>App Integrations</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView>
            {/* Strava */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Strava</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Sync running and cycling activities</Text>
              </View>
              <Switch 
                value={appIntegrations.strava}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, strava: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.strava ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Google Fit */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Google Fit</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Import steps and health metrics</Text>
              </View>
              <Switch 
                value={appIntegrations.googleFit}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, googleFit: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.googleFit ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Apple Health */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Apple Health</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Sync health data from Apple Health</Text>
              </View>
              <Switch 
                value={appIntegrations.appleHealth}
                onValueChange={(value) => setAppIntegrations({...appIntegrations, appleHealth: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={appIntegrations.appleHealth ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Fitbit */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Fitbit</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Connect your Fitbit account</Text>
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
        visible={showDeviceIntegrationModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowDeviceIntegrationModal(false)}
      >
        <View style={[{ backgroundColor: currentTheme.background, flex: 1 }]}>
          <View style={[{ backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border, borderBottomWidth: 1, paddingTop: 12, paddingBottom: 12, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
            <TouchableOpacity onPress={() => setShowDeviceIntegrationModal(false)}>
              <Text style={[{ color: currentTheme.accent, fontSize: 16, fontWeight: '500' }]}>← Back</Text>
            </TouchableOpacity>
            <Text style={[{ color: currentTheme.text, fontSize: 18, fontWeight: '600' }]}>Device Integration</Text>
            <View style={{ width: 50 }} />
          </View>

          <ScrollView>
            {/* Fitbit Device */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Fitbit</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Sync with Fitbit tracker or smartwatch</Text>
              </View>
              <Switch 
                value={deviceIntegrations.fitbit}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, fitbit: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.fitbit ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Apple Watch */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Apple Watch</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Connect Apple Watch for real-time tracking</Text>
              </View>
              <Switch 
                value={deviceIntegrations.applWatch}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, applWatch: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.applWatch ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Garmin */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: currentTheme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Garmin</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Sync with Garmin wearables</Text>
              </View>
              <Switch 
                value={deviceIntegrations.garmin}
                onValueChange={(value) => setDeviceIntegrations({...deviceIntegrations, garmin: value})}
                trackColor={{ false: currentTheme.border, true: currentTheme.accent + '60' }}
                thumbColor={deviceIntegrations.garmin ? currentTheme.accent : currentTheme.tertiaryBackground}
              />
            </View>

            {/* Samsung Galaxy */}
            <View style={[{ paddingHorizontal: 16, paddingVertical: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <View>
                <Text style={[{ color: currentTheme.text, fontSize: 16, fontWeight: '500', marginBottom: 4 }]}>Samsung Galaxy</Text>
                <Text style={[{ color: currentTheme.secondaryText, fontSize: 13 }]}>Connect Galaxy Watch and wearables</Text>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
  },
  section: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 0,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    paddingVertical: 12,
    paddingHorizontal: 0,
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  settingItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  accountInfoCard: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  infoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoText: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 32,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 0,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  unitSectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  unitButtonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  optionDescription: {
    fontSize: 12,
    marginTop: 4,
  },
  optionCurrency: {
    fontSize: 20,
    fontWeight: '700',
    marginRight: 16,
  },
  gridShapeIcon: {
    marginRight: 12,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  applyButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
