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

    DAYS.forEach(day => {
      let dayCals = 0;
      let dayProt = 0;
      let hasOrdered = false;

      meals.filter(m => m.day === day).forEach(m => {
        if (!m.isSkipped) {
          hasOrdered = true;
          const stats = calculateMealStats(m);
          dayCals += stats.macros.calories;
          dayProt += stats.macros.protein;
        }
      });

      if (hasOrdered) {
        activeDays++;
        totalCals += dayCals;
        totalProt += dayProt;
      }
    });

    const avgCals = activeDays > 0 ? Math.round(totalCals / activeDays) : 0;
    const avgProt = activeDays > 0 ? Math.round(totalProt / activeDays) : 0;

    return { avgCals, avgProt };
  };

  const { avgCals, avgProt } = calculateAggregateAverages();

  // Compliance scores
  const calCompliance = activeClient.dailyCalorieGoal > 0 
    ? Math.round((avgCals / activeClient.dailyCalorieGoal) * 100) 
    : 0;

  const protCompliance = activeClient.dailyProteinGoal > 0 
    ? Math.round((avgProt / activeClient.dailyProteinGoal) * 100) 
    : 0;

  const handleLockChoices = () => {
    setSimulationSuccess(true);
    setTimeout(() => {
      setSimulationSuccess(false);
    }, 4000);
  };

  return (
    <div className="space-y-6 font-sans text-slate-800" id="subscriber-portal-root">
      
      {/* 1. Header Branded Simulation Info */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <CalendarDays className="h-24 w-24 text-emerald-800" />
        </div>
        <div className="relative z-10 space-y-5">
          {/* Header pill & Title - first child element */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
              <Sparkles className="h-3 w-3" />
              Subscriber Intake & Profile Matrix
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-800">
              Interactive Subscriber Account Portal
            </h2>
            <p className="text-xs text-slate-500 leading-normal max-w-xl">
              Add new delivery profiles, contact phone details, drop-off locations, and other special preferences. Subscribers customize meals below, and findings cascade dynamically to the kitchen admin backend.
            </p>
          </div>

          {/* Switch Active Simulating Client Dropdown - div:nth-of-type(2) matching focused path */}
          <div className="pt-2.5 border-t border-slate-200/60 max-w-full flex flex-col md:flex-row md:items-center gap-3">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider whitespace-nowrap">
              Active Customer Account:
            </label>
            <select
              value={activeClientId}
              onChange={(e) => {
                setIsNewProfileMode(false);
                selectClient(e.target.value);
              }}
              className="flex-1 max-w-md rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer shadow-sm"
            >
              {clients.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.planType} Tier) - Contact: {c.contact || 'None'}
                </option>
              ))}
            </select>
            
            {/* Quick Action triggers */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleEnterNewMode}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 text-xs uppercase flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Intake New User
              </button>
            </div>
          </div>

          {/* New Grid section: Form inputs & current active info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200/50">
            {/* Left Col: Current Profile quick view (5 cols) */}
            <div className="lg:col-span-5 bg-white/75 rounded-xl border border-slate-200/60 p-4 space-y-3">
              <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wide">
                Current Active Profile Details
              </h4>
              
              <div className="space-y-2 border-b border-slate-100 pb-3">
                <div className="text-sm font-black text-slate-800">{activeClient.name}</div>
                <div className="inline-flex py-0.5 px-2 bg-emerald-50 text-emerald-700 rounded-full font-extrabold text-[9px] uppercase tracking-wide">
                  💎 {activeClient.planType} Tier Plan
                </div>
              </div>

              {/* Contact, Delivery location & other details info */}
              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-400">Contact Number / info</span>
                    <span className="font-semibold text-slate-700">
                      {activeClient.contact || <span className="text-slate-350 italic">No contact specified</span>}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-400">Drop-off / Delivery Location</span>
                    <span className="font-semibold text-slate-700">
                      {activeClient.dropoffLocation || <span className="text-slate-350 italic">No address provided</span>}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MessageSquare className="h-4 w-4 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] uppercase font-bold text-slate-400">Important Instructions</span>
                    <p className="text-slate-600 mt-0.5 italic text-[11px] leading-relaxed">
                      "{activeClient.notes || 'None specified.'}"
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col: Interactive intake & edit Form (7 cols) */}
            <div className="lg:col-span-7 bg-white/50 border border-slate-200/40 rounded-xl p-4.5 space-y-4">
              <form onSubmit={isNewProfileMode ? handleAddNewSubscriber : handleUpdateSubscriber} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    {isNewProfileMode ? <UserPlus className="h-3.5 w-3.5 text-emerald-600" /> : <Save className="h-3.5 w-3.5 text-indigo-600" />}
                    {isNewProfileMode ? "Onboard New Account" : "Customize Current Profile Details"}
                  </span>
                  {isNewProfileMode && (
                    <button
                      type="button"
                      onClick={() => setIsNewProfileMode(false)}
                      className="text-[10px] text-rose-500 font-bold hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {/* Form fields layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-400">Full Name *</label>
                    <input
                      type="text"
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      placeholder="Subscriber full name"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-400">Contact Telephone</label>
                    <input
                      type="text"
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      placeholder="e.g. +1 555-019-2834"
                      value={formContact}
                      onChange={(e) => setFormContact(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-slate-400">Drop-off Delivery Address</label>
                    <input
                      type="text"
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      placeholder="e.g. 102 Blue Ridge Rd, Front Door box"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-400">Calorie Target (kcal)</label>
                    <input
                      type="number"
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-850 font-medium focus:outline-none"
                      value={formCalorieGoal}
                      onChange={(e) => setFormCalorieGoal(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-400">Protein Target (g)</label>
                    <input
                      type="number"
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-850 font-medium focus:outline-none"
                      value={formProteinGoal}
                      onChange={(e) => setFormProteinGoal(Number(e.target.value))}
                    />
                  </div>

                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-[9px] uppercase font-bold text-slate-400 font-sans">Dietary preferences / delivery notes</label>
                    <textarea
                      rows={2}
                      className="w-full text-xs rounded-lg border border-slate-200 bg-white p-2 text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      placeholder="Allergies, door codes, gate details..."
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-[10px] text-rose-600 font-bold bg-rose-50 p-2 rounded">
                    🚨 {formError}
                  </p>
                )}
                {formSuccessMessage && (
                  <p className="text-[10px] text-emerald-700 font-bold bg-emerald-50 p-2 rounded">
                    ✔ {formSuccessMessage}
                  </p>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-4.5 py-2 text-xs uppercase cursor-pointer flex items-center gap-1.5 transition-all"
                  >
                    {isNewProfileMode ? <UserPlus className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                    {isNewProfileMode ? "Onboard Subscriber" : "Save Profile Details"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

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
          <button
            type="button"
            onClick={handleLockChoices}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 text-xs uppercase tracking-wider transition-all cursor-pointer shadow flex items-center gap-2 mx-auto"
          >
            <CheckCircle className="h-4 w-4" />
            Lock In and Submit My Weekly Boxes 🚀
          </button>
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
