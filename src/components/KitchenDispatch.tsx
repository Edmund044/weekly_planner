import React, { useState, useMemo } from 'react';
import { useMealStore } from '../store/mealStore';
import { DAYS, COURSES } from '../data/meals';
import { calculateMealStats } from '../lib/mealCalculations';
import { 
  ChefHat, 
  Truck, 
  Package, 
  Search, 
  Phone, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  ListFilter, 
  RefreshCw, 
  Flame, 
  Clock, 
  ClipboardList 
} from 'lucide-react';

export default function KitchenDispatch() {
  const { 
    clients, 
    updateMealStatus, 
    batchUpdateMealsStatus 
  } = useMealStore();

  const [selectedDay, setSelectedDay] = useState<string>('Monday');
  const [selectedCourse, setSelectedCourse] = useState<string>('All'); // 'All' | 'Breakfast' | 'Lunch' | 'Dinner'
  const [selectedStatus, setSelectedStatus] = useState<string>('All'); // 'All' | 'pending' | 'preparing' | 'prepared' | 'dispatched'
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter active subscribers only
  const activeClients = useMemo(() => {
    return (clients || []).filter(c => c.isActive);
  }, [clients]);

  // Toast helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Get active meal items for selected Day (and selected Course filter)
  const mealsList = useMemo(() => {
    const list: Array<{
      clientName: string;
      clientId: string;
      contact?: string;
      dropoffLocation?: string;
      notes?: string;
      meal: typeof clients[0]['meals'][0];
    }> = [];

    activeClients.forEach((client) => {
      client.meals.forEach((m) => {
        if (m.day === selectedDay && !m.isSkipped) {
          if (selectedCourse === 'All' || m.course === selectedCourse) {
            list.push({
              clientName: client.name,
              clientId: client.id,
              contact: client.contact,
              dropoffLocation: client.dropoffLocation,
              notes: client.notes,
              meal: m
            });
          }
        }
      });
    });

    return list;
  }, [activeClients, selectedDay, selectedCourse]);

  // Compute status counts for the current filtered View (based on Day + Course)
  const stats = useMemo(() => {
    let pending = 0;
    let preparing = 0;
    let prepared = 0;
    let dispatched = 0;

    mealsList.forEach((item) => {
      const status = item.meal.status || 'pending';
      if (status === 'preparing') preparing++;
      else if (status === 'prepared') prepared++;
      else if (status === 'dispatched') dispatched++;
      else pending++;
    });

    return {
      total: mealsList.length,
      pending,
      preparing,
      prepared,
      dispatched
    };
  }, [mealsList]);

  // Apply filters: search query and status filtering
  const filteredMeals = useMemo(() => {
    return mealsList.filter((item) => {
      // Status Match
      const itemStatus = item.meal.status || 'pending';
      if (selectedStatus !== 'All' && itemStatus !== selectedStatus) {
        return false;
      }

      // Search Match (Client Name, Address, Contact, or Preset/Ingredients)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesClient = item.clientName.toLowerCase().includes(query) ||
          (item.contact || '').toLowerCase().includes(query) ||
          (item.dropoffLocation || '').toLowerCase().includes(query) ||
          (item.notes || '').toLowerCase().includes(query);

        const matchesMeal = item.meal.presetName.toLowerCase().includes(query) ||
          item.meal.protein.toLowerCase().includes(query) ||
          item.meal.vegetable.toLowerCase().includes(query) ||
          item.meal.carb.toLowerCase().includes(query);

        return matchesClient || matchesMeal;
      }

      return true;
    });
  }, [mealsList, selectedStatus, searchQuery]);

  // Handlers for individual transitions
  const handleTransition = (clientId: string, mealId: string, currentStatus: string | undefined) => {
    let nextStatus: 'pending' | 'preparing' | 'prepared' | 'dispatched' = 'pending';
    
    if (!currentStatus || currentStatus === 'pending') {
      nextStatus = 'preparing';
    } else if (currentStatus === 'preparing') {
      nextStatus = 'prepared';
    } else if (currentStatus === 'prepared') {
      nextStatus = 'dispatched';
    } else {
      nextStatus = 'pending'; // loop back
    }

    updateMealStatus(clientId, mealId, nextStatus);
    
    // Aesthetic notification
    const labels = {
      preparing: '🍳 Started prep cooking',
      prepared: '📦 Portion packed & styled',
      dispatched: '🚚 Dispatched with courier',
      pending: '🔄 Reset to pending schedule'
    };
    triggerToast(`${labels[nextStatus]}`);
  };

  // Reset all for the day
  const handleResetDay = () => {
    batchUpdateMealsStatus(selectedDay, 'pending');
    triggerToast(`🔄 Reset all active meals for ${selectedDay} to Pending.`);
  };

  const handleBatchPrep = () => {
    // We update all meals matching the current day
    batchUpdateMealsStatus(selectedDay, 'preparing');
    triggerToast(`🍳 Transitioned all active meals for ${selectedDay} to PREPARING status.`);
  };

  const handleBatchDispatch = () => {
    // For every active client, any meal on the given day that is 'prepared' gets dispatched, or we dispatch all for ease
    activeClients.forEach((client) => {
      client.meals.forEach((m) => {
        if (m.day === selectedDay && !m.isSkipped && m.status === 'prepared') {
          updateMealStatus(client.id, m.id, 'dispatched');
        }
      });
    });
    triggerToast(`🚚 Dispatched all cooked and packed meal boxes for ${selectedDay}!`);
  };

  return (
    <div className="space-y-6" id="kitchen-dispatch-board">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-700 text-white px-4.5 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-xs font-semibold animate-slide-up">
          <Sparkles className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Info */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <ChefHat className="h-28 w-28 text-slate-800" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-[10px] font-black uppercase tracking-wider">
              <ChefHat className="h-3 w-3 text-slate-600" />
              Kitchen Operations Desk
            </div>
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              Prepared Meals & Courier Dispatch Board
            </h2>
            <p className="text-xs text-slate-500 leading-normal max-w-2xl">
              Track nutritional components as they flow from prep counters in the kitchen to dispatched delivery couriers. Adjust single subscriber status boxes below or launch bulk logistics updates for entire shifts.
            </p>
          </div>

          {/* Bulk Fast Actions */}
          <div className="flex flex-wrap gap-2 pt-2 md:pt-0">
            <button
              onClick={handleBatchPrep}
              className="px-3.5 py-1.5 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-extrabold uppercase rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Flame className="h-3 w-3 text-amber-500" />
              Prep Whole Shift
            </button>
            <button
              onClick={handleBatchDispatch}
              className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-[11px] font-extrabold uppercase rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Truck className="h-3 w-3 text-indigo-600" />
              Dispatch Ready Boxes
            </button>
            <button
              onClick={handleResetDay}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 text-[11px] font-extrabold uppercase rounded-lg transition-all cursor-pointer"
            >
              Reset {selectedDay}
            </button>
          </div>
        </div>
      </div>

      {/* Shift Filters Selection Selector Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
        
        {/* Days filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => {
                setSelectedDay(day);
                setSelectedStatus('All');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                selectedDay === day
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 border border-slate-150 text-slate-500 hover:bg-slate-100'
              }`}
            >
              {day.slice(0,3)}
            </button>
          ))}
        </div>

        {/* Course Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {['All', 'Breakfast', 'Lunch', 'Dinner'].map((course) => (
            <button
              key={course}
              onClick={() => {
                setSelectedCourse(course);
                setSelectedStatus('All');
              }}
              className={`px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedCourse === course
                  ? 'bg-white text-slate-850 shadow-sm'
                  : 'text-slate-550 hover:text-slate-800'
              }`}
            >
              {course}
            </button>
          ))}
        </div>

      </div>

      {/* Real-time Status Progress Lanes Counters */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        
        {/* Total stats Card */}
        <div className="bg-white border border-slate-200/85 p-3.5 rounded-xl shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wide">Weekly Active Target</span>
          <div className="flex items-center justify-between">
            <span className="text-xl font-extrabold text-slate-800">{activeClients.length}</span>
            <span className="text-xs text-slate-400">subscribers</span>
          </div>
          <div className="text-[9px] text-slate-500 font-medium">Boxes prepped on {selectedDay}</div>
        </div>

        {/* Pending Card */}
        <button
          onClick={() => setSelectedStatus(selectedStatus === 'pending' ? 'All' : 'pending')}
          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer shadow-sm flex flex-col justify-between ${
            selectedStatus === 'pending'
              ? 'bg-slate-900 border-slate-950 text-white'
              : 'bg-white border-slate-200/85 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span className={`text-[10px] uppercase font-bold block tracking-wide ${selectedStatus === 'pending' ? 'text-slate-300' : 'text-slate-400'}`}>
            Pending Prep
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xl font-extrabold">{stats.pending}</span>
            <Clock className={`h-4.5 w-4.5 ${selectedStatus === 'pending' ? 'text-white' : 'text-slate-400'}`} />
          </div>
          <div className={`text-[9px] transition-colors ${selectedStatus === 'pending' ? 'text-slate-300' : 'text-slate-500'}`}>
            {selectedStatus === 'pending' ? 'Showing matches' : 'Filter by pending'}
          </div>
        </button>

        {/* Preparing Card */}
        <button
          onClick={() => setSelectedStatus(selectedStatus === 'preparing' ? 'All' : 'preparing')}
          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer shadow-sm flex flex-col justify-between ${
            selectedStatus === 'preparing'
              ? 'bg-amber-900 border-amber-950 text-white animate-pulse'
              : 'bg-amber-50/50 border-amber-200/75 text-amber-900 hover:bg-amber-50'
          }`}
        >
          <span className={`text-[10px] uppercase font-bold block tracking-wide ${selectedStatus === 'preparing' ? 'text-amber-250' : 'text-amber-700'}`}>
            Active Cooking
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xl font-extrabold">{stats.preparing}</span>
            <Flame className={`h-4.5 w-4.5 ${selectedStatus === 'preparing' ? 'text-white animate-bounce' : 'text-amber-500'}`} />
          </div>
          <div className={`text-[9px] transition-colors ${selectedStatus === 'preparing' ? 'text-amber-200' : 'text-amber-600'}`}>
            {selectedStatus === 'preparing' ? 'Showing matches' : 'Filter active pans'}
          </div>
        </button>

        {/* Prepared Card */}
        <button
          onClick={() => setSelectedStatus(selectedStatus === 'prepared' ? 'All' : 'prepared')}
          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer shadow-sm flex flex-col justify-between ${
            selectedStatus === 'prepared'
              ? 'bg-emerald-900 border-emerald-950 text-white'
              : 'bg-emerald-50/50 border-emerald-200/75 text-emerald-900 hover:bg-emerald-50'
          }`}
        >
          <span className={`text-[10px] uppercase font-bold block tracking-wide ${selectedStatus === 'prepared' ? 'text-emerald-250' : 'text-emerald-700'}`}>
            Plated & Packed
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xl font-extrabold">{stats.prepared}</span>
            <Package className={`h-4.5 w-4.5 ${selectedStatus === 'prepared' ? 'text-white' : 'text-emerald-600'}`} />
          </div>
          <div className={`text-[9px] transition-colors ${selectedStatus === 'prepared' ? 'text-emerald-200' : 'text-emerald-600'}`}>
            {selectedStatus === 'prepared' ? 'Showing matches' : 'Filter by packed'}
          </div>
        </button>

        {/* Dispatched Card */}
        <button
          onClick={() => setSelectedStatus(selectedStatus === 'dispatched' ? 'All' : 'dispatched')}
          className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer shadow-sm flex flex-col justify-between ${
            selectedStatus === 'dispatched'
              ? 'bg-indigo-900 border-indigo-950 text-white'
              : 'bg-indigo-50/50 border-indigo-200/75 text-indigo-900 hover:bg-indigo-50'
          }`}
        >
          <span className={`text-[10px] uppercase font-bold block tracking-wide ${selectedStatus === 'dispatched' ? 'text-indigo-200' : 'text-indigo-700'}`}>
            En Route
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xl font-extrabold">{stats.dispatched}</span>
            <Truck className={`h-4.5 w-4.5 ${selectedStatus === 'dispatched' ? 'text-white animate-pulse' : 'text-indigo-600'}`} />
          </div>
          <div className={`text-[9px] transition-colors ${selectedStatus === 'dispatched' ? 'text-indigo-200' : 'text-indigo-600'}`}>
            {selectedStatus === 'dispatched' ? 'Showing matches' : 'Filter dispatched'}
          </div>
        </button>

      </div>

      {/* Main Board content & Search desk */}
      <div className="bg-white border text-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
        
        {/* Search & filtering counts */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-extrabold tracking-tight text-slate-800 flex items-center gap-1.5 uppercase">
              <ClipboardList className="h-4 w-4" />
              Subscriber Delivery Run: {selectedDay} ({filteredMeals.length})
            </h3>
            {selectedStatus !== 'All' && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 uppercase">
                Filtered: status is {selectedStatus}
              </span>
            )}
          </div>

          <div className="relative max-w-sm w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="h-3.5 w-3.5 text-slate-400" />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by subscriber name, protein, address..."
              className="w-full text-xs font-semibold pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:bg-white focus:outline-none placeholder-slate-400 transition-all text-slate-755"
            />
          </div>
        </div>

        {/* Board Listings Grid / List */}
        {filteredMeals.length === 0 ? (
          <div className="text-center py-12 bg-slate-50/70 border border-dashed rounded-xl border-slate-200">
            <span className="text-2xl">📦</span>
            <div className="mt-2 text-xs font-bold text-slate-600">No active meal boxes found</div>
            <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
              Choose another day of the week, clear the search terms, or verify that filtered states match current plans.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMeals.map((item) => {
              const status = item.meal.status || 'pending';
              const mealStats = calculateMealStats(item.meal);
              
              // Status Styling definitions
              const statusConfig = {
                pending: {
                  bg: 'bg-slate-50 text-slate-600 border-slate-200',
                  color: 'text-slate-500',
                  pill: 'bg-slate-100 text-slate-600 border-slate-200',
                  btnLabel: '🍳 Start Prep Chef',
                  btnStyle: 'bg-slate-900 border-slate-900 text-white hover:bg-slate-800',
                  indicator: '●'
                },
                preparing: {
                  bg: 'bg-gradient-to-br from-amber-50 to-white text-amber-900 border-amber-250 animate-pulse-subtle',
                  color: 'text-amber-700',
                  pill: 'bg-amber-100 text-amber-800 border-amber-200',
                  btnLabel: '✔️ Mark Prepared',
                  btnStyle: 'bg-amber-600 border-amber-600 text-white hover:bg-amber-700',
                  indicator: '⚡ Cooking...'
                },
                prepared: {
                  bg: 'bg-gradient-to-br from-emerald-50 to-white text-emerald-900 border-emerald-250',
                  color: 'text-emerald-700',
                  pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                  btnLabel: '🚚 Dispatch Courier',
                  btnStyle: 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700',
                  indicator: '✨ Ready & Packed'
                },
                dispatched: {
                  bg: 'bg-gradient-to-br from-indigo-50 to-white text-indigo-900 border-indigo-200/80 grayscale-xs',
                  color: 'text-indigo-700',
                  pill: 'bg-indigo-100 text-indigo-800 border-indigo-250',
                  btnLabel: '🔄 Reset Status',
                  btnStyle: 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200',
                  indicator: '🚚 Dispatched'
                }
              };

              const currentConfig = statusConfig[status];

              return (
                <div 
                  key={`${item.clientId}-${item.meal.id}`}
                  className={`border rounded-2xl p-4.5 flex flex-col justify-between transition-all duration-200 hover:shadow-md ${currentConfig.bg}`}
                >
                  <div className="space-y-3.5">
                    
                    {/* Visual header bar: Subscriber Name and Day/Course */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5">
                        <span className="text-xs font-black text-slate-850 block leading-tight">
                          {item.clientName}
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400">
                            {item.meal.course} • {item.meal.presetName}
                          </span>
                        </div>
                      </div>

                      {/* Status Badges */}
                      <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${currentConfig.pill}`}>
                        {currentConfig.indicator}
                      </span>
                    </div>

                    {/* Meal Configuration specification */}
                    <div className="bg-white/70 border border-slate-150/40 rounded-xl p-3 space-y-2 text-xs">
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                        <div>
                          <span className="block text-[8px] uppercase font-bold text-slate-400">Pantry Protein</span>
                          <span className="font-extrabold text-slate-700">{item.meal.protein}</span>
                        </div>
                        <div>
                          <span className="block text-[8px] uppercase font-bold text-slate-400">Vegetable</span>
                          <span className="font-medium text-slate-700">{item.meal.vegetable}</span>
                        </div>
                        <div className="mt-1">
                          <span className="block text-[8px] uppercase font-bold text-slate-400">Carbs Side</span>
                          <span className="font-medium text-slate-700">{item.meal.carb}</span>
                        </div>
                        <div className="mt-1">
                          <span className="block text-[8px] uppercase font-bold text-slate-400">Sauces Accent</span>
                          <span className="font-medium text-slate-700">{item.meal.sauce}</span>
                        </div>
                      </div>

                      {/* Macros checklist */}
                      <div className="border-t border-slate-100 pt-1.5 flex justify-between text-[10px] text-slate-500 font-mono">
                        <span className="font-sans">🔥 {mealStats.macros.calories} kcal</span>
                        <span className="font-sans">💪 {mealStats.macros.protein}g P</span>
                        <span className="text-emerald-700 bg-emerald-50 px-1 py-0.2 rounded font-sans font-extrabold">
                          ${mealStats.cost.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Delivery & Routing Desk Parameters */}
                    <div className="space-y-1.5 text-[10px] text-slate-600 border-t border-slate-200/50 pt-2.5">
                      
                      {item.contact && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                          <span className="font-medium text-slate-600">{item.contact}</span>
                        </div>
                      )}

                      {item.dropoffLocation && (
                        <div className="flex items-start gap-1.5">
                          <MapPin className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                          <span className="font-semibold text-slate-700 leading-normal">{item.dropoffLocation}</span>
                        </div>
                      )}

                      {item.notes && (
                        <div className="bg-slate-50 border border-slate-100 text-[10px] text-slate-500 italic p-2 rounded-lg leading-relaxed mt-1">
                          📝 Prep Note: "{item.notes}"
                        </div>
                      )}

                    </div>

                  </div>

                  {/* Actions buttons */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400 font-medium">
                      Status Matrix Node
                    </span>
                    <button
                      onClick={() => handleTransition(item.clientId, item.meal.id, item.meal.status)}
                      className={`px-4.5 py-1.5 rounded-lg text-[10px] uppercase tracking-wider font-extrabold transition-all cursor-pointer flex items-center gap-1 shadow-sm border ${currentConfig.btnStyle}`}
                    >
                      {status === 'pending' && <ChefHat className="h-3 w-3" />}
                      {status === 'preparing' && <CheckCircle2 className="h-3 w-3" />}
                      {status === 'prepared' && <Truck className="h-3 w-3 animate-bounce" />}
                      {currentConfig.btnLabel}
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
