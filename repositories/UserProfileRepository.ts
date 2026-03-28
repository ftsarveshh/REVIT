import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfileDTO {
  name: string;
  email: string;
  weight: number;
  height: number;
  age: number;
  gender: 'male' | 'female' | 'other';
  fitnessGoal: 'lose' | 'maintain' | 'gain';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
  targetWeight: number;
  selectedPlan: 'basic' | 'standard' | 'premium' | 'custom';
  joinDate: string;
  profileImage?: string;
}

/**
 * User profile repository for managing user information.
 */
export class UserProfileRepository {
  private key = 'userProfile';

  async get(): Promise<UserProfileDTO | null> {
    const raw = await AsyncStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : null;
  }

  async save(profile: UserProfileDTO): Promise<void> {
    await AsyncStorage.setItem(this.key, JSON.stringify(profile));
  }
}
