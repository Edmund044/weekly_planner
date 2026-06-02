import React from 'react';
import { useMealStore } from '../store/mealStore';
import { calculateMealStats } from '../lib/mealCalculations';
import { DAYS } from '../data/meals';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';

export default function DashboardCharts() {
  const { meals, profile, getIngredientForecast, clients } = useMealStore();

  const activeClientsList = (clients || []).filter(c => c.isActive);
  const activeCount = activeClientsList.length || 1;

  // Color Presets
  const PIE_COLORS = ['#10b981', '#f59e0b', '#3b82f6']; // Emerald, Amber, Blue
  const BAR_COLOR = '#10b981'; // Emerald-500
  const LINE_COLOR = '#4f46e5'; // Indigo-600
  const CHART_TEXT_COLOR = '#64748b'; // Slate-500

  // 1. Meal Distribution Data (aggregated across all active customer accounts)
  const getActiveClientsCourseCount = (course: 'Breakfast' | 'Lunch' | 'Dinner') => {
    let count = 0;
    activeClientsList.forEach((client) => {
      count += client.meals.filter((m) => m.course === course && !m.isSkipped).length;
    });
    return count;
  };

  const mealDistData = [
    { name: 'Breakfast', value: getActiveClientsCourseCount('Breakfast') },
    { name: 'Lunch', value: getActiveClientsCourseCount('Lunch') },
    { name: 'Dinner', value: getActiveClientsCourseCount('Dinner') },
  ].filter((item) => item.value > 0);

  // 2. Average Calories & Protein client targets vs planned averages
  const dailyAverageStats = DAYS.map((day) => {
    let totalCals = 0;
    let totalProt = 0;

    activeClientsList.forEach((client) => {
      client.meals
        .filter((m) => m.day === day && !m.isSkipped)
        .forEach((m) => {
          const stats = calculateMealStats(m);
          totalCals += stats.macros.calories;
          totalProt += stats.macros.protein;
        });
    });

    return {
      day: day.substring(0, 3), // e.g., Mon, Tue
      Calories: Math.round(totalCals / activeCount),
      Protein: Math.round((totalProt / activeCount) * 10) / 10,
    };
  });

  // 3. Ingredient Demand Data
  const forecast = getIngredientForecast();
  const ingredientData = forecast
    .map((f) => ({
      name: f.name,
      Kgs: f.weeklyDemandKg,
    }))
    .sort((a, b) => b.Kgs - a.Kgs)
    .slice(0, 8); // Top 8 items demanded in raw material weight

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2" id="charts-bento-grid" style={{ fontFamily: 'Inter, sans-serif' }}>
      {/* 2D Bar Chart: Calories by Day */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Calorie Target Overlap (Business Avg)</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Comparing daily planned averages across {activeCount} active clients against typical targets (**2,000 kcal**).
          </p>
        </div>
        <div className="h-64 w-full">
          {activeClientsList.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No active subscriber courses in the week.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyAverageStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke={CHART_TEXT_COLOR} fontSize={11} tickLine={false} />
                <YAxis stroke={CHART_TEXT_COLOR} fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none' }}
                  labelClassName="text-slate-200 font-bold text-xs"
                  itemStyle={{ color: '#34d399', fontSize: '11px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="Calories" fill={BAR_COLOR} radius={[4, 4, 0, 0]} name="Average Daily Calories (kcal)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Line Chart: Protein consumption */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-705">Protein Delivery Trends (g)</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Average macro fulfillment across weekdays against client goals (**130g**).
          </p>
        </div>
        <div className="h-64 w-full">
          {activeClientsList.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No active subscriber courses in the week.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyAverageStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke={CHART_TEXT_COLOR} fontSize={11} tickLine={false} />
                <YAxis stroke={CHART_TEXT_COLOR} fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none' }}
                  labelClassName="text-slate-200 font-bold text-xs"
                  itemStyle={{ color: '#818cf8', fontSize: '11px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="Protein"
                  stroke={LINE_COLOR}
                  strokeWidth={2}
                  dot={{ r: 3, stroke: '#fff', strokeWidth: 1.5 }}
                  name="Protein Delivery (g)"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Pie Chart: Meal Types ordered */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Course Distribution Ratio</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Physical meals to prep by course across all active subscribers.</p>
        </div>
        <div className="h-64 w-full flex items-center justify-center">
          {mealDistData.length === 0 ? (
            <div className="text-xs text-slate-400">All meals are skipped.</div>
          ) : (
            <div className="h-full w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mealDistData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {mealDistData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff' }}
                    itemStyle={{ fontSize: '11px' }}
                  />
                  <Legend iconType="circle" layout="horizontal" align="center" verticalAlign="bottom" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Bar Chart: Ingredient Demand scale */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Ingredient Weight Scale (kg)</h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Total volume demands of the top 8 bulk raw materials in the pantry.</p>
        </div>
        <div className="h-64 w-full">
          {ingredientData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No active subscriber courses to calculate ingredient weights.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={ingredientData}
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" stroke={CHART_TEXT_COLOR} fontSize={10} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke={CHART_TEXT_COLOR}
                  fontSize={10}
                  tickLine={false}
                  width={75}
                />
                <Tooltip
                  contentStyle={{ background: '#0f172a', borderRadius: '8px', border: 'none' }}
                  itemStyle={{ color: '#a7f3d0', fontSize: '11px' }}
                />
                <Bar dataKey="Kgs" fill="#f59e0b" radius={[0, 4, 4, 0]} name="Total Weight (kg)" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
