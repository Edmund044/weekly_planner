export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type IngredientCategory = 'protein' | 'vegetable' | 'carb' | 'sauce';

export interface Ingredient {
  name: string;
  category: IngredientCategory;
  macros: Macros; // per 100g
  costPerKg: number;
  orderCost: number; // S in EOQ equation ($)
  holdingCost: number; // H in EOQ equation ($ / kg / week)
  portionSizeGrams: number; // typical portion serving g in one meal
}

export interface MealPreset {
  name: string;
  course: 'Breakfast' | 'Lunch' | 'Dinner';
  defaultProtein: string;
  defaultVeg: string;
  defaultCarb: string;
  defaultSauce: string;
}

export interface MealSelection {
  id: string; // e.g., "Monday-Breakfast"
  day: string; // "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"
  course: 'Breakfast' | 'Lunch' | 'Dinner';
  presetName: string; // e.g. "Omelette & Toast"
  isSkipped: boolean;
  protein: string;
  vegetable: string;
  carb: string;
  sauce: string;
  status?: 'pending' | 'preparing' | 'prepared' | 'dispatched';
}

export interface CustomerProfile {
  name: string;
  email: string;
  planType: 'Basic' | 'Premium' | 'Standard' | 'Elite';
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  subscriberCount: number;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  planType: 'Basic' | 'Premium' | 'Standard' | 'Elite';
  dailyCalorieGoal: number;
  dailyProteinGoal: number;
  meals: MealSelection[];
  isActive: boolean;
  dropoffLocation?: string;
  contact?: string;
  notes?: string;
}

export interface SavedPlan {
  id: string;
  name: string;
  profile: CustomerProfile;
  meals: MealSelection[];
  createdAt: string;
}

export interface WeeklySummary {
  mealsOrdered: number;
  mealsSkipped: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  totalCost: number;
  batchMealsOrdered: number;
  batchMealsSkipped: number;
  batchTotalCalories: number;
  batchTotalProtein: number;
  batchTotalCarbs: number;
  batchTotalFat: number;
  batchTotalCost: number;
}

export interface IngredientForecast {
  name: string;
  category: IngredientCategory;
  weeklyDemandKg: number;
  eoq: number;
  holdingCost: number;
  orderCost: number;
  costPerKg: number;
}
