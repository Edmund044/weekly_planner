import React, { useState } from 'react';
import Header from './components/Header';
import ProfilePanel from './components/ProfilePanel';
import PlannerGrid from './components/PlannerGrid';
import NutritionSummary from './components/NutritionSummary';
import DashboardCharts from './components/DashboardCharts';
import ForecastCalculator from './components/ForecastCalculator';
import AiAdvisor from './components/AiAdvisor';
import SubscriberPortal from './components/SubscriberPortal';
import KitchenDispatch from './components/KitchenDispatch';
import { useMealStore } from './store/mealStore';
import { CalendarRange, BarChart3, Calculator, BrainCircuit, UserCog, Sparkles, LayoutDashboard, UserCheck, Truck } from 'lucide-react';
import { motion } from 'motion/react';
import { Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import SignUp from './components/SignUp';
import KitchenBackend from './components/KitchenBackend';

export default function App() {
  const [activeTab, setActiveTab] = useState<'planner' | 'charts' | 'ledger' | 'dispatch' | 'gemini'>('planner');
  const [userRole, setUserRole] = useState<'admin' | 'subscriber'>('admin');
  const { profile, clients, activeClientId } = useMealStore();

  const currentSimulatedClient = clients.find(c => c.id === activeClientId) || clients[0];

  return (
        <Routes>
          <Route path="/customer-portal" element={   
             <div className="min-h-screen bg-[#fafafa] text-slate-800 flex flex-col font-sans antialiased pb-20 animate-fade-in">
      {/* 1. Header Branded Bar */}
      <Header />

      {/* 2. Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Sandbox Role Switcher Notice Bar */}
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block font-mono">
                Interactive Simulation Control
              </span>
            </div>
            <h3 className="text-sm font-bold text-slate-100">
              {userRole === 'admin' 
                ? "👁 Viewing Kitchen Administrator Backend Console" 
                : `👁 Simulating Subscriber Canvas: ${currentSimulatedClient?.name}`
              }
            </h3>
            <p className="text-[11px] text-slate-400 max-w-2xl leading-normal">
              Subscribers customize their own weekly dishes and protein ratios self-service. The kitchen administrator receives their choices at the backend immediately to recalculate the Economic Order Quantity (EOQ) pantry forecasts.
            </p>
          </div> */}

          {/* <div className="flex gap-1.5 p-1 bg-slate-800/80 rounded-xl max-w-max self-start md:self-auto shrink-0 border border-slate-700/50">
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
          </div> */}
        </div>

        {/* 3. Render appropriate screen based on user selection */}
        <SubscriberPortal />
      </main>
    </div>
  } />
          <Route path="/login" element={ <Login/> } />
          <Route path="/kitchen-backend" element={ <KitchenBackend/> } />
<Route path="/signup" element={ <SignUp/>     } />
        </Routes>

    

  );
}
