import React from 'react';
import { useMealStore } from '../store/mealStore';
import { HelpCircle, Calculator, PackageCheck, AlertCircle } from 'lucide-react';

export default function ForecastCalculator() {
  const getIngredientForecast = useMealStore((state) => state.getIngredientForecast);
  const forecast = getIngredientForecast();

  // Group forecasts by category
  const categories = {
    protein: forecast.filter((f) => f.category === 'protein'),
    vegetable: forecast.filter((f) => f.category === 'vegetable'),
    carb: forecast.filter((f) => f.category === 'carb'),
    sauce: forecast.filter((f) => f.category === 'sauce'),
  };

  const renderForecastTable = (items: typeof forecast, title: string) => {
    if (items.length === 0) return null;

    return (
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-4 px-1">{title}</h4>
        <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="p-3">Ingredient</th>
                <th className="p-3 text-right">Weekly Demand (D)</th>
                <th className="p-3 text-right">Ordering Cost (S)</th>
                <th className="p-3 text-right">Hold Cost (H)</th>
                <th className="p-3 text-right text-emerald-700">EOQ Value</th>
                <th className="p-3 text-right text-teal-700">Suggested Order (Q)</th>
                <th className="p-3 text-right">Unit Price</th>
                <th className="p-3 text-right text-indigo-700 bg-indigo-50/30">Order Cost (Base Q)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {items.map((item) => {
                const suggestedQty = Math.ceil(item.eoq);
                const orderCostBasedOnSuggestedQty = suggestedQty * item.costPerKg;
                return (
                  <tr key={item.name} className="hover:bg-slate-50/30 transition-all">
                    <td className="p-3 font-semibold text-slate-800">{item.name}</td>
                    <td className="p-3 text-right font-mono font-bold text-slate-600">
                      {item.weeklyDemandKg.toFixed(2)} kg
                    </td>
                    <td className="p-3 text-right font-mono text-slate-500">KES {item.orderCost.toFixed(2)}</td>
                    <td className="p-3 text-right font-mono text-slate-500">KES {item.holdingCost.toFixed(2)} / kg</td>
                    <td className="p-3 text-right font-mono text-emerald-600 font-bold">
                      {item.eoq.toFixed(2)} kg
                    </td>
                    <td className="p-3 text-right">
                      <span className="inline-flex items-center gap-1 font-mono font-extrabold bg-teal-50 text-teal-800 rounded-lg px-2.5 py-1 text-xs">
                        <PackageCheck className="h-3 w-3" />
                        {suggestedQty} kg
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono text-slate-600">KES {item.costPerKg.toFixed(2)}/kg</td>
                    <td className="p-3 text-right font-mono font-black text-indigo-700 bg-indigo-50/30">
                      KES {orderCostBasedOnSuggestedQty.toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-6" id="forecast-card-root">
      {/* Header and Explanation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-100 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Calculator className="h-5 w-5 text-emerald-600" />
            Supply Chain Forecast & EOQ Engine
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Minimizing total supply expenses with the Economic Order Quantity theorem.
          </p>
        </div>

        {/* Dynamic Help box for EOQ */}
        <div className="rounded-xl border border-dashed border-amber-200 bg-amber-50/50 p-3 max-w-sm">
          <div className="flex gap-2 text-xs">
            <HelpCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-bold text-slate-800 block">Economic Order Quantity (EOQ)</span>
              <p className="text-slate-500 leading-normal mt-1 font-mono text-[10px]">
                EOQ = √((2 * D * S) / H)
              </p>
              <p className="text-slate-400 text-[10px] leading-normal mt-0.5">
                D = Weekly Demand (kg), S = Setup / Order Cost ($), H = Inventory Carrying Cost ($/kg/week).
              </p>
            </div>
          </div>
        </div>
      </div>

      {forecast.length === 0 ? (
        <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <AlertCircle className="h-10 w-10 text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-700">No Inventory Demanded</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Enable or customize some meals in the active weekly calendar to forecast raw shipping costs and operational holding totals!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {renderForecastTable(categories.protein, 'Protein Demand Inventory')}
          {renderForecastTable(categories.vegetable, 'Vegetable Demand Inventory')}
          {renderForecastTable(categories.carb, 'Carb & Bulk Grains Demand')}
          {renderForecastTable(categories.sauce, 'Dressings & Sauce Demands')}
        </div>
      )}
    </div>
  );
}
