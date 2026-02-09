/**
 * Advanced Health & Fitness Calculation Utilities
 * Comprehensive calculations for BMI, BMR, TDEE, macronutrients, and fitness goals
 */

export interface HealthMetrics {
  bmi: {
    value: number;
    category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese';
    color: string;
  };
  bmr: number; // Basal Metabolic Rate
  tdee: number; // Total Daily Energy Expenditure
  dailyCalories: number; // Target daily calories based on goal
  weightToLose: number;
  weeksToGoal: number;
  calorieDeficit: number;
}

export interface MacroNutrients {
  protein: { grams: number; calories: number; percentage: number };
  carbs: { grams: number; calories: number; percentage: number };
  fat: { grams: number; calories: number; percentage: number };
}

export interface PlanDetails {
  name: string;
  description: string;
  features: string[];
  calorieAdjustment: number;
  recommendedMacroRatio: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

const PLAN_DETAILS: Record<string, PlanDetails> = {
  basic: {
    name: 'Basic Plan',
    description: 'Essential tracking for beginners',
    features: [
      'Daily calorie tracking',
      'Basic weight progress',
      'Weekly statistics',
      'Goal setting',
    ],
    calorieAdjustment: 0,
    recommendedMacroRatio: { protein: 30, carbs: 45, fat: 25 },
  },
  standard: {
    name: 'Standard Plan',
    description: 'Comprehensive health tracking',
    features: [
      'Advanced calorie tracking',
      'Macro optimization',
      'Weekly meal plans',
      'Progress analytics',
      'Habit integration',
    ],
    calorieAdjustment: 0,
    recommendedMacroRatio: { protein: 35, carbs: 40, fat: 25 },
  },
  premium: {
    name: 'Premium Plan',
    description: 'Complete fitness transformation',
    features: [
      'AI-powered recommendations',
      'Personalized meal plans',
      'Advanced body metrics',
      'Weekly coaching insights',
      'Priority support',
      'Custom fitness goals',
    ],
    calorieAdjustment: 0,
    recommendedMacroRatio: { protein: 40, carbs: 35, fat: 25 },
  },
  custom: {
    name: 'Custom Plan',
    description: 'Tailored to your needs',
    features: [
      'Complete customization',
      'Personal trainer access',
      'Nutritionist consultation',
      'Advanced body composition',
      '24/7 support',
      'Lifetime access',
    ],
    calorieAdjustment: 0,
    recommendedMacroRatio: { protein: 35, carbs: 40, fat: 25 },
  },
};

/**
 * Calculate BMI (Body Mass Index)
 * BMI = weight (kg) / height (m)²
 */
export const calculateBMI = (weight: number, height: number): number => {
  // Validate inputs
  if (!weight || !height || weight <= 0 || height <= 0 || !isFinite(weight) || !isFinite(height)) {
    console.warn('Invalid BMI input - weight:', weight, 'height:', height);
    return 0;
  }
  
  try {
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    
    if (!isFinite(bmi) || isNaN(bmi)) {
      console.warn('BMI calculation resulted in invalid value');
      return 0;
    }
    
    return bmi;
  } catch (error) {
    console.error('Error calculating BMI:', error);
    return 0;
  }
};

/**
 * Get BMI category and health color
 */
export const getBMICategory = (
  bmi: number
): { category: 'Underweight' | 'Normal' | 'Overweight' | 'Obese'; color: string } => {
  // Validate input
  if (!isFinite(bmi) || isNaN(bmi)) {
    return { category: 'Normal', color: '#10B981' }; // Default fallback
  }
  
  if (bmi < 18.5) {
    return { category: 'Underweight', color: '#3B82F6' }; // Blue
  } else if (bmi < 25) {
    return { category: 'Normal', color: '#10B981' }; // Green
  } else if (bmi < 30) {
    return { category: 'Overweight', color: '#F59E0B' }; // Amber
  } else {
    return { category: 'Obese', color: '#EF4444' }; // Red
  }
};

/**
 * Calculate BMR using Mifflin-St Jeor Equation (most accurate for average person)
 * More accurate than the old Harris-Benedict equation
 * 
 * For men: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
 * For women: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) - 161
 */
export const calculateBMR = (
  weight: number,
  height: number,
  age: number,
  gender: 'male' | 'female' | 'other'
): number => {
  // Validate inputs
  if (!weight || !height || !age || weight <= 0 || height <= 0 || age <= 0 || !isFinite(weight) || !isFinite(height) || !isFinite(age)) {
    console.warn('Invalid BMR input - weight:', weight, 'height:', height, 'age:', age);
    return 1600; // Return reasonable fallback BMR
  }
  
  try {
    const baseBMR = 10 * weight + 6.25 * height - 5 * age;

    let bmr: number;
    if (gender === 'male') {
      bmr = baseBMR + 5;
    } else if (gender === 'female') {
      bmr = baseBMR - 161;
    } else {
      // For 'other', use average
      bmr = baseBMR - 78;
    }
    
    if (!isFinite(bmr) || isNaN(bmr) || bmr <= 0) {
      console.warn('BMR calculation resulted in invalid value');
      return 1600;
    }
    
    return bmr;
  } catch (error) {
    console.error('Error calculating BMR:', error);
    return 1600;
  }
};

/**
 * Calculate TDEE (Total Daily Energy Expenditure)
 * TDEE = BMR × Activity Multiplier
 */
export const calculateTDEE = (
  bmr: number,
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'
): number => {
  // Validate input
  if (!bmr || bmr <= 0 || !isFinite(bmr)) {
    console.warn('Invalid TDEE input - bmr:', bmr);
    return 2480; // Return reasonable fallback TDEE
  }
  
  try {
    const multiplier = ACTIVITY_MULTIPLIERS[activityLevel] || 1.55;
    const tdee = bmr * multiplier;
    
    if (!isFinite(tdee) || isNaN(tdee) || tdee <= 0) {
      console.warn('TDEE calculation resulted in invalid value');
      return 2480;
    }
    
    return tdee;
  } catch (error) {
    console.error('Error calculating TDEE:', error);
    return 2480;
  }
};

/**
 * Calculate daily calorie target based on fitness goal
 * - Lose weight: TDEE - 500 (0.5 kg loss per week)
 * - Maintain: TDEE
 * - Gain weight: TDEE + 500 (0.5 kg gain per week)
 */
export const calculateDailyCalorieTarget = (
  tdee: number,
  fitnessGoal: 'lose' | 'maintain' | 'gain',
  plan?: 'basic' | 'standard' | 'premium' | 'custom'
): number => {
  let target = tdee;

  if (fitnessGoal === 'lose') {
    target = tdee - 500;
  } else if (fitnessGoal === 'gain') {
    target = tdee + 500;
  }

  // Apply plan-based adjustments if provided
  if (plan && PLAN_DETAILS[plan]) {
    target += PLAN_DETAILS[plan].calorieAdjustment;
  }

  return Math.round(target);
};

/**
 * Calculate macronutrients (Protein, Carbs, Fat) based on total calories and fitness goal
 * Different ratios for different goals:
 * - Weight Loss: Higher protein to preserve muscle, lower carbs
 * - Maintenance: Balanced macros
 * - Muscle Gain: Higher protein for muscle building
 */
export const calculateMacronutrients = (
  totalCalories: number,
  fitnessGoal: 'lose' | 'maintain' | 'gain' = 'maintain'
): MacroNutrients => {
  let proteinPercent: number;
  let carbsPercent: number;
  let fatPercent: number;

  if (fitnessGoal === 'lose') {
    // Higher protein, lower carbs for weight loss
    proteinPercent = 40;
    carbsPercent = 35;
    fatPercent = 25;
  } else if (fitnessGoal === 'gain') {
    // Higher carbs and protein for muscle gain
    proteinPercent = 35;
    carbsPercent = 45;
    fatPercent = 20;
  } else {
    // Balanced for maintenance
    proteinPercent = 30;
    carbsPercent = 45;
    fatPercent = 25;
  }

  const proteinCalories = (totalCalories * proteinPercent) / 100;
  const carbsCalories = (totalCalories * carbsPercent) / 100;
  const fatCalories = (totalCalories * fatPercent) / 100;

  return {
    protein: {
      grams: Math.round(proteinCalories / 4), // 4 calories per gram
      calories: Math.round(proteinCalories),
      percentage: proteinPercent,
    },
    carbs: {
      grams: Math.round(carbsCalories / 4), // 4 calories per gram
      calories: Math.round(carbsCalories),
      percentage: carbsPercent,
    },
    fat: {
      grams: Math.round(fatCalories / 9), // 9 calories per gram
      calories: Math.round(fatCalories),
      percentage: fatPercent,
    },
  };
};

/**
 * Get comprehensive health metrics
 */
export const getHealthMetrics = (
  weight: number,
  height: number,
  age: number,
  gender: 'male' | 'female' | 'other',
  fitnessGoal: 'lose' | 'maintain' | 'gain',
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive' = 'moderate',
  targetWeight?: number
): HealthMetrics => {
  const bmiValue = calculateBMI(weight, height);
  const bmiInfo = getBMICategory(bmiValue);
  const bmrValue = calculateBMR(weight, height, age, gender);
  const tdeeValue = calculateTDEE(bmrValue, activityLevel);
  const dailyCaloriesValue = calculateDailyCalorieTarget(tdeeValue, fitnessGoal);

  const weightDifference = targetWeight ? Math.abs(weight - targetWeight) : 0;
  let weeksToGoal = 0;
  let calorieDeficit = 0;

  if (fitnessGoal === 'lose' && targetWeight && weight > targetWeight) {
    // 0.5 kg per week (3500 calories = 0.5kg)
    calorieDeficit = 500;
    weeksToGoal = Math.ceil((weightDifference / 0.5));
  } else if (fitnessGoal === 'gain' && targetWeight && weight < targetWeight) {
    // 0.5 kg per week surplus
    calorieDeficit = -500;
    weeksToGoal = Math.ceil((weightDifference / 0.5));
  }

  return {
    bmi: {
      value: parseFloat(bmiValue.toFixed(1)),
      category: bmiInfo.category,
      color: bmiInfo.color,
    },
    bmr: parseFloat(bmrValue.toFixed(1)),
    tdee: Math.round(tdeeValue),
    dailyCalories: dailyCaloriesValue,
    weightToLose: weightDifference,
    weeksToGoal,
    calorieDeficit,
  };
};

/**
 * Get plan details
 */
export const getPlanDetails = (plan: 'basic' | 'standard' | 'premium' | 'custom'): PlanDetails => {
  return PLAN_DETAILS[plan] || PLAN_DETAILS.basic;
};

/**
 * Calculate weight loss/gain timeline
 */
export const calculateWeightGoalTimeline = (
  currentWeight: number,
  targetWeight: number,
  fitnessGoal: 'lose' | 'maintain' | 'gain'
): { weeksToGoal: number; weightPerWeek: number; message: string } => {
  const weightDifference = Math.abs(currentWeight - targetWeight);

  if (fitnessGoal === 'lose' && currentWeight > targetWeight) {
    const weeksToGoal = Math.ceil(weightDifference / 0.5); // 0.5kg per week is healthy
    return {
      weeksToGoal,
      weightPerWeek: 0.5,
      message: `Target of ${targetWeight}kg in approximately ${weeksToGoal} weeks (${(weeksToGoal / 4).toFixed(1)} months)`,
    };
  } else if (fitnessGoal === 'gain' && currentWeight < targetWeight) {
    const weeksToGoal = Math.ceil(weightDifference / 0.5); // 0.5kg per week is healthy gain
    return {
      weeksToGoal,
      weightPerWeek: 0.5,
      message: `Target of ${targetWeight}kg in approximately ${weeksToGoal} weeks (${(weeksToGoal / 4).toFixed(1)} months)`,
    };
  } else {
    return {
      weeksToGoal: 0,
      weightPerWeek: 0,
      message: 'You are at your target weight. Maintain current habits.',
    };
  }
};

/**
 * Get recommendations based on health metrics
 */
export const getHealthRecommendations = (metrics: HealthMetrics): string[] => {
  const recommendations: string[] = [];

  // BMI recommendations
  if (metrics.bmi.category === 'Underweight') {
    recommendations.push('Focus on calorie-dense, nutrient-rich foods');
    recommendations.push('Include strength training to build muscle');
    recommendations.push('Increase protein intake for healthy weight gain');
  } else if (metrics.bmi.category === 'Normal') {
    recommendations.push('Maintain your current lifestyle');
    recommendations.push('Continue regular exercise routine');
    recommendations.push('Focus on balanced nutrition');
  } else if (metrics.bmi.category === 'Overweight') {
    recommendations.push('Create a modest calorie deficit of 300-500 kcal/day');
    recommendations.push('Increase cardio and strength training');
    recommendations.push('Reduce processed foods and sugary drinks');
  } else if (metrics.bmi.category === 'Obese') {
    recommendations.push('Consult with a healthcare professional');
    recommendations.push('Create a sustainable calorie deficit');
    recommendations.push('Start with low-impact exercises');
  }

  // Additional recommendations
  if (metrics.tdee < 1500) {
    recommendations.push('Ensure adequate nutrition despite lower calorie needs');
  } else if (metrics.tdee > 3000) {
    recommendations.push('Ensure sufficient food intake to meet energy needs');
  }

  return recommendations;
};

/**
 * Calculate water intake recommendation (8x8 rule plus activity adjustment)
 */
export const calculateWaterIntakeRecommendation = (weight: number, activityLevel: string): number => {
  // Base: 30ml per kg body weight
  let waterIntake = weight * 30;

  // Activity adjustment
  if (activityLevel === 'active' || activityLevel === 'veryActive') {
    waterIntake *= 1.3; // 30% more water needed
  } else if (activityLevel === 'moderate') {
    waterIntake *= 1.15; // 15% more water needed
  }

  return Math.round(waterIntake / 1000); // Convert to liters
};

/**
 * Calculate ideal protein intake based on fitness goal
 */
export const calculateProteinIntake = (
  weight: number,
  fitnessGoal: 'lose' | 'maintain' | 'gain'
): number => {
  if (fitnessGoal === 'lose') {
    // 2.2g per kg for weight loss (preserves muscle)
    return Math.round(weight * 2.2);
  } else if (fitnessGoal === 'gain') {
    // 1.8-2.0g per kg for muscle gain
    return Math.round(weight * 1.8);
  } else {
    // 1.6g per kg for maintenance
    return Math.round(weight * 1.6);
  }
};

/**
 * Get sleep recommendations based on age
 */
export const getSleepRecommendation = (age: number): number => {
  if (age < 13) return 8;
  if (age < 18) return 8;
  if (age < 65) return 7;
  return 7;
};

/**
 * Calculate Physical Age based on comprehensive health metrics
 * Physical age represents how old your body is based on health markers
 * compared to your chronological age.
 * 
 * Factors considered:
 * - BMI (weight-to-height ratio)
 * - Body Fat Percentage (estimated from BMI)
 * - Cardiovascular fitness (estimated from BMI and activity level)
 * - Fitness goal progress
 * - Activity level
 * 
 * Returns physical age in years
 */
export const calculatePhysicalAge = (
  weight: number,
  height: number,
  chronologicalAge: number,
  gender: 'male' | 'female' | 'other',
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive',
  fitnessGoal: 'lose' | 'maintain' | 'gain',
  targetWeight?: number
): { physicalAge: number; status: string; color: string } => {
  let physicalAge = chronologicalAge;
  
  // BMI Factor
  const bmi = calculateBMI(weight, height);
  
  if (bmi < 18.5) {
    // Underweight - ages body slightly
    physicalAge += 2;
  } else if (bmi >= 18.5 && bmi < 25) {
    // Normal weight - optimal
    physicalAge -= 1;
  } else if (bmi >= 25 && bmi < 30) {
    // Overweight - ages body
    physicalAge += 2;
  } else if (bmi >= 30 && bmi < 35) {
    // Obese Class 1 - significantly ages body
    physicalAge += 4;
  } else {
    // Obese Class 2 & 3 - major aging effect
    physicalAge += 6;
  }

  // Activity Level Factor
  if (activityLevel === 'veryActive') {
    physicalAge -= 3; // Strong de-aging effect
  } else if (activityLevel === 'active') {
    physicalAge -= 2;
  } else if (activityLevel === 'moderate') {
    physicalAge -= 0.5;
  } else if (activityLevel === 'light') {
    physicalAge += 1;
  } else if (activityLevel === 'sedentary') {
    physicalAge += 3; // Sedentary lifestyle ages body
  }

  // Gender-based metabolic adjustments
  if (gender === 'female') {
    // Women typically have higher body fat percentage
    if (bmi > 28) {
      physicalAge += 0.5;
    }
  }

  // Fitness Goal Progress Factor
  if (fitnessGoal === 'gain' && targetWeight && weight < targetWeight * 0.95) {
    // Significantly below target weight gain goal
    physicalAge += 1.5;
  } else if (fitnessGoal === 'lose' && targetWeight && weight > targetWeight * 1.05) {
    // Significantly above target weight loss goal
    physicalAge += 1;
  } else if (targetWeight && Math.abs(weight - targetWeight) < 2) {
    // Close to target goal
    physicalAge -= 1;
  }

  // Body Composition Estimation (using Katch-McArdle formula concept)
  // Estimate lean body mass to infer fitness level
  const leanBodyMass = weight * (1 - (bmi / 1000) * 30); // Rough estimate
  
  if (leanBodyMass > weight * 0.75) {
    // Good muscle mass relative to body weight
    physicalAge -= 1.5;
  } else if (leanBodyMass < weight * 0.65) {
    // Lower muscle mass
    physicalAge += 1.5;
  }

  // Ensure physical age doesn't go below 18 or above chronological age + 10
  physicalAge = Math.max(18, Math.min(chronologicalAge + 10, physicalAge));

  // Round to 1 decimal place
  physicalAge = Math.round(physicalAge * 10) / 10;

  // Determine status and color
  let status = '';
  let color = '';

  const ageDifference = physicalAge - chronologicalAge;

  if (ageDifference < -5) {
    status = 'Excellent - Very Fit';
    color = '#10B981'; // Green
  } else if (ageDifference < -2) {
    status = 'Good - Fit';
    color = '#3B82F6'; // Blue
  } else if (ageDifference < 2) {
    status = 'Average - On Track';
    color = '#F59E0B'; // Amber
  } else if (ageDifference < 5) {
    status = 'Poor - Needs Improvement';
    color = '#EF4444'; // Red
  } else {
    status = 'Critical - Significant Health Risk';
    color = '#DC2626'; // Dark Red
  }

  return {
    physicalAge,
    status,
    color,
  };
};

/**
 * Get Physical Age Explanation
 */
export const getPhysicalAgeExplanation = (physicalAge: number, chronologicalAge: number): string => {
  const difference = physicalAge - chronologicalAge;
  
  if (difference < -5) {
    return `Your body is approximately ${Math.abs(difference).toFixed(1)} years younger than your chronological age. Excellent health markers!`;
  } else if (difference < -2) {
    return `Your body is approximately ${Math.abs(difference).toFixed(1)} years younger. You're in good physical condition.`;
  } else if (difference < 2) {
    return `Your physical age is aligned with your chronological age. You're on track.`;
  } else if (difference < 5) {
    return `Your body is approximately ${difference.toFixed(1)} years older. Consider improving fitness and nutrition habits.`;
  } else {
    return `Your body is significantly older. Prioritize health improvements and consult a healthcare professional.`;
  }
};

export default {
  calculateBMI,
  getBMICategory,
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateMacronutrients,
  getHealthMetrics,
  getPlanDetails,
  calculateWeightGoalTimeline,
  getHealthRecommendations,
  calculateWaterIntakeRecommendation,
  calculateProteinIntake,
  getSleepRecommendation,
  calculatePhysicalAge,
  getPhysicalAgeExplanation,
};
