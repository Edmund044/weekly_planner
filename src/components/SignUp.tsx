import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

export default function SignUp() {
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
    const navigate = useNavigate();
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
    navigate('/customer-portal');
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
    const navigate = useNavigate();
    navigate('/customer-portal');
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
        <div className="relative z-10 space-y-5">

          {/* New Grid section: Form inputs & current active info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200/50">

            {/* Right Col: Interactive intake & edit Form (7 cols) */}
            <div className="lg:col-span-12 bg-white/50 border border-slate-200/40 rounded-xl p-4.5 space-y-4">
              <form onSubmit={isNewProfileMode ? handleAddNewSubscriber : handleUpdateSubscriber} className="space-y-3.5">
                <div className="flex items-center justify-between border-b border-indigo-50 pb-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    {isNewProfileMode ? <UserPlus className="h-3.5 w-3.5 text-emerald-600" /> : <Save className="h-3.5 w-3.5 text-indigo-600" />}
                    {isNewProfileMode ? "Onboard New Account" : "Sign Up"}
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




    </div>
  );
}
