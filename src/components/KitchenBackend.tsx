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

import Header from './Header';
import ProfilePanel from './ProfilePanel';
import PlannerGrid from './PlannerGrid';
import NutritionSummary from './NutritionSummary';
import DashboardCharts from './DashboardCharts';
import ForecastCalculator from './ForecastCalculator';
import AiAdvisor from './AiAdvisor';
import SubscriberPortal from './SubscriberPortal';
import KitchenDispatch from './KitchenDispatch';
import { CalendarRange, BarChart3, Calculator, BrainCircuit, UserCog, LayoutDashboard, UserCheck, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { Routes, Route } from 'react-router-dom';
import Login from './Login';
import SignUp from './SignUp';
export default function KitchenBackend() {
  const navigate = useNavigate();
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

  const [formContact, setFormContact] = useState('');
  const [formSuccessMessage, setFormSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [activeTab, setActiveTab] = useState<'planner' | 'charts' | 'ledger' | 'dispatch' | 'gemini'>('planner');
  const [userRole, setUserRole] = useState<'admin' | 'subscriber'>('admin');


  const handleAddNewSubscriber = (e: React.FormEvent) => {
    e.preventDefault();
    const activeClient = clients.find(c => c.contact === formContact) || clients[0];
    if (!activeClient) {
      setFormError('Client not found. Please check your contact information.');
      setTimeout(() => setFormError(''), 5000);
      return;
    }


    setFormSuccessMessage(`🎉 Welcome.`);
    // setTimeout(() => setFormSuccessMessage(''), 5000);
    navigate('/customer-portal');
  };
  return (
<div className="min-h-screen bg-[#fafafa] text-slate-800 flex flex-col font-sans antialiased pb-20 animate-fade-in">
{/* 1. Header Branded Bar */}
<Header />

{/* 2. Main Container Area */}
<main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
  
  {/* Sandbox Role Switcher Notice Bar */}
  <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block font-mono">
          Interactive Simulation Control
        </span>
      </div>
      {/* <h3 className="text-sm font-bold text-slate-100">
        {userRole === 'admin' 
          ? "👁 Viewing Kitchen Administrator Backend Console" 
          : `👁 Simulating Subscriber Canvas: ${currentSimulatedClient?.name}`
        }
      </h3> */}
      <p className="text-[11px] text-slate-400 max-w-2xl leading-normal">
        Subscribers customize their own weekly dishes and protein ratios self-service. The kitchen administrator receives their choices at the backend immediately to recalculate the Economic Order Quantity (EOQ) pantry forecasts.
      </p>
    </div>

    <div className="flex gap-1.5 p-1 bg-slate-800/80 rounded-xl max-w-max self-start md:self-auto shrink-0 border border-slate-700/50">
      <button
        onClick={() => {
          setUserRole('admin');
          setActiveTab('planner');
        }}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
          userRole === 'admin'
            ? 'bg-white text-slate-900 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        id="role-switch-admin"
      >
        <LayoutDashboard className="h-3.5 w-3.5" />
        Kitchen Backend
      </button>
      <button
        onClick={() => {
          setUserRole('subscriber');
        }}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] uppercase tracking-wider font-extrabold transition-all cursor-pointer ${
          userRole === 'subscriber'
            ? 'bg-emerald-600 text-white shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        }`}
        id="role-switch-subscriber"
      >
        <UserCheck className="h-3.5 w-3.5" />
        Subscribers Portal
      </button>
    </div>
  </div>

  {/* 3. Render appropriate screen based on user selection */}
  {userRole === 'subscriber' ? (
    /* FULL SCREEN SUB PORTAL VIEW */
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <SubscriberPortal />
    </motion.div>
  ) : (
    /* STANDARD ADMIN CLUSTER VIEW */
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      
      {/* Main Primary Content Area (Left on Desktop: 8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Top Navigation Visual Tabs selector */}
        <div className="bg-white border border-slate-200 p-1 rounded-lg flex flex-wrap gap-1 md:max-w-max">
          <button
            onClick={() => setActiveTab('planner')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              activeTab === 'planner'
                ? 'bg-slate-900 text-white'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id="main-tab-planner"
          >
            <CalendarRange className="h-3.5 w-3.5" />
            Weekly Sliders
          </button>

          <button
            onClick={() => setActiveTab('charts')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              activeTab === 'charts'
                ? 'bg-slate-900 text-white'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id="main-tab-charts"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Logistics Charts
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id="main-tab-ledger"
          >
            <Calculator className="h-3.5 w-3.5" />
            Pantry Forecast & EOQ
          </button>

          <button
            onClick={() => setActiveTab('dispatch')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              activeTab === 'dispatch'
                ? 'bg-slate-900 text-white'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id="main-tab-dispatch"
          >
            <Truck className="h-3.5 w-3.5 text-slate-400" />
            Prep & Dispatch
          </button>

          <button
            onClick={() => setActiveTab('gemini')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
              activeTab === 'gemini'
                ? 'bg-slate-900 text-white'
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id="main-tab-gemini"
          >
            <BrainCircuit className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
            AI Advisor
          </button>
        </div>

        {/* Dynamic Panel renderer */}
        <div className="space-y-6">
          {activeTab === 'planner' && (
            <div className="space-y-6" id="panel-planner">
              {/* Active banner noting simulated subscriber planning */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-xs leading-normal">
                <span className="text-lg">📢</span>
                <div>
                  <span className="font-bold text-slate-800 block">Subscribers Control the Meal Matrix</span>
                  <p className="text-slate-500 mt-0.5">
                    Subscribers represent self-planning users. Switch to the <strong>Subscribers Portal</strong> tab above to simulate any subscriber modifying details. Their customized parameters immediately cascade to feed the metrics below.
                  </p>
                </div>
              </div>

              {/* Dynamic totals calculated on the fly */}
              <NutritionSummary />
              
              {/* The interactive row selector calendar */}
              <PlannerGrid />
            </div>
          )}

          {activeTab === 'charts' && (
            <div id="panel-charts">
              <DashboardCharts />
            </div>
          )}

          {activeTab === 'ledger' && (
            <div id="panel-ledger">
              <ForecastCalculator />
            </div>
          )}

          {activeTab === 'dispatch' && (
            <div id="panel-dispatch">
              <KitchenDispatch />
            </div>
          )}

          {activeTab === 'gemini' && (
            <div id="panel-gemini">
              <AiAdvisor />
            </div>
          )}
        </div>
      </div>

      {/* Account Profile Sidebar (Right on Desktop: 4 cols) */}
      <div className="lg:col-span-4 lg:sticky lg:top-8 space-y-4" id="primary-sidebar">
        <div className="flex items-center gap-2 px-1 text-slate-400">
          <UserCog className="h-3.5 w-3.5" />
          <span className="text-[10px] uppercase font-bold tracking-wider">Account & Logistics</span>
        </div>
        
        {/* Account Settings, persistence options, values estimates & shopping checks */}
        <ProfilePanel />
      </div>

    </div>
  )}
</main>
</div>
  );
}
