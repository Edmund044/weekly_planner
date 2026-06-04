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
    <div className="space-y-6 font-sans text-slate-800" id="subscriber-portal-root">
      
      {/* 1. Header Branded Simulation Info */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-6 relative overflow-hidden shadow-sm">
        <div className="relative z-10 space-y-5">

          {/* New Grid section: Form inputs & current active info */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-200/50">

            {/* Right Col: Interactive intake & edit Form (7 cols) */}
            <div className="lg:col-span-12 bg-white/50 border border-slate-200/40 rounded-xl p-4.5 space-y-4">
            <h1>SIGN IN</h1>
      <form className="space-y-4" onSubmit={handleAddNewSubscriber}>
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
     <button
       type="submit"
       className="w-50 mx-auto bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700 transition"
     >
       Login
    </button>
   </form>
            </div>
          </div>
        </div>
      </div>




    </div>
  );
}
