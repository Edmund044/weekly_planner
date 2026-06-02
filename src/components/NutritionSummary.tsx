import React from 'react';
import { useMealStore } from '../store/mealStore';
import { Flame, Dumbbell, Coins, Sparkles, CheckCircle2, CircleDot } from 'lucide-react';
import { motion } from 'motion/react';

export default function NutritionSummary() {
  const { getWeeklySummary, profile } = useMealStore();
  const summary = getWeeklySummary();

  // Multiplier of 7 for weekly targets
  const weeklyCalorieTarget = profile.dailyCalorieGoal * 7;
  const weeklyProteinTarget = profile.dailyProteinGoal * 7;

  // Calorie & Protein coverage percentages
  const calPercent = Math.min(Math.round((summary.totalCalories / weeklyCalorieTarget) * 100), 100);
  const protPercent = Math.min(Math.round((summary.totalProtein / weeklyProteinTarget) * 100), 100);

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" id="nutrition-summary-cards">
      {/* 1. Calories Card */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
        id="widget-weekly-calories"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-orange-50 border border-orange-100 p-2 text-orange-600 flex-shrink-0">
            <Flame className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0 font-sans">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Weekly Target kcal</span>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1 font-mono">
              {summary.totalCalories.toLocaleString()} <span className="text-xs text-slate-400 font-sans">kcal/srv</span>
            </h3>
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-1">
                <span>Goal: {weeklyCalorieTarget.toLocaleString()} kcal</span>
                <span className="text-orange-600 font-bold">{calPercent}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded overflow-hidden">
                <div className="h-full bg-orange-500 rounded" style={{ width: `${calPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>👥 Bulk Total:</span>
          <span className="text-orange-600 font-mono font-black">{summary.batchTotalCalories.toLocaleString()} kcal</span>
        </div>
      </motion.div>

      {/* 2. Protein Card */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
        id="widget-weekly-protein"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-indigo-50 border border-indigo-100 p-2 text-indigo-600 flex-shrink-0">
            <span className="text-[10px] font-black tracking-wide">PRO</span>
          </div>
          <div className="flex-1 min-w-0 font-sans">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Weekly Target Protein</span>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1 font-mono">
              {summary.totalProtein} <span className="text-xs text-slate-400 font-sans">g/srv</span>
            </h3>
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-1">
                <span>Goal: {weeklyProteinTarget}g</span>
                <span className="text-indigo-600 font-bold">{protPercent}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded overflow-hidden">
                <div className="h-full bg-indigo-500 rounded" style={{ width: `${protPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>👥 Bulk Total:</span>
          <span className="text-indigo-600 font-mono font-black">{summary.batchTotalProtein.toLocaleString()} g</span>
        </div>
      </motion.div>

      {/* 3. Delivery Cost Card */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
        id="widget-estimated-cost"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-2 text-emerald-650 flex-shrink-0">
            <Coins className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0 font-sans">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Logistics Invoice</span>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1 font-mono">
              ${summary.batchTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 mt-2.5 font-sans">
              Avg: ${(summary.totalCost / 7).toFixed(2)} / daily customer
            </p>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>👥 Base Scale:</span>
          <span className="text-emerald-700 font-mono font-black">{profile.subscriberCount || 50} Subscribers</span>
        </div>
      </motion.div>

      {/* 4. Active Selections Volume */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
        id="widget-delivered-vs-skipped"
      >
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-blue-50 border border-blue-100 p-2 text-blue-600 flex-shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0 font-sans">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Weekly Batch Count</span>
            <h3 className="text-xl font-bold tracking-tight text-slate-900 mt-1 font-sans">
              {summary.batchMealsOrdered.toLocaleString()} <span className="text-xs text-slate-400 font-normal">Active Meals</span>
            </h3>
            <div className="flex gap-2.5 mt-2.5 text-[10px] font-bold uppercase text-slate-500">
              <span className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-rose-600 font-sans">
                {summary.batchMealsSkipped.toLocaleString()} skipped
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span>👥 Delivery Rate:</span>
          <span className="text-blue-600 font-mono font-black">
            {Math.round((summary.mealsOrdered / (summary.mealsOrdered + summary.mealsSkipped || 1)) * 100)}% active
          </span>
        </div>
      </motion.div>
    </div>
  );
}
