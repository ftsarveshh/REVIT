# Settings Screen - Developer Quick Reference

## 🎯 Quick Start

### File Locations:
- **Settings Screen**: `app/(tabs)/settings.tsx`
- **Edit Profile Modal**: `app/components/EditProfileModal.tsx`
- **Icons Library**: `lucide-react-native`

---

## 🔌 Adding New Settings Item

### Basic Example:
```typescript
<SettingItem
  icon={IconName}                    // Icon from lucide-react-native
  title="Setting Title"              // Display text
  subtitle="Optional description"    // Secondary text
  onPress={() => handleAction()}     // Action handler
  rightElement={<ChevronRight />}    // Right side element (icon, toggle, etc)
/>
```

### With Toggle Switch:
```typescript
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
```

---

## 🎨 Icons Used in Settings

| Section | Icon | Code |
|---------|------|------|
| Display | Moon/Sun | `Moon` / `Sun` |
| App Integrations | Phone | `AppIcon` (Smartphone) |
| Device Integration | Smartphone | `Smartphone` |
| Units | Zap | `Zap` |
| Currency | DollarSign | `DollarSign` |
| Export | Download | `Download` |
| Notifications | Bell | `Bell` |
| Alerts | AlertCircle | `AlertCircle` |
| Account | Mail/Calendar/Edit | `Mail` / `Calendar` / `Edit3` |
| Appearance | Moon/Sun | `Moon` / `Sun` |
| Grid | Grid | `Grid3` |
| Security | Lock/Help | `Lock` / `HelpCircle` |
| Actions | LogOut/Trash | `LogOut` / `Trash2` |

**Import all icons from**: `lucide-react-native`

---

## 📊 Account Info Display Pattern

For showing static account information:

```typescript
<View style={[styles.accountInfo, { borderBottomColor: currentTheme.border }]}>
  <View style={styles.infoContent}>
    <Mail size={20} color={currentTheme.accent} />
    <View style={styles.infoText}>
      <Text style={[styles.infoLabel, { color: currentTheme.secondaryText }]}>
        Email
      </Text>
      <Text style={[styles.infoValue, { color: currentTheme.text }]}>
        user@example.com
      </Text>
    </View>
  </View>
</View>
```

---

## 🎭 Edit Profile Modal API

### Props:
```typescript
interface EditProfileModalProps {
  visible: boolean;              // Controls modal visibility
  onClose: () => void;          // Called when modal closes
  onSave?: (profile: UserProfileDTO) => void;  // Called on successful save
}
```

### Usage in Settings:
```typescript
// State management
const [editProfileVisible, setEditProfileVisible] = useState(false);

// In render
<EditProfileModal
  visible={editProfileVisible}
  onClose={() => setEditProfileVisible(false)}
  onSave={(profile) => {
    setUserProfile(profile);
    // Additional logic after save
  }}
/>

// In button
<SettingItem
  icon={Edit3}
  title="Edit Profile"
  onPress={() => setEditProfileVisible(true)}
/>
```

---

## 💾 UserProfileDTO Structure

```typescript
interface UserProfileDTO {
  name: string;                          // User's full name
  email: string;                         // User's email
  weight: number;                        // Current weight in kg
  height: number;                        // Height in cm
  age: number;                           // Age in years
  gender: 'male' | 'female' | 'other';  // Gender
  fitnessGoal: 'lose' | 'maintain' | 'gain';  // Weight goal
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
  targetWeight: number;                  // Target weight in kg
  selectedPlan: 'basic' | 'standard' | 'premium' | 'custom';
  joinDate: string;                      // ISO date string
  profileImage?: string;                 // Optional profile picture URL
}
```

---

## 🔐 Theme Colors Reference

