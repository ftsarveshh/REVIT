import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  Alert,
} from 'react-native';
import { X, Save } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { UserProfileRepository, UserProfileDTO } from '@/repositories/UserProfileRepository';
import { InputFieldProps, SelectFieldProps, GoalButtonSelectorProps } from '@/types';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onSave?: (profile: UserProfileDTO) => void;
}

export default function EditProfileModal({ visible, onClose, onSave }: EditProfileModalProps) {
  const { theme, weightUnit } = useApp();
  const currentTheme = THEME_CONFIG[theme];
  const profileRepo = new UserProfileRepository();

  const [profile, setProfile] = useState<UserProfileDTO>({
    name: 'John Doe',
    email: 'john.doe@example.com',
    weight: 70,
    height: 175,
    age: 30,
    gender: 'male',
    targetWeight: 72,
    fitnessGoal: 'maintain',
    activityLevel: 'veryActive',
    selectedPlan: 'standard',
    joinDate: new Date().toISOString().split('T')[0],
  });

  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showActivityLevelPicker, setShowActivityLevelPicker] = useState(false);
  const [showPlanPicker, setShowPlanPicker] = useState(false);

  useEffect(() => {
    if (visible) {
      loadProfile();
    }
  }, [visible]);

  const loadProfile = async () => {
    const savedProfile = await profileRepo.get();
    if (savedProfile) {
      setProfile(savedProfile);
    }
  };

  const handleSave = async () => {
    // Validate name
    if (!profile.name || !profile.name.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    // Validate email format
    if (!profile.email || !profile.email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profile.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    // Validate age
    const age = parseInt(profile.age?.toString() || '0', 10);
    if (isNaN(age) || age < 1 || age > 150) {
      Alert.alert('Error', 'Age must be between 1 and 150');
      return;
    }

    // Validate weight
    const weight = parseFloat(profile.weight?.toString() || '0');
    if (isNaN(weight) || weight < 20 || weight > 500) {
      Alert.alert('Error', 'Weight must be between 20 and 500 kg');
      return;
    }

    // Validate height
    const height = parseFloat(profile.height?.toString() || '0');
    if (isNaN(height) || height < 100 || height > 250) {
      Alert.alert('Error', 'Height must be between 100 and 250 cm');
      return;
    }

    // Validate target weight
    const targetWeight = parseFloat(profile.targetWeight?.toString() || '0');
    if (isNaN(targetWeight) || targetWeight < 20 || targetWeight > 500) {
      Alert.alert('Error', 'Target weight must be between 20 and 500 kg');
      return;
    }

    // Validate gender
    if (!profile.gender || !['male', 'female', 'other'].includes(profile.gender.toLowerCase())) {
      Alert.alert('Error', 'Please select a valid gender');
      return;
    }

    // Validate fitness goal
    if (!profile.fitnessGoal || !['lose', 'gain', 'maintain'].includes(profile.fitnessGoal.toLowerCase())) {
      Alert.alert('Error', 'Please select a valid fitness goal');
      return;
    }

    // Validate activity level
    if (!profile.activityLevel || !['sedentary', 'light', 'moderate', 'active', 'veryActive'].includes(profile.activityLevel.toLowerCase())) {
      Alert.alert('Error', 'Please select a valid activity level');
      return;
    }

    try {
      await profileRepo.save(profile);
      onSave?.(profile);
      Alert.alert('Success', 'Profile updated successfully');
      onClose();
    } catch (error) {
      console.error('Profile save error:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    }
  };

  const updateProfile = (field: keyof UserProfileDTO, value: any) => {
    setProfile(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const InputField = ({ label, value, onChange, keyboardType = 'default', editable = true }: InputFieldProps) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.label, { color: currentTheme.secondaryText }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: currentTheme.tertiaryBackground,
            color: currentTheme.text,
            borderColor: currentTheme.border,
          },
        ]}
        value={String(value)}
        onChangeText={onChange}
        keyboardType={keyboardType}
        editable={editable}
        placeholderTextColor={currentTheme.secondaryText}
      />
    </View>
  );

  const GoalButtonSelector = ({ value, onChange }: GoalButtonSelectorProps) => (
    <View style={styles.goalButtonContainer}>
      <TouchableOpacity
        style={[
          styles.goalButton,
          value === 'lose' && { backgroundColor: currentTheme.accent, borderColor: currentTheme.accent },
          value !== 'lose' && { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border },
        ]}
        onPress={() => onChange('lose')}
      >
        <Text
          style={[
            styles.goalButtonText,
            {
              color: value === 'lose' ? '#FFFFFF' : currentTheme.text,
              fontWeight: value === 'lose' ? '600' : '500',
            },
          ]}
        >
          ↓ Lose
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.goalButton,
          value === 'maintain' && { backgroundColor: currentTheme.accent, borderColor: currentTheme.accent },
          value !== 'maintain' && { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border },
        ]}
        onPress={() => onChange('maintain')}
      >
        <Text
          style={[
            styles.goalButtonText,
            {
              color: value === 'maintain' ? '#FFFFFF' : currentTheme.text,
              fontWeight: value === 'maintain' ? '600' : '500',
            },
          ]}
        >
          → Maintain
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.goalButton,
          value === 'gain' && { backgroundColor: currentTheme.accent, borderColor: currentTheme.accent },
          value !== 'gain' && { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border },
        ]}
        onPress={() => onChange('gain')}
      >
        <Text
          style={[
            styles.goalButtonText,
            {
              color: value === 'gain' ? '#FFFFFF' : currentTheme.text,
              fontWeight: value === 'gain' ? '600' : '500',
            },
          ]}
        >
          ↑ Gain
        </Text>
      </TouchableOpacity>
    </View>
  );

  const SelectField = ({ label, value, onChange, options }: SelectFieldProps) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.label, { color: currentTheme.secondaryText }]}>{label}</Text>
      <TouchableOpacity
        style={[
          styles.selectButton,
          {
            backgroundColor: currentTheme.tertiaryBackground,
            borderColor: currentTheme.border,
          },
        ]}
        onPress={() => {
          if (label === 'Gender') setShowGenderPicker(!showGenderPicker);
          if (label === 'Activity Level') setShowActivityLevelPicker(!showActivityLevelPicker);
          if (label === 'Plan') setShowPlanPicker(!showPlanPicker);
        }}
      >
        <Text style={[styles.selectValue, { color: currentTheme.text }]}>
          {(options as Array<{ label: string; value: string }>).find((o) => o.value === value)?.label || value}
        </Text>
      </TouchableOpacity>
      {((label === 'Gender' && showGenderPicker) || (label === 'Activity Level' && showActivityLevelPicker) || (label === 'Plan' && showPlanPicker)) && (
        <View
          style={[
            styles.pickerContainer,
            { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border },
          ]}
        >
          {options.map((option: any) => (
            <TouchableOpacity
              key={option.value}
              style={[styles.pickerOption, { borderBottomColor: currentTheme.border }]}
              onPress={() => {
                onChange(option.value);
                if (label === 'Gender') setShowGenderPicker(false);
                if (label === 'Activity Level') setShowActivityLevelPicker(false);
                if (label === 'Plan') setShowPlanPicker(false);
              }}
            >
              <Text
                style={[
                  styles.pickerOptionText,
                  {
                    color: value === option.value ? currentTheme.accent : currentTheme.text,
                    fontWeight: value === option.value ? '600' : '400',
                  },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView
        style={[
          styles.container,
          { backgroundColor: currentTheme.secondaryBackground },
        ]}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            { borderBottomColor: currentTheme.border },
          ]}
        >
          <TouchableOpacity onPress={onClose}>
            <X size={24} color={currentTheme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: currentTheme.text }]}>
            Edit Profile
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
          {/* Personal Information */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.accent }]}>
              Personal Information
            </Text>
            <InputField
              label="Full Name"
              value={profile.name}
              onChange={(text: string) => updateProfile('name', text)}
            />
            <InputField
              label="Email"
              value={profile.email}
              onChange={(text: string) => updateProfile('email', text)}
              keyboardType="email-address"
            />
          </View>

          {/* Physical Metrics */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.accent }]}>
              Physical Metrics
            </Text>
            <View style={styles.rowContainer}>
              <View style={styles.halfInput}>
                <InputField
                  label={`Weight (${weightUnit})`}
                  value={profile.weight}
                  onChange={(text: string) => updateProfile('weight', parseInt(text) || 0)}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={styles.halfInput}>
                <InputField
                  label="Height (cm)"
                  value={profile.height}
                  onChange={(text: string) => updateProfile('height', parseInt(text) || 0)}
                  keyboardType="number-pad"
                />
              </View>
            </View>
            <View style={styles.rowContainer}>
              <View style={styles.halfInput}>
                <InputField
                  label="Age"
                  value={profile.age}
                  onChange={(text: string) => updateProfile('age', parseInt(text) || 0)}
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.halfInput}>
                <SelectField
                  label="Gender"
                  value={profile.gender}
                  onChange={(value: string) => updateProfile('gender', value)}
                  options={[
                    { label: 'Male', value: 'male' },
                    { label: 'Female', value: 'female' },
                    { label: 'Other', value: 'other' },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* Target Weight & Goals */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.accent }]}>
              Fitness Goals
            </Text>
            <InputField
              label={`Target Weight (${weightUnit})`}
              value={profile.targetWeight}
              onChange={(text: string) => updateProfile('targetWeight', parseInt(text) || 0)}
              keyboardType="decimal-pad"
            />
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: currentTheme.secondaryText }]}>Goal</Text>
              <GoalButtonSelector
                value={profile.fitnessGoal}
                onChange={(value: string) => updateProfile('fitnessGoal', value)}
              />
            </View>
            <SelectField
              label="Activity Level"
              value={profile.activityLevel}
              onChange={(value: string) => updateProfile('activityLevel', value)}
              options={[
                { label: 'Sedentary', value: 'sedentary' },
                { label: 'Light Activity', value: 'light' },
                { label: 'Moderate Activity', value: 'moderate' },
                { label: 'Active', value: 'active' },
                { label: 'Very Active', value: 'veryActive' },
              ]}
            />
          </View>

          {/* Membership Info */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.accent }]}>
              Membership
            </Text>
            <InputField
              label="Member Since"
              value={profile.joinDate}
              onChange={() => {}}
              editable={false}
            />
            <SelectField
              label="Plan"
              value={profile.selectedPlan}
              onChange={(value: string) => updateProfile('selectedPlan', value)}
              options={[
                { label: 'Basic', value: 'basic' },
                { label: 'Standard', value: 'standard' },
                { label: 'Premium', value: 'premium' },
                { label: 'Custom', value: 'custom' },
              ]}
            />
          </View>

          <View style={styles.spacer} />
        </ScrollView>

        {/* Save Button */}
        <View
          style={[
            styles.footer,
            { borderTopColor: currentTheme.border },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: currentTheme.accent },
            ]}
            onPress={handleSave}
          >
            <Save size={20} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  selectButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  selectValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  pickerContainer: {
    borderRadius: 8,
    marginTop: 8,
    maxHeight: 300,
    borderWidth: 1,
  },
  pickerOption: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  pickerOptionText: {
    fontSize: 15,
  },
  goalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  goalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalButtonText: {
    fontSize: 15,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 1,
    marginRight: 8,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 14,
    gap: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  spacer: {
    height: 32,
  },
});
