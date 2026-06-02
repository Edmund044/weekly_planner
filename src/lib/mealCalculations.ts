import { Ingredient, MealSelection, Macros } from '../types';
import { INGREDIENTS } from '../data/meals';

export function findIngredient(name: string): Ingredient | undefined {
  return INGREDIENTS.find((i) => i.name.toLowerCase() === name.toLowerCase());
}

export function getIngredientPortionCost(ingredient: Ingredient): number {
  return (ingredient.costPerKg * ingredient.portionSizeGrams) / 1000;
}

export function getIngredientMacros(ingredient: Ingredient): Macros {
  const scale = ingredient.portionSizeGrams / 100;
  return {
    calories: Math.round(ingredient.macros.calories * scale),
    protein: Math.round(ingredient.macros.protein * scale * 10) / 10,
    carbs: Math.round(ingredient.macros.carbs * scale * 10) / 10,
    fat: Math.round(ingredient.macros.fat * scale * 10) / 10,
  };
}

export function calculateMealStats(meal: MealSelection) {
  if (meal.isSkipped) {
    return {
      cost: 0,
      macros: { calories: 0, protein: 0, carbs: 0, fat: 0 },
    };
  }

  const p = findIngredient(meal.protein);
  const v = findIngredient(meal.vegetable);
  const c = findIngredient(meal.carb);
  const s = findIngredient(meal.sauce);

  const parts = [p, v, c, s].filter(Boolean) as Ingredient[];

  let cost = 0;
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  for (const part of parts) {
    cost += getIngredientPortionCost(part);
    const m = getIngredientMacros(part);
    calories += m.calories;
    protein += m.protein;
    carbs += m.carbs;
    fat += m.fat;
  }

  return {
    cost: Math.round(cost * 100) / 100,
    macros: {
      calories: Math.round(calories),
      protein: Math.round(protein * 10) / 10,
      carbs: Math.round(carbs * 10) / 10,
      fat: Math.round(fat * 10) / 10,
    },
  };
}