```typescript
// Light Theme
{
  background: '#FFFFFF',
  secondaryBackground: '#FFFFFF',
  tertiaryBackground: '#FFFFFF',
  text: '#0D1B2A',
  secondaryText: '#546E7A',
  border: '#F0F0F0',
  card: '#FFFFFF',
  accent: '#FF6B35',
}

// Dark Theme
{
  background: '#0B0E1A',
  secondaryBackground: '#141B2F',
  tertiaryBackground: '#1E2847',
  text: '#F5F7FB',
  secondaryText: '#C5CCE0',
  border: '#2D3F5C',
  card: '#0F1420',
  accent: '#FF6B35',
}
```

---

## 🚀 Extending Settings - Common Patterns

### 1. Add New Section with Toggle:
```typescript
<View style={[styles.section, { borderBottomColor: currentTheme.border }]}>
  <Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>
    YOUR SECTION
  </Text>
  <SettingItem
    icon={YourIcon}
    title="Setting Name"
    rightElement={
      <Switch
        value={yourState}
        onValueChange={setYourState}
        trackColor={{ false: currentTheme.border, true: currentTheme.accent }}
        thumbColor={currentTheme.secondaryText}
      />
    }
  />
</View>
```

### 2. Add New Modal:
1. Create modal component similar to `EditProfileModal.tsx`
2. Add state in Settings screen: `const [showModal, setShowModal] = useState(false)`
3. Add SettingItem with `onPress={() => setShowModal(true)}`
4. Render modal at bottom of Settings screen

### 3. Add API Integration:
```typescript
useEffect(() => {
  if (visible) {
    loadNewData();
  }
}, [visible]);

const loadNewData = async () => {
  try {
    const response = await apiClient.get('/your/endpoint');
    setData(response.data);
  } catch (error) {
    Alert.alert('Error', 'Failed to load data');
  }
};
```

---

## 🔄 Common Patterns - Alerts & Dialogs

### Simple Alert:
```typescript
Alert.alert('Title', 'Message', [
  { text: 'Cancel', style: 'cancel' },
  { text: 'Confirm', style: 'default', onPress: () => {} }
]);
```

### Destructive Action:
```typescript
Alert.alert('Delete Account', 'This cannot be undone', [
  { text: 'Cancel', style: 'cancel' },
  { text: 'Delete', style: 'destructive', onPress: () => {} }
]);
```

---

## 📋 Styling Reusable Classes

```typescript
// Section wrapper
<View style={[styles.section, { borderBottomColor: currentTheme.border }]}>

// Section title
<Text style={[styles.sectionTitle, { color: currentTheme.secondaryText }]}>

// Setting item (auto-handles row layout)
<SettingItem icon={Icon} title="Title" ... />

// Account info display
<View style={[styles.accountInfo, { borderBottomColor: currentTheme.border }]}>
  <View style={styles.infoContent}>
    {/* Content */}
  </View>
</View>
```

---

## 🧪 Testing Settings Integration

### Check Profile Persistence:
```typescript
// In DevTools, access AsyncStorage:
const profile = await AsyncStorage.getItem('userProfile');
console.log(JSON.parse(profile));
```

### Check Theme Application:
- Tap theme toggle
- Verify all colors change immediately
- Restart app - theme should persist

### Check Modal State:
- Open Edit Profile
- Modify fields
- Save - should show success alert
- Check AsyncStorage for updated data
- Close and reopen - data should be populated

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Modal not opening | Check `editProfileVisible` state and `onPress` handler |
| Theme not changing | Verify `THEME_CONFIG` has all required color values |
| Data not persisting | Check `UserProfileRepository` AsyncStorage key |
| Icons not showing | Ensure `lucide-react-native` is installed |
| Form validation failing | Check input value types (string vs number) |

---

## 📚 Related Files to Review

- `providers/AppProvider.tsx` - Theme system
- `repositories/UserProfileRepository.ts` - Profile storage
- `constants/theme.ts` - Theme configuration
- `components/` - Reusable components

---

## 🎯 Next Steps

1. **Backend API Integration**: Replace Alert placeholders with real API calls
2. **Profile Picture**: Add image picker for profile avatar
3. **Notifications**: Implement push notification setup
4. **Data Export**: Add file generation and sharing
5. **Settings Search**: Add search functionality for large settings lists

---

Last Updated: March 10, 2026
