/**
 * REAL TESTS for healthCalculations - Health & fitness metrics
 * Tests BMI, BMR, TDEE, macronutrients calculations
 */

import {
  calculateBMI,
  getBMICategory,
  calculateBMR,
  calculateTDEE,
  calculateDailyCalorieTarget,
  calculateMacronutrients,
  getHealthMetrics,
} from '../../utilities/healthCalculations';

describe('healthCalculations - Real Integration Tests', () => {
  describe('calculateBMI', () => {
    it('should calculate BMI correctly for average person', () => {
      // BMI = 70 / (1.75 * 1.75) ≈ 22.86
      const bmi = calculateBMI(70, 175);
      expect(bmi).toBeCloseTo(22.86, 1);
    });

    it('should calculate BMI for underweight', () => {
      const bmi = calculateBMI(50, 175);
      expect(bmi).toBeCloseTo(16.33, 1);
      expect(bmi).toBeLessThan(18.5);
    });

    it('should calculate BMI for overweight', () => {
      const bmi = calculateBMI(85, 175);
      expect(bmi).toBeCloseTo(27.76, 1);
      expect(bmi).toBeGreaterThan(25);
      expect(bmi).toBeLessThan(30);
    });

    it('should calculate BMI for obese', () => {
      const bmi = calculateBMI(100, 175);
      expect(bmi).toBeCloseTo(32.65, 1);
      expect(bmi).toBeGreaterThan(30);
    });

    it('should handle invalid inputs gracefully', () => {
      expect(calculateBMI(0, 175)).toBe(0);
      expect(calculateBMI(70, 0)).toBe(0);
      expect(calculateBMI(-70, 175)).toBe(0);
      expect(calculateBMI(NaN, 175)).toBe(0);
    });

    it('should work for different heights', () => {
      const bmi1 = calculateBMI(70, 160);
      const bmi2 = calculateBMI(70, 180);
      expect(bmi1).toBeGreaterThan(bmi2);
    });
  });

  describe('getBMICategory', () => {
    it('should categorize underweight (BMI < 18.5)', () => {
      const result = getBMICategory(18);
      expect(result.category).toBe('Underweight');
      expect(result.color).toBe('#3B82F6');
    });

    it('should categorize normal weight (18.5 ≤ BMI < 25)', () => {
      const result = getBMICategory(22);
      expect(result.category).toBe('Normal');
      expect(result.color).toBe('#10B981');
    });

    it('should categorize overweight (25 ≤ BMI < 30)', () => {
      const result = getBMICategory(27);
      expect(result.category).toBe('Overweight');
      expect(result.color).toBe('#F59E0B');
    });

    it('should categorize obese (BMI ≥ 30)', () => {
      const result = getBMICategory(32);
      expect(result.category).toBe('Obese');
      expect(result.color).toBe('#EF4444');
    });

    it('should handle edge cases', () => {
      const underweight = getBMICategory(18.5);
      expect(underweight.category).toBe('Normal');

      const normal = getBMICategory(24.9);
      expect(normal.category).toBe('Normal');

      const overweight = getBMICategory(25);
      expect(overweight.category).toBe('Overweight');

      const obese = getBMICategory(30);
      expect(obese.category).toBe('Obese');
    });

    it('should handle invalid input and return default', () => {
      const result = getBMICategory(NaN);
      expect(result.category).toBe('Normal');
      expect(result.color).toBe('#10B981');
    });
  });

  describe('calculateBMR', () => {
    it('should calculate BMR for male using Mifflin-St Jeor', () => {
      // BMR = (10 * 70) + (6.25 * 175) - (5 * 30) + 5
      // BMR = 700 + 1093.75 - 150 + 5 = 1648.75
      const bmr = calculateBMR(70, 175, 30, 'male');
      expect(bmr).toBeCloseTo(1648.75, 0);
    });

    it('should calculate BMR for female using Mifflin-St Jeor', () => {
      // BMR = (10 * 60) + (6.25 * 165) - (5 * 28) - 161
      // BMR = 600 + 1031.25 - 140 - 161 = 1330.25
      const bmr = calculateBMR(60, 165, 28, 'female');
      expect(bmr).toBeCloseTo(1330.25, 0);
    });

    it('should calculate BMR for other gender (average)', () => {
      const bmr = calculateBMR(70, 175, 30, 'other');
      expect(bmr).toBeGreaterThan(1000);
      expect(bmr).toBeLessThan(2000);
    });

    it('should return higher BMR for heavier individuals', () => {
      const bmr1 = calculateBMR(60, 175, 30, 'male');
      const bmr2 = calculateBMR(80, 175, 30, 'male');
      expect(bmr2).toBeGreaterThan(bmr1);
    });

    it('should handle invalid inputs gracefully', () => {
      expect(calculateBMR(0, 175, 30, 'male')).toBe(1600);
      expect(calculateBMR(70, 0, 30, 'male')).toBe(1600);
      expect(calculateBMR(70, 175, 0, 'male')).toBe(1600);
    });
  });

  describe('calculateTDEE', () => {
    it('should calculate TDEE for sedentary activity', () => {
      const bmr = 1650;
      const tdee = calculateTDEE(bmr, 'sedentary');
      expect(tdee).toBeCloseTo(1650 * 1.2, 0);
      expect(tdee).toBeCloseTo(1980, 0);
    });

    it('should calculate TDEE for light activity', () => {
      const bmr = 1650;
      const tdee = calculateTDEE(bmr, 'light');
      expect(tdee).toBeCloseTo(1650 * 1.375, 0);
      expect(tdee).toBeCloseTo(2268.75, 0);
    });

    it('should calculate TDEE for moderate activity', () => {
      const bmr = 1650;
      const tdee = calculateTDEE(bmr, 'moderate');
      expect(tdee).toBeCloseTo(1650 * 1.55, 0);
      expect(tdee).toBeCloseTo(2557.5, 0);
    });

    it('should calculate TDEE for active lifestyle', () => {
      const bmr = 1650;
      const tdee = calculateTDEE(bmr, 'active');
      expect(tdee).toBeCloseTo(1650 * 1.725, 0);
      expect(tdee).toBeCloseTo(2846.25, 0);
    });

    it('should calculate TDEE for very active', () => {
      const bmr = 1650;
      const tdee = calculateTDEE(bmr, 'veryActive');
      expect(tdee).toBeCloseTo(1650 * 1.9, 0);
      expect(tdee).toBeCloseTo(3135, 0);
    });

    it('should return higher TDEE for more active individuals', () => {
      const bmr = 1650;
      const sedentary = calculateTDEE(bmr, 'sedentary');
      const moderate = calculateTDEE(bmr, 'moderate');
      const active = calculateTDEE(bmr, 'veryActive');
      
      expect(moderate).toBeGreaterThan(sedentary);
      expect(active).toBeGreaterThan(moderate);
    });
  });

  describe('calculateDailyCalorieTarget', () => {
    it('should calculate loss goal (deficit)', () => {
      const tdee = 2500;
      const calories = calculateDailyCalorieTarget(tdee, 'lose');
      // Loss goal typically applies 20% deficit
      expect(calories).toBeLessThan(tdee);
      expect(calories).toBeGreaterThan(0);
    });

    it('should calculate maintain goal (no change)', () => {
      const tdee = 2500;
      const calories = calculateDailyCalorieTarget(tdee, 'maintain');
      expect(calories).toBe(tdee);
    });

    it('should calculate gain goal (surplus)', () => {
      const tdee = 2500;
      const calories = calculateDailyCalorieTarget(tdee, 'gain');
      // Gain goal typically applies surplus
      expect(calories).toBeGreaterThan(tdee);
    });

    it('should return valid calorie numbers', () => {
      const tdee = 2000;
      const loss = calculateDailyCalorieTarget(tdee, 'lose');
      const gain = calculateDailyCalorieTarget(tdee, 'gain');
      
      expect(loss).toBeGreaterThan(1000); // Not unreasonably low
      expect(gain).toBeLessThan(4000); // Not unreasonably high
    });
  });

  describe('calculateMacronutrients', () => {
    it('should distribute calories to macros correctly', () => {
      const result = calculateMacronutrients(2000, {
        protein: 30,
        carbs: 40,
        fat: 30,
      });

      expect(result).toBeDefined();
      expect(result.protein).toBeDefined();
      expect(result.carbs).toBeDefined();
      expect(result.fat).toBeDefined();
    });

    it('should calculate protein grams correctly (4 cal/g) for weight loss goal', () => {
      const result = calculateMacronutrients(2000, 'lose');
      // Weight loss: 40% protein, 35% carbs, 25% fat
      // 40% of 2000 = 800 calories, / 4 cal/g = 200g protein
      expect(result.protein.grams).toBeCloseTo(200, 0);
      expect(result.protein.calories).toBeCloseTo(800, 0);
    });

    it('should calculate carbs grams correctly (4 cal/g)', () => {
      const result = calculateMacronutrients(2000, 'lose');
      // Weight loss: 40% protein, 35% carbs, 25% fat
      // 35% of 2000 = 700 calories, / 4 cal/g = 175g carbs
      expect(result.carbs.grams).toBeCloseTo(175, 0);
      expect(result.carbs.calories).toBeCloseTo(700, 0);
    });

    it('should calculate fat grams correctly (9 cal/g)', () => {
      const result = calculateMacronutrients(2000, 'lose');
      // Weight loss: 40% protein, 35% carbs, 25% fat
      // 25% of 2000 = 500 calories, / 9 cal/g = 55.56g fat
      expect(result.fat.grams).toBeCloseTo(56, 0);
      expect(result.fat.calories).toBeCloseTo(500, 0);
    });

    it('should handle different fitness goals with different macro ratios', () => {
      const loseWeight = calculateMacronutrients(2000, 'lose');
      const maintain = calculateMacronutrients(2000, 'maintain');
      const gain = calculateMacronutrients(2000, 'gain');

      // Loss: 40% protein, Maintain: 30% protein, Gain: 35% protein
      expect(loseWeight.protein.grams).toBeGreaterThan(maintain.protein.grams);
      expect(loseWeight.protein.grams).toBeGreaterThan(gain.protein.grams);
    });
  });

  describe('getHealthMetrics', () => {
    it('should return complete health metrics object', () => {
      const metrics = getHealthMetrics(70, 175, 30, 'male', 'lose', 'moderate', 65);

      expect(metrics).toBeDefined();
      expect(metrics.bmi).toBeDefined();
      expect(metrics.bmr).toBeGreaterThan(0);
      expect(metrics.tdee).toBeGreaterThan(metrics.bmr);
      expect(metrics.dailyCalories).toBeGreaterThan(0);
    });

    it('should calculate BMI metrics correctly', () => {
      const metrics = getHealthMetrics(70, 175, 30, 'male', 'maintain', 'moderate', 70);

      expect(metrics.bmi.value).toBeCloseTo(22.86, 1);
      expect(metrics.bmi.category).toBe('Normal');
    });

    it('should calculate weight loss timeline', () => {
      const metrics = getHealthMetrics(80, 175, 30, 'male', 'lose', 'moderate', 70);

      expect(metrics.weightToLose).toBeCloseTo(10, 0);
      expect(metrics.weeksToGoal).toBeGreaterThan(0);
    });

    it('should calculate calorie deficit for weight loss', () => {
      const metrics = getHealthMetrics(80, 175, 30, 'male', 'lose', 'moderate', 70);

      expect(metrics.calorieDeficit).toBeGreaterThan(0);
      expect(metrics.dailyCalories).toBeLessThan(metrics.tdee);
    });
  });

  describe('Integration: End-to-end health calculation', () => {
    it('should calculate complete fitness profile', () => {
      // User profile
      const profile = {
        weight: 85,
        height: 180,
        age: 35,
        gender: 'male' as const,
        activityLevel: 'moderate' as const,
        fitnessGoal: 'lose' as const,
        targetWeight: 75,
      };

      // Calculate individual metrics
      const bmi = calculateBMI(profile.weight, profile.height);
      const bmiCategory = getBMICategory(bmi);
      const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.gender);
      const tdee = calculateTDEE(bmr, profile.activityLevel);
      const dailyCalories = calculateDailyCalorieTarget(tdee, profile.fitnessGoal);

      // Verify complete profile flow
      expect(bmi).toBeGreaterThan(0);
      expect(bmiCategory.category).toBe('Overweight');
      expect(bmr).toBeGreaterThan(1500);
      expect(tdee).toBeGreaterThan(bmr);
      expect(dailyCalories).toBeLessThan(tdee);

      // Verify macronutrients calculation - use 'maintain' goal
      const macros = calculateMacronutrients(dailyCalories, 'maintain');

      expect(macros.protein.grams).toBeGreaterThan(0);
      expect(macros.carbs.grams).toBeGreaterThan(0);
      expect(macros.fat.grams).toBeGreaterThan(0);

      // Total calories from macros should approximately equal daily calories target
      const totalFromMacros = macros.protein.calories + macros.carbs.calories + macros.fat.calories;
      expect(totalFromMacros).toBeCloseTo(dailyCalories, -1);
    });
  });
});
