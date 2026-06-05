import React, { useState } from 'react';
import { useMealStore } from '../store/mealStore';
import { PRESETS, INGREDIENTS, DAYS, COURSES } from '../data/meals';
import { calculateMealStats } from '../lib/mealCalculations';
import {
  Sparkles,
  CalendarDays,
  Target,
  Flame,
  Dumbbell,
  CheckCircle,
  HelpCircle,
  Lock,
  Plus,
  Eye,
  Undo,
  UserPlus,
  Save,
  Check,
  MapPin,
  Phone,
  MessageSquare,
  BadgeAlert
} from 'lucide-react';

export default function SubscriberPortal() {
  const {
    clients,
    activeClientId,
    selectClient,
    meals,
    toggleSkip,
    updateMealCustomization,
    changeMealPreset,
    addNewClient,
    updateClientProfile,
  } = useMealStore();

  const [simulationSuccess, setSimulationSuccess] = useState(false);
  const activeClient = clients.find(c => c.id === activeClientId) || clients[0];

  const [isNewProfileMode, setIsNewProfileMode] = useState(false);
  const [formName, setFormName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formPlan, setFormPlan] = useState<'Basic' | 'Standard' | 'Premium' | 'Elite'>('Standard');
  const [formCalorieGoal, setFormCalorieGoal] = useState(2000);
  const [formProteinGoal, setFormProteinGoal] = useState(130);
  const [formNotes, setFormNotes] = useState('');
  const [formSuccessMessage, setFormSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  // Whenever activeClient changes, populate form elements
  React.useEffect(() => {
    if (activeClient && !isNewProfileMode) {
      setFormName(activeClient.name || '');
      setFormContact(activeClient.contact || '');
      setFormLocation(activeClient.dropoffLocation || '');
      setFormPlan(activeClient.planType || 'Standard');
      setFormCalorieGoal(activeClient.dailyCalorieGoal || 2000);
      setFormProteinGoal(activeClient.dailyProteinGoal || 130);
      setFormNotes(activeClient.notes || '');
      setFormError('');
    }
  }, [activeClientId, activeClient, isNewProfileMode]);

  const handleAddNewSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError("Subscriber name is required.");
      return;
    }
    setFormError('');

    addNewClient(formName, formPlan, {
      dropoffLocation: formLocation,
      contact: formContact,
      notes: formNotes,
      dailyCalorieGoal: Number(formCalorieGoal) || 2000,
      dailyProteinGoal: Number(formProteinGoal) || 120,
    });

    setFormSuccessMessage(`🎉 Welcome, ${formName}! Subscriber account registered with customized delivery variables.`);
    setIsNewProfileMode(false);
    setTimeout(() => setFormSuccessMessage(''), 5000);
  };

  const handleUpdateSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError("Name cannot be empty.");
      return;
    }
    setFormError('');

    updateClientProfile(activeClientId, {
      name: formName,
      contact: formContact,
      dropoffLocation: formLocation,
      planType: formPlan,
      dailyCalorieGoal: Number(formCalorieGoal) || 2000,
      dailyProteinGoal: Number(formProteinGoal) || 120,
      notes: formNotes,
    });

    setFormSuccessMessage(`💾 Profile details updated successfully!`);
    setTimeout(() => setFormSuccessMessage(''), 5000);
  };

  const handleEnterNewMode = () => {
    setIsNewProfileMode(true);
    setFormName('');
    setFormContact('');
    setFormLocation('');
    setFormPlan('Standard');
    setFormCalorieGoal(2000);
    setFormProteinGoal(135);
    setFormNotes('');
    setFormError('');
  };

  // Helper lists of ingredients of each category for the select options
  const proteinsList = INGREDIENTS.filter(i => i.category === 'protein').map(i => i.name);
  const vegList = INGREDIENTS.filter(i => i.category === 'vegetable').map(i => i.name);
  const carbList = INGREDIENTS.filter(i => i.category === 'carb').map(i => i.name);
  const sauceList = INGREDIENTS.filter(i => i.category === 'sauce').map(i => i.name);

  // Group meals by day
  const mealsByDay = DAYS.reduce((acc, day) => {
    acc[day] = meals.filter(m => m.day === day);
    return acc;
  }, {} as Record<string, typeof meals>);

  // Calculate current subscriber planned macro metrics for the week (averaging typical daily values)
  const calculateAggregateAverages = () => {
    let activeDays = 0;
    let totalCals = 0;
    let totalProt = 0;
    let totalMeals = 0;

    DAYS.forEach(day => {
      let dayCals = 0;
      let dayProt = 0;
      let hasOrdered = false;
      let mealsOrdered = 0;

      let orderedMeals = meals.filter(m => m.day === day).forEach(m => {
        if (!m.isSkipped) {
          hasOrdered = true;
          const stats = calculateMealStats(m);
          dayCals += stats.macros.calories;
          dayProt += stats.macros.protein;
          mealsOrdered += 1;
        }
      });

      if (hasOrdered) {
        totalMeals += mealsOrdered; // Increment totalMeals for each day with ordered meals
        activeDays++;
        totalCals += dayCals;
        totalProt += dayProt;
      }
    });

    const avgCals = activeDays > 0 ? Math.round(totalCals / activeDays) : 0;
    const avgProt = activeDays > 0 ? Math.round(totalProt / activeDays) : 0;

    return { avgCals, avgProt, totalMeals };
  };

  const { avgCals, avgProt, totalMeals } = calculateAggregateAverages();

  // Compliance scores
  const calCompliance = activeClient.dailyCalorieGoal > 0 
    ? Math.round((avgCals / activeClient.dailyCalorieGoal) * 100) 
    : 0;

  const protCompliance = activeClient.dailyProteinGoal > 0 
    ? Math.round((avgProt / activeClient.dailyProteinGoal) * 100) 
    : 0;

  const handleLockChoices = () => {
    console.log(totalMeals + " meals to submit to kitchen system");
    setSimulationSuccess(true);
    setTimeout(() => {
      setSimulationSuccess(false);
    }, 4000);
  };

  return (
    <div className="space-y-6 font-sans text-slate-800" id="subscriber-portal-root">

      {/* 2. Macro compliance widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Calorie Compliancy */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Flame className="h-4 w-4 text-amber-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Daily Calorie Target</span>
            </div>
            <div>
              <span className="text-lg font-black text-slate-800 font-mono">{avgCals}</span>
              <span className="text-slate-400 text-xs"> / {activeClient.dailyCalorieGoal} kcal/day</span>
            </div>
            <div className="w-40 bg-slate-100 rounded-full h-1.5 mt-2">
              <div 
                className={`h-1.5 rounded-full transition-all ${
                  calCompliance > 110 ? 'bg-rose-500' : calCompliance > 85 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(calCompliance, 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <span className={`text-2xl font-black font-mono ${
              calCompliance > 110 ? 'text-rose-600' : calCompliance > 85 ? 'text-emerald-600' : 'text-amber-500'
            }`}>
              {calCompliance}%
            </span>
            <span className="block text-[9px] uppercase font-bold text-slate-400">Of Goal met</span>
          </div>
        </div>

        {/* Protein Compliancy */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Dumbbell className="h-4 w-4 text-indigo-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Protein Match Goal</span>
            </div>
            <div>
              <span className="text-lg font-black text-slate-800 font-mono">{avgProt}g</span>
              <span className="text-slate-400 text-xs"> / {activeClient.dailyProteinGoal}g/day</span>
            </div>
            <div className="w-40 bg-slate-100 rounded-full h-1.5 mt-2">
              <div 
                className={`h-1.5 rounded-full transition-all ${
                  protCompliance > 110 ? 'bg-indigo-600' : protCompliance > 85 ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                style={{ width: `${Math.min(protCompliance, 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <span className={`text-2xl font-black font-mono ${
              protCompliance > 110 ? 'text-indigo-600' : protCompliance > 85 ? 'text-emerald-600' : 'text-amber-500'
            }`}>
              {protCompliance}%
            </span>
            <span className="block text-[9px] uppercase font-bold text-slate-400">Of Goal met</span>
          </div>
        </div>

        {/* Subscription details */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between shadow-sm md:col-span-2 lg:col-span-1">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Target className="h-4 w-4 text-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider">Subscription Tier Plan</span>
            </div>
            <div className="text-base font-black text-slate-850 uppercase flex items-center gap-1">
              👑 {activeClient.planType} Package
            </div>
            <span className="text-[10px] text-slate-400 leading-normal block pt-1 font-semibold">
              {activeClient.planType === 'Elite' ? '✅ Premium proteins & premium ingredients allowed.' : '🥩 Standard macros list enabled.'}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Daily Meal Grid Planner */}
      <div className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Customize Days & Sliders</h3>
            <p className="text-xs text-slate-400 mt-0.5">Toggle delivery, select alternative presets, or swap proteins and carbs below.</p>
          </div>
        </div>

        {DAYS.map((day) => {
          const dayMeals = mealsByDay[day];
          const hasSkippedEverything = dayMeals.every(m => m.isSkipped);

          return (
            <div 
              key={day} 
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                hasSkippedEverything 
                  ? 'border-slate-100 bg-slate-50 opacity-65'
                  : 'border-slate-200 bg-white'
              }`}
            >
              {/* Day Header */}
              <div className="bg-slate-50/70 border-b border-slate-100 px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-800">{day}</span>
                  {hasSkippedEverything && (
                    <span className="text-[9px] uppercase font-black tracking-widest text-slate-400 bg-slate-200/50 px-2.5 py-0.5 rounded">
                      💤 Delivery Paused
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    // Toggle skips for all day slot meals
                    dayMeals.forEach(m => {
                      if (m.isSkipped !== !hasSkippedEverything) {
                        toggleSkip(m.id);
                      }
                    });
                  }}
                  className="text-[10px] font-black uppercase text-slate-400 hover:text-emerald-700 transition-colors"
                >
                  {hasSkippedEverything ? 'Enable All Day' : 'Pause Entire Day'}
                </button>
              </div>

              {/* Course Columns split */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                {dayMeals.map((meal) => {
                  const presetForCourse = PRESETS.filter(p => p.course === meal.course);
                  const mealStats = calculateMealStats(meal);

                  return (
                    <div 
                      key={meal.id} 
                      className={`relative rounded-xl border p-4 space-y-3 transition-all ${
                        meal.isSkipped 
                          ? 'border-slate-150 bg-slate-50/50 text-slate-400 opacity-60' 
                          : 'border-slate-200/80 bg-white'
                      }`}
                    >
                      {/* Course Header & Pause button */}
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-[11px] uppercase tracking-widest font-extrabold text-slate-400">
                          {meal.course}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSkip(meal.id)}
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                            meal.isSkipped 
                              ? 'bg-emerald-50 text-emerald-750 border border-emerald-100 font-extrabold' 
                              : 'bg-slate-105 hover:bg-slate-200 text-slate-500'
                          }`}
                        >
                          {meal.isSkipped ? 'Include' : 'Skip Slot'}
                        </button>
                      </div>

                      {meal.isSkipped ? (
                        <div className="py-6 text-center text-xs text-slate-400 space-y-1">
                          <p className="font-semibold text-slate-550">Skipping this choice</p>
                          <p className="text-[10px]">No delivery planned for this slot.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* Recipe Selection Preset dropdown */}
                          <div className="space-y-1">
                            <label className="block text-[9px] uppercase font-bold text-slate-400">
                              Recipe Choice
                            </label>
                            <select
                              value={meal.presetName}
                              onChange={(e) => changeMealPreset(meal.id, e.target.value)}
                              className="w-full text-xs font-extrabold border-slate-200/80 rounded bg-white p-1.5 text-slate-800 cursor-pointer focus:outline-none focus:border-emerald-500"
                            >
                              {presetForCourse.map(p => (
                                <option key={p.name} value={p.name}>{p.name}</option>
                              ))}
                            </select>
                          </div>

                          {/* Ingredient fine tuning */}
                          <div className="space-y-2 pt-1 border-t border-slate-50">
                            {/* Protein swap */}
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9px] uppercase font-extrabold text-slate-400">🥩 Protein:</span>
                              <select
                                value={meal.protein}
                                onChange={(e) => updateMealCustomization(meal.id, { protein: e.target.value })}
                                className="text-xs border-none p-0 pr-5 bg-transparent font-bold text-slate-700 focus:ring-0 focus:outline-none cursor-pointer"
                              >
                                {proteinsList.map(p => (
                                  <option key={p} value={p}>{p}</option>
                                ))}
                              </select>
                            </div>

                            {/* Veggie swap */}
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9px] uppercase font-extrabold text-slate-400">🥦 Veggie:</span>
                              <select
                                value={meal.vegetable}
                                onChange={(e) => updateMealCustomization(meal.id, { vegetable: e.target.value })}
                                className="text-xs border-none p-0 pr-5 bg-transparent font-bold text-slate-700 focus:ring-0 focus:outline-none cursor-pointer"
                              >
                                <option value="None">None</option>
                                {vegList.map(v => (
                                  <option key={v} value={v}>{v}</option>
                                ))}
                              </select>
                            </div>

                            {/* Carb swap */}
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[9px] uppercase font-extrabold text-slate-400 font-sans">🍚 Carb:</span>
                              <select
                                value={meal.carb}
                                onChange={(e) => updateMealCustomization(meal.id, { carb: e.target.value })}
                                className="text-xs border-none p-0 pr-5 bg-transparent font-bold text-slate-750 focus:ring-0 focus:outline-none cursor-pointer"
                              >
                                {carbList.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Individual Meal Stats */}
                          <div className="bg-slate-50 border border-slate-100 rounded-lg p-2 flex justify-between items-center text-[10px] font-mono font-bold text-slate-500">
                            <span className="text-slate-400">Macros:</span>
                            <span className="text-slate-700">{mealStats.macros.calories} kcal</span>
                            <span>•</span>
                            <span className="text-slate-700">{mealStats.macros.protein}g P</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Large Save Confirmation Screen */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
        <Lock className="h-8 w-8 text-slate-350 mx-auto" />
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">Finalize Weekly Meal Plan Selections</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Ready to confirm? Once locked, your selections are received on the kitchen's inventory system and updated inside the cooking queue.
          </p>
        </div>

        <div>
          <a 
           href={`https://paystack.shop/pay/5l0rrwp1-z?amount=${totalMeals * 250}`}
           target="_blank"
           rel="noopener noreferrer"
          >
          <button
            type="button"
            onClick={handleLockChoices}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 text-xs uppercase tracking-wider transition-all cursor-pointer shadow flex items-center gap-2 mx-auto"
          >
            <CheckCircle className="h-4 w-4" />
            Lock In and Submit My Weekly Boxes 🚀
          </button>
          </a>
        </div>

        {simulationSuccess && (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl max-w-md mx-auto font-bold uppercase text-[10px] tracking-wider text-emerald-800">
            ✔ Choices Dispatched successfully! Switch back to the "Kitchen Admin Backend" role to view the newly recalculated logistics and cost reports.
          </div>
        )}
      </div>

    </div>
  );
}
