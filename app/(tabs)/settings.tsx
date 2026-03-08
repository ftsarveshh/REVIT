import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Switch, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { ChevronRight, Moon, Sun, Bell, Lock, HelpCircle, LogOut } from 'lucide-react-native';

export default function SettingsScreen() {
  const { theme, setAppTheme } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(theme === 'dark');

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

  const SettingItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement 
  }: any) => (
    <TouchableOpacity
      style={[styles.settingItem, { borderBottomColor: currentTheme.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingContent}>
        <Icon size={24} color={currentTheme.accent} />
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

        {/* Display Section */}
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

        {/* Notifications Section */}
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

        {/* Security Section */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            SECURITY & PRIVACY
          </Text>
          <SettingItem
            icon={Lock}
            title="Privacy Policy"
            subtitle="View our privacy policy"
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
          <SettingItem
            icon={HelpCircle}
            title="Help & Support"
            subtitle="Get help with your account"
            rightElement={<ChevronRight size={20} color={currentTheme.secondaryText} />}
          />
        </View>

        {/* Account Section */}
        <View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
            ACCOUNT
          </Text>
          <SettingItem
            icon={LogOut}
            title="Logout"
            subtitle="Sign out of your account"
            onPress={handleLogout}
            rightElement={<ChevronRight size={20} color={currentTheme.accent} />}
          />
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.versionText, { color: currentTheme.secondaryText }]}>
            App Version 1.0.0
          </Text>
        </View>
      </ScrollView>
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
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
  },
  section: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingVertical: 12,
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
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
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 32,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
  },
});
