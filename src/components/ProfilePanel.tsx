import React, { useState } from 'react';
import { useMealStore } from '../store/mealStore';
import { DAYS, COURSES, INGREDIENTS } from '../data/meals';
import { calculateMealStats, findIngredient } from '../lib/mealCalculations';
import {
  User,
  ShoppingBag,
  FileText,
  Save,
  Trash2,
  FolderOpen,
  DollarSign,
  CheckCircle,
  Download,
  Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ProfilePanel() {
  const {
    meals,
    profile,
    savedPlans,
    updateProfile,
    saveCurrentPlan,
    loadSavedPlan,
    deleteSavedPlan,
    getWeeklySummary,
    clients,
    activeClientId,
    selectClient,
    addNewClient,
    deleteClient,
    updateClientProfile,
  } = useMealStore();

  const [activeTab, setActiveTab] = useState<'clients' | 'profile' | 'shopping' | 'plans'>('clients');
  const [newPlanName, setNewPlanName] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [shoppingListDone, setShoppingListDone] = useState<Record<string, boolean>>({});

  // Client directory search states
  const [searchTerm, setSearchTerm] = useState('');
  const [newClientName, setNewClientName] = useState('');
  const [newClientPlan, setNewClientPlan] = useState<'Basic' | 'Standard' | 'Premium' | 'Elite'>('Premium');

  const weeklySummary = getWeeklySummary();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleSavePlanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    saveCurrentPlan(newPlanName);
    setNewPlanName('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Build shopping list automatically by aggregating active clients
  const buildShoppingList = () => {
    const list: Record<string, { category: string; count: number; weightGrams: number; cost: number }> = {};
    const activeClientsList = (clients || []).filter((c) => c.isActive);

    activeClientsList.forEach((client) => {
      client.meals.forEach((m) => {
        if (!m.isSkipped) {
          const parts = [
            { name: m.protein, cat: 'protein' },
            { name: m.vegetable, cat: 'vegetable' },
            { name: m.carb, cat: 'carb' },
            { name: m.sauce, cat: 'sauce' },
          ];

          parts.forEach((p) => {
            if (p.name && p.name !== 'None') {
              const ing = findIngredient(p.name);
              if (ing) {
                if (!list[ing.name]) {
                  list[ing.name] = {
                    category: ing.category,
                    count: 0,
                    weightGrams: 0,
                    cost: 0,
                  };
                }
                list[ing.name].count += 1;
                list[ing.name].weightGrams += ing.portionSizeGrams;
                list[ing.name].cost += (ing.costPerKg * ing.portionSizeGrams) / 1000;
              }
            }
          });
        }
      });
    });

    return Object.entries(list).map(([name, stats]) => ({
      name,
      category: stats.category,
      count: stats.count,
      weightKg: Math.round((stats.weightGrams / 1000) * 100) / 100,
      estimatedCost: Math.round(stats.cost * 100) / 100,
    }));
  };

  const shoppingList = buildShoppingList();

  const toggleShoppingItem = (name: string) => {
    setShoppingListDone((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  // Export CSV of the currently active client meals
  const exportToCSV = () => {
    let csv = 'Day,Course,Selected Recipe,Is Skipped,Protein,Vegetable,Carb,Sauce,Estimated Calories,Protein (g),Carbs (g),Fat (g),Cost\n';
    meals.forEach((m) => {
      const stats = calculateMealStats(m);
      csv += `"${m.day}","${m.course}","${m.presetName}",${m.isSkipped},"${m.protein}","${m.vegetable}","${m.carb}","${m.sauce}",${stats.macros.calories},${stats.macros.protein},${stats.macros.carbs},${stats.macros.fat},${stats.cost}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${profile.name.replace(/\s+/g, '_')}_Weekly_Meal_Plan.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const printMealPlan = () => {
    window.print();
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white" id="customer-profile-card">
      {/* Navigation tabs */}
      <div className="flex border-b border-slate-200 bg-slate-50/50 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('clients')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-[10px] uppercase font-bold tracking-wider border-b-2 transition-colors cursor-pointer min-w-max ${
            activeTab === 'clients'
              ? 'border-emerald-600 text-emerald-600 bg-white font-black'
              : 'border-transparent text-slate-400 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-clients-director"
        >
          <Users className="h-3.5 w-3.5" />
          👥 Clients ({clients.length})
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-[10px] uppercase font-bold tracking-wider border-b-2 transition-colors cursor-pointer min-w-max ${
            activeTab === 'profile'
              ? 'border-emerald-600 text-emerald-600 bg-white font-black'
              : 'border-transparent text-slate-400 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-profile-settings"
        >
          <User className="h-3.5 w-3.5" />
          Plan Detail
        </button>
        <button
          onClick={() => setActiveTab('shopping')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-[10px] uppercase font-bold tracking-wider border-b-2 transition-colors cursor-pointer min-w-max ${
            activeTab === 'shopping'
              ? 'border-emerald-600 text-emerald-600 bg-white font-black'
              : 'border-transparent text-slate-400 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-shopping-list"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Shopping List
        </button>
        <button
          onClick={() => setActiveTab('plans')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-3 text-[10px] uppercase font-bold tracking-wider border-b-2 transition-colors cursor-pointer min-w-max ${
            activeTab === 'plans'
              ? 'border-emerald-600 text-emerald-600 bg-white font-black'
              : 'border-transparent text-slate-400 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-saved-plans"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          Presets
        </button>
      </div>

      <div className="p-6">
        <AnimatePresence mode="wait">
          
          {/* CLIENTS BASE DIRECTORY TAB */}
          {activeTab === 'clients' && (
            <motion.div
              key="clients"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
              id="clients-manager-tab-content"
            >
              {/* Stats overview banner */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block font-sans">Kitchen Subscription Ledger</span>
                <div className="grid grid-cols-3 gap-2 text-center font-mono py-1">
                  <div className="bg-white border border-slate-100 rounded p-1.5">
                    <span className="text-[8px] text-slate-400 font-sans font-bold uppercase block">Total Clients</span>
                    <span className="text-xs font-black text-slate-700">{clients.length}</span>
                  </div>
                  <div className="bg-white border border-slate-100 rounded p-1.5">
                    <span className="text-[8px] text-slate-400 font-sans font-bold uppercase block">Active Cook</span>
                    <span className="text-xs font-black text-emerald-600">
                      {clients.filter(c => c.isActive).length}
                    </span>
                  </div>
                  <div className="bg-white border border-slate-100 rounded p-1.5">
                    <span className="text-[8px] text-slate-400 font-sans font-bold uppercase block">Avg Cost</span>
                    <span className="text-xs font-black text-slate-700">
                      ${clients.filter(c => c.isActive).length > 0 
                        ? (weeklySummary.batchTotalCost / clients.filter(c => c.isActive).length).toFixed(2)
                        : '0.00'
                      }
                    </span>
                  </div>
                </div>
              </div>

              {/* Add New Subscriber Quick Form */}
              <div className="border border-dashed border-slate-200 rounded-lg p-3 bg-slate-50/50 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">➕ Add New Subscriber</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="E.g. Elena Cooper"
                    className="flex-1 rounded border border-slate-200 px-2 py-1.5 text-xs text-slate-800 bg-white focus:outline-none focus:border-emerald-500 font-medium"
                    value={newClientName}
                    onChange={(e) => setNewClientName(e.target.value)}
                  />
                  <select
                    className="rounded border border-slate-200 px-2 py-1.5 text-xs text-slate-800 bg-white focus:outline-none focus:border-emerald-500 font-bold"
                    value={newClientPlan}
                    onChange={(e) => setNewClientPlan(e.target.value as any)}
                  >
                    <option value="Basic">Basic</option>
                    <option value="Standard">Standard</option>
                    <option value="Premium">Premium</option>
                    <option value="Elite">Elite</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newClientName.trim()) return;
                      addNewClient(newClientName, newClientPlan);
                      setNewClientName('');
                    }}
                    className="rounded bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold transition-all cursor-pointer uppercase tracking-wider text-[10px]"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Filter search directory input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="🔍 Search clients database..."
                  className="w-full rounded border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 bg-white"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Scrollable list */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {clients
                  .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((c) => {
                    const isSelected = c.id === activeClientId;
                    const clientCost = c.meals.filter(m => !m.isSkipped).reduce((tot, m) => {
                      const st = calculateMealStats(m);
                      return tot + st.cost;
                    }, 0);
                    const mealPlacements = c.meals.filter(m => !m.isSkipped).length;

                    return (
                      <div
                        key={c.id}
                        className={`p-3 rounded-lg border transition-all flex flex-col gap-2 ${
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/20 shadow-sm ring-1 ring-emerald-500/10'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex gap-2">
                            <div className={`h-8 w-8 rounded-full font-bold text-xs flex items-center justify-center shrink-0 uppercase ${
                              isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              {c.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold block truncate text-slate-800">{c.name}</span>
                              <span className="text-[10px] text-slate-400 block truncate">{c.email}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-black text-slate-800 block font-mono">
                              ${clientCost.toFixed(2)}
                            </span>
                            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                              {c.planType} Tier
                            </span>
                          </div>
                        </div>

                        {/* Drop-off and Contact Details for Kitchen Delivery */}
                        {(c.dropoffLocation || c.contact || c.notes) && (
                          <div className="bg-slate-50 border border-slate-100/60 rounded px-2.5 py-1.5 text-[10px] space-y-1 text-slate-500 font-sans mt-0.5">
                            {c.contact && (
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-slate-400">📞 TEL:</span>
                                <span className="font-bold text-slate-700">{c.contact}</span>
                              </div>
                            )}
                            {c.dropoffLocation && (
                              <div className="flex items-start gap-1.5">
                                <span className="font-extrabold text-slate-400 shrink-0">📍 LOC:</span>
                                <span className="font-medium text-slate-600 leading-normal">{c.dropoffLocation}</span>
                              </div>
                            )}
                            {c.notes && (
                              <div className="border-t border-slate-200/50 pt-1 mt-1 text-[9px] leading-relaxed italic text-slate-450">
                                📝 Notes: "{c.notes}"
                              </div>
                            )}
                          </div>
                        )}

                        {/* Interactive Footer Controls */}
                        <div className="flex items-center justify-between border-t border-slate-100/80 pt-2 text-[10px] gap-2">
                          <button
                            type="button"
                            onClick={() => updateClientProfile(c.id, { isActive: !c.isActive })}
                            className={`px-2 py-0.5 rounded font-bold uppercase transition-all cursor-pointer ${
                              c.isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                            }`}
                          >
                            {c.isActive ? '● Active' : '○ Suspended'}
                          </button>

                          <div className="text-slate-400 font-bold whitespace-nowrap">
                            {mealPlacements} Meals
                          </div>

                          <div className="flex items-center gap-1.5 ml-auto">
                            <button
                              type="button"
                              onClick={() => {
                                selectClient(c.id);
                                document.getElementById('planner-section-root')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className={`px-2 py-1 rounded text-[9px] uppercase font-black tracking-wider transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {isSelected ? 'Editing' : 'Load Planner'}
                            </button>
                            {clients.length > 1 && (
                              <button
                                type="button"
                                onClick={() => deleteClient(c.id)}
                                className="text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded p-1 transition-all cursor-pointer"
                                title="Remove Client"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          )}

          {/* ACTIVE CLIENT SETTINGS TAB */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              <form onSubmit={handleSaveProfile} className="space-y-4 font-sans">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-medium"
                      value={profile.name}
                      onChange={(e) => updateProfile({ name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Delivery Plan
                    </label>
                    <select
                      className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-semibold"
                      value={profile.planType}
                      onChange={(e) => {
                        const newPlan = e.target.value as any;
                        updateProfile({ planType: newPlan });
                        // Also sync active client info
                        updateClientProfile(activeClientId, { planType: newPlan });
                      }}
                    >
                      <option value="Basic">Basic ($10/week cost limit)</option>
                      <option value="Standard">Standard ($15/week cost limit)</option>
                      <option value="Premium">Premium ($25/week cost limit)</option>
                      <option value="Elite">Elite (No cost limits)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Email Address
                  </label>
                  <input
                    type="email"
                    className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-medium"
                    value={profile.email}
                    onChange={(e) => {
                      updateProfile({ email: e.target.value });
                      updateClientProfile(activeClientId, { email: e.target.value });
                    }}
                  />
                </div>

                {/* subscriber bulk adjustment slider */}
                <div className="bg-emerald-50/40 border border-emerald-100 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      👥 Subscriber Pool Size
                    </label>
                    <span className="text-xs font-black font-mono text-emerald-700 bg-white border border-emerald-200 px-2.5 py-1 rounded">
                      {profile.subscriberCount || 50} Clients
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal font-sans">
                    Modifying this scale adds/removes unique simulated customer entries with full customizable meal profiles dynamically.
                  </p>
                  <div className="flex gap-4 items-center">
                    <input
                      type="range"
                      min="1"
                      max="150"
                      className="flex-1 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      value={profile.subscriberCount || 50}
                      onChange={(e) => updateProfile({ subscriberCount: Number(e.target.value) })}
                    />
                    <input
                      type="number"
                      min="1"
                      className="w-20 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-bold font-mono text-center"
                      value={profile.subscriberCount || 50}
                      onChange={(e) => updateProfile({ subscriberCount: Math.max(1, Number(e.target.value)) })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Daily Calorie Goal (kcal)
                    </label>
                    <input
                      type="number"
                      className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-medium font-mono"
                      value={profile.dailyCalorieGoal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateProfile({ dailyCalorieGoal: val });
                        updateClientProfile(activeClientId, { dailyCalorieGoal: val });
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Daily Protein Goal (g)
                    </label>
                    <input
                      type="number"
                      className="mt-1.5 w-full rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-medium font-mono"
                      value={profile.dailyProteinGoal}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        updateProfile({ dailyProteinGoal: val });
                        updateClientProfile(activeClientId, { dailyProteinGoal: val });
                      }}
                    />
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-200 pt-5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-705">Export Commands</h4>
                  <p className="text-[11px] text-slate-400 mb-3 block">Extract this client's meal selection grid or trigger local printing outputs.</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={exportToCSV}
                      className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="h-3 w-3 text-slate-400" />
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={printMealPlan}
                      className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-1.5 text-[11px] uppercase tracking-wider font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <FileText className="h-3 w-3 text-slate-400" />
                      Print Plan (PDF)
                    </button>
                  </div>
                </div>

                {/* Logistics overview box */}
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 mt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700">Business Logistics Overview</span>
                    <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded">
                      {profile.planType} Bound Limit
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-slate-200 pt-3">
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Single Customer Cost</span>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-500">Per Course:</span>
                          <span className="font-bold text-slate-700">${weeklySummary.mealsOrdered > 0 ? (weeklySummary.totalCost / weeklySummary.mealsOrdered).toFixed(2) : '0.00'}</span>
                        </div>
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-500">Daily Avg:</span>
                          <span className="font-bold text-slate-600">${(weeklySummary.totalCost / 7).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-mono text-emerald-600 font-bold border-t border-slate-200/60 pt-1">
                          <span>Weekly Total:</span>
                          <span>${weeklySummary.totalCost.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 md:border-l md:border-slate-200 md:pl-4">
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider block">👥 Total prep run ({clients.filter(c => c.isActive).length})</span>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-500">Batches to Cook:</span>
                          <span className="font-bold text-slate-700">{weeklySummary.batchMealsOrdered} meals</span>
                        </div>
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-500">Daily Cost:</span>
                          <span className="font-bold text-slate-600">${(weeklySummary.batchTotalCost / 7).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-mono text-emerald-700 font-black border-t border-slate-200/60 pt-1">
                          <span>Grand Budget:</span>
                          <span>${weeklySummary.batchTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </motion.div>
          )}

          {/* SHOPPING CHECKS TAB */}
          {activeTab === 'shopping' && (
            <motion.div
              key="shopping"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Automated Ingredient Logistics</h3>
                  <p className="text-[11px] text-slate-400">Total physical weights aggregated from all active customer customized plans.</p>
                </div>
                <span className="text-[10px] uppercase font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded font-mono">
                  {shoppingList.length} Items
                </span>
              </div>

              {shoppingList.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-lg">
                  <ShoppingBag className="h-6 w-6 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500 mt-2 font-sans">No ingredients needed. Make sure you have active subscribers and customized dishes turned on!</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {shoppingList.map((item) => {
                    const done = !!shoppingListDone[item.name];
                    return (
                      <div
                        key={item.name}
                        onClick={() => toggleShoppingItem(item.name)}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                          done
                            ? 'border-slate-200 bg-slate-50/50 text-slate-400 opacity-60 line-through'
                            : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle className={`h-4 w-4 shrink-0 p-0.5 ${done ? 'text-slate-400' : 'text-slate-200 hover:text-emerald-600'}`} />
                          <div className="min-w-0">
                            <span className="text-xs font-bold block truncate">{item.name}</span>
                            <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                              {item.category}
                            </span>
                          </div>
                        </div>
                        <div className="text-right whitespace-nowrap shrink-0">
                          <span className="text-xs font-bold block font-mono">{item.weightKg} kg</span>
                          <span className="text-[9px] text-slate-400 font-semibold font-mono block">
                            Est. ${item.estimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* MASTER PRESETS CONFIGS */}
          {activeTab === 'plans' && (
            <motion.div
              key="plans"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              <form onSubmit={handleSavePlanSubmit} className="flex gap-2 mb-5">
                <input
                  type="text"
                  placeholder="E.g. Low-carb High-protein Week..."
                  className="flex-1 rounded-md border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none bg-white font-medium"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                />
                <button
                  type="submit"
                  className="rounded bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs uppercase tracking-wider font-bold transition-all flex items-center gap-1.5 cursor-pointer text-[10px]"
                  id="btn-save-current-plan"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Preset
                </button>
              </form>

              {saveSuccess && (
                <div className="mb-4 text-[10px] uppercase tracking-wider font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 p-2.5 rounded text-center">
                  ✔ Preset Successfully Saved to Local Storage!
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Load Preset Plan Configurations
                </h4>

                {savedPlans.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-lg text-slate-400 text-xs">
                    No plan configurations stored yet. Enter a name above to back up current sliders.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                    {savedPlans.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-all font-sans"
                      >
                        <div>
                          <span className="text-xs font-bold text-slate-800">{p.name}</span>
                          <div className="flex gap-2 mt-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                            <span>{p.profile.planType} Tier</span>
                            <span>•</span>
                            <span>{new Date(p.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => loadSavedPlan(p.id)}
                            className="bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 rounded px-2.5 py-1 text-[10px] uppercase font-bold transition-all cursor-pointer"
                          >
                            Load
                          </button>
                          <button
                            onClick={() => deleteSavedPlan(p.id)}
                            className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded p-1 transition-all cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
