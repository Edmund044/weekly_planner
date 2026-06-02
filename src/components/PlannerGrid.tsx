import React, { useState } from 'react';
import { useMealStore } from '../store/mealStore';
import { DAYS, COURSES, PRESETS, INGREDIENTS } from '../data/meals';
import { MealSelection } from '../types';
import { calculateMealStats } from '../lib/mealCalculations';
import { Sliders, CheckSquare, Square, Settings2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PlannerGrid() {
  const {
    meals,
    toggleSkip,
    updateMealCustomization,
    changeMealPreset,
    clients,
    activeClientId,
    selectClient,
    randomizeWeek,
  } = useMealStore();
  const [editingMealId, setEditingMealId] = useState<string | null>(null);

  // Group meals by day for the mobile stack view option
  const mealsByDay = DAYS.reduce((acc, day) => {
    acc[day] = meals.filter((m) => m.day === day);
    return acc;
  }, {} as Record<string, MealSelection[]>);

  // Filter components by category
  const proteins = INGREDIENTS.filter((i) => i.category === 'protein');
  const vegetables = INGREDIENTS.filter((i) => i.category === 'vegetable');
  const carbs = INGREDIENTS.filter((i) => i.category === 'carb');
  const sauces = INGREDIENTS.filter((i) => i.category === 'sauce');

  const renderMealCell = (meal: MealSelection) => {
    const stats = calculateMealStats(meal);
    const isEditing = editingMealId === meal.id;
    const coursePresets = PRESETS.filter((p) => p.course === meal.course);

    return (
      <div
        key={meal.id}
        className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all duration-200 ${
          meal.isSkipped
            ? 'border-slate-200 bg-slate-50 opacity-60 text-slate-400 border-dashed'
            : 'border-slate-200 bg-white hover:shadow-md hover:border-slate-300'
        }`}
        id={`cell-${meal.day}-${meal.course}`}
      >
        <div className="space-y-3">
          {/* Top Line: Skip & Course Type label inside grid */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {meal.course}
            </span>
            <button
              onClick={() => toggleSkip(meal.id)}
              className={`flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold transition-all px-2.5 py-1 rounded border cursor-pointer ${
                meal.isSkipped
                  ? 'text-rose-600 bg-rose-50 border-rose-100 hover:bg-rose-100'
                  : 'text-slate-500 bg-slate-50 border-slate-250 hover:bg-slate-100'
              }`}
              id={`skip-btn-${meal.id}`}
            >
              {meal.isSkipped ? 'Skipped' : 'Skip?'}
            </button>
          </div>

          {!meal.isSkipped ? (
            <>
              {/* Preset selector */}
              <div>
                <select
                  disabled={meal.isSkipped}
                  value={meal.presetName}
                  onChange={(e) => changeMealPreset(meal.id, e.target.value)}
                  className="w-full text-xs font-semibold text-slate-800 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 focus:border-emerald-500 focus:outline-none"
                  id={`preset-select-${meal.id}`}
                >
                  {coursePresets.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                  <option value="Custom Config">Custom Configured</option>
                </select>
              </div>

              {/* Meal Macros Summary tag */}
              <div className="flex flex-wrap gap-1 text-[10px] font-mono text-slate-500 font-semibold">
                <span className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-sans">
                  🔥 {stats.macros.calories} kcal
                </span>
                <span className="bg-slate-50 border border-slate-150 px-1.5 py-0.5 rounded font-sans">
                  💪 {stats.macros.protein}g P
                </span>
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-sans font-bold">
                  ${stats.cost.toFixed(2)}
                </span>
              </div>

              {/* Customize Button */}
              <div>
                <button
                  onClick={() => setEditingMealId(isEditing ? null : meal.id)}
                  className={`w-full flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold border transition-all cursor-pointer ${
                    isEditing
                      ? 'bg-slate-800 border-slate-800 text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  id={`customize-btn-${meal.id}`}
                >
                  <Sliders className="h-3 w-3" />
                  Customize Ingredients
                </button>
              </div>

              {/* Customize Form Drawer */}
              <AnimatePresence>
                {isEditing && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mt-3 pt-3 border-t border-slate-150 space-y-2 bg-slate-50/70 p-2.5 rounded-lg border border-dashed border-slate-200"
                    id={`customize-panels-${meal.id}`}
                  >
                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400">
                        Protein (Base)
                      </label>
                      <select
                        value={meal.protein}
                        onChange={(e) =>
                          updateMealCustomization(meal.id, {
                            protein: e.target.value,
                            presetName: 'Custom Config',
                          })
                        }
                        className="w-full text-xs font-semibold text-slate-700 rounded-md border border-slate-200 bg-white px-2 py-1 mt-1 focus:outline-none focus:border-emerald-500"
                      >
                        {proteins.map((i) => (
                          <option key={i.name} value={i.name}>
                            {i.name} (+ ${( (i.costPerKg * i.portionSizeGrams) / 1000 ).toFixed(1)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400">
                        Vegetables
                      </label>
                      <select
                        value={meal.vegetable}
                        onChange={(e) =>
                          updateMealCustomization(meal.id, {
                            vegetable: e.target.value,
                            presetName: 'Custom Config',
                          })
                        }
                        className="w-full text-xs font-semibold text-slate-700 rounded-md border border-slate-200 bg-white px-2 py-1 mt-1 focus:outline-none focus:border-emerald-500"
                      >
                        {vegetables.map((i) => (
                          <option key={i.name} value={i.name}>
                            {i.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400">
                        Carbohydrates
                      </label>
                      <select
                        value={meal.carb}
                        onChange={(e) =>
                          updateMealCustomization(meal.id, {
                            carb: e.target.value,
                            presetName: 'Custom Config',
                          })
                        }
                        className="w-full text-xs font-semibold text-slate-700 rounded-md border border-slate-200 bg-white px-2 py-1 mt-1 focus:outline-none focus:border-emerald-500"
                      >
                        {carbs.map((i) => (
                          <option key={i.name} value={i.name}>
                            {i.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] uppercase font-bold text-slate-400">
                        Sauces & Dressing
                      </label>
                      <select
                        value={meal.sauce}
                        onChange={(e) =>
                          updateMealCustomization(meal.id, {
                            sauce: e.target.value,
                            presetName: 'Custom Config',
                          })
                        }
                        className="w-full text-xs font-semibold text-slate-700 rounded-md border border-slate-200 bg-white px-2 py-1 mt-1 focus:outline-none focus:border-emerald-500"
                      >
                        {sauces.map((i) => (
                          <option key={i.name} value={i.name}>
                            {i.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="p-4 text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 select-none bg-slate-100 rounded-lg">
              Meal Skipped
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6" id="planner-section-root">
      {/* Client Dropdown Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm" id="customer-planner-switcher">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-sm flex items-center justify-center shadow-inner">
            {clients.find(c => c.id === activeClientId)?.name.split(' ').map((n: string)=>n[0]).join('') || 'C'}
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Active Client Plan Customization</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <select
                value={activeClientId}
                onChange={(e) => selectClient(e.target.value)}
                className="text-sm font-black text-slate-800 bg-transparent border-none p-0 pr-6 focus:outline-none focus:ring-0 cursor-pointer text-emerald-800"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id} className="font-sans text-slate-800">
                    {c.name} ({c.planType} Tier) {!c.isActive ? '• Suspended' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1 text-center">
            <span className="block text-[8px] uppercase font-bold text-slate-400 tracking-wider">Target kcal</span>
            <span className="text-xs font-bold text-slate-700 font-mono">
              {clients.find(c => c.id === activeClientId)?.dailyCalorieGoal || 2000} kcal/day
            </span>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-1 text-center">
            <span className="block text-[8px] uppercase font-bold text-slate-400 tracking-wider">Target Protein</span>
            <span className="text-xs font-bold text-slate-700 font-mono">
              {clients.find(c => c.id === activeClientId)?.dailyProteinGoal || 135}g/day
            </span>
          </div>
          <button
            onClick={randomizeWeek}
            className="rounded-lg border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-700 px-3 py-2 text-xs font-black transition-all cursor-pointer shadow-sm flex items-center gap-1.5"
          >
            🎲 Auto-Randomize Plan
          </button>
        </div>
      </div>

      {/* Informational banner about customizing */}
      <div className="flex gap-3 bg-slate-50/60 border border-slate-200 p-4 rounded-xl">
        <Info className="h-4 w-4 text-slate-500 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-750">Complete Weekly Customizer Engine</h4>
          <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
            Modify any course with predefined Chef recipes or craft custom micro-nutritive profiles. Skips automatically adapt logistics costs and calorie summaries instantly.
          </p>
        </div>
      </div>

      {/* Desktop View Table */}
      <div className="hidden lg:block overflow-x-auto rounded-xl border border-slate-200 bg-white" id="planner-grid-desktop">
        <table className="w-full text-left border-collapse table-fixed">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 w-36">Day of Week</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Breakfast (07:00)</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Lunch (13:00)</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Dinner (19:00)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {DAYS.map((day, idx) => (
              <tr key={day} className="hover:bg-slate-50/10 transition-all">
                <td className="p-4 align-top">
                  <div className={`flex flex-col pl-2 border-l-2 ${idx === 0 ? 'border-emerald-500' : 'border-slate-300'}`}>
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-widest">{day.substring(0, 3)}</span>
                    <span className="text-[10px] text-slate-400 font-semibold block mt-1 font-mono">
                      {meals.filter((m) => m.day === day && !m.isSkipped).length}/3 active
                    </span>
                  </div>
                </td>
                <td className="p-2 align-top">{renderMealCell(meals.find((m) => m.day === day && m.course === 'Breakfast')!)}</td>
                <td className="p-2 align-top">{renderMealCell(meals.find((m) => m.day === day && m.course === 'Lunch')!)}</td>
                <td className="p-2 align-top">{renderMealCell(meals.find((m) => m.day === day && m.course === 'Dinner')!)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stack Accordion */}
      <div className="space-y-4 lg:hidden" id="planner-grid-mobile">
        {DAYS.map((day) => {
          const activeCount = mealsByDay[day].filter((m) => !m.isSkipped).length;
          return (
            <div key={day} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">{day}</h3>
                <span className="text-[11px] font-bold uppercase bg-slate-100 text-slate-500 px-2.5 py-1 rounded">
                  {activeCount} / 3 active
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {mealsByDay[day].map((meal) => renderMealCell(meal))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
