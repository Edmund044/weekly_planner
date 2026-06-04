import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MealSelection,
  CustomerProfile,
  Client,
  SavedPlan,
  WeeklySummary,
  IngredientForecast,
} from '../types';
import { INGREDIENTS, PRESETS, DAYS, COURSES } from '../data/meals';
import { calculateMealStats } from '../lib/mealCalculations';

interface MealState {
  meals: MealSelection[];
  profile: CustomerProfile;
  savedPlans: SavedPlan[];
  isAiLoading: boolean;
  aiRecommendation: string | null;
  aiError: string | null;
  
  // Custom multi-client states
  clients: Client[];
  activeClientId: string;

  // Actions
  toggleSkip: (id: string) => void;
  updateMealCustomization: (id: string, updates: Partial<MealSelection>) => void;
  randomizeWeek: () => void;
  changeMealPreset: (id: string, presetName: string) => void;
  updateProfile: (profile: Partial<CustomerProfile>) => void;
  saveCurrentPlan: (planName: string) => void;
  loadSavedPlan: (planId: string) => void;
  deleteSavedPlan: (planId: string) => void;
  generateAiRecommendation: () => Promise<void>;

  // Multi-client management Actions
  selectClient: (clientId: string) => void;
  addNewClient: (
    name: string,
    planType: 'Basic' | 'Standard' | 'Premium' | 'Elite',
    extra?: {
      dropoffLocation?: string;
      contact?: string;
      notes?: string;
      dailyCalorieGoal?: number;
      dailyProteinGoal?: number;
    }
  ) => void;
  deleteClient: (clientId: string) => void;
  updateClientProfile: (clientId: string, updates: Partial<Client>) => void;
  updateMealStatus: (
    clientId: string,
    mealId: string,
    status: 'pending' | 'preparing' | 'prepared' | 'dispatched'
  ) => void;
  batchUpdateMealsStatus: (
    day: string,
    status: 'pending' | 'preparing' | 'prepared' | 'dispatched'
  ) => void;
  
  // Computed values
  getWeeklySummary: () => WeeklySummary;
  getIngredientForecast: () => IngredientForecast[];
}

const FIRST_NAMES = [
  'Sarah'
  // 'Sarah', 'Marcus', 'Chloe', 'David', 'Emily', 'Alexander', 'Olivia', 'James', 'Sophia', 'Benjamin',
  // 'Isabella', 'William', 'Mia', 'Daniel', 'Charlotte', 'Ethan', 'Amelia', 'Michael', 'Harper', 'Lucas',
  // 'Emma', 'Liam', 'Evelyn', 'Mason', 'Ella', 'Elijah', 'Logan', 'Aria', 'Oliver', 'Abigail',
  // 'Noah', 'Lucas', 'Jackson', 'Aiden', 'Logan', 'Jack', 'Avery', 'Madison', 'Elizabeth', 'Aria-Rose'
];

const LAST_NAMES = [
  'Jenkins'
  // 'Jenkins', 'Vance', 'Lin', 'K.', 'Watson', 'Rodriguez', 'Chen', 'Smith', 'Taylor', 'Davis',
  // 'Brown', 'Wilson', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Garcia', 'Clark',
  // 'Lewis', 'Lee', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Hill', 'Scott',
  // 'Green', 'Baker', 'Adams', 'Nelson', 'Carter', 'Mitchell', 'Perez', 'Roberts', 'Turner', 'Phillips'
];

const PLANS: ('Basic' | 'Premium' | 'Standard' | 'Elite')[] = ['Basic', 'Standard', 'Premium', 'Elite'];

const seedDefaultMeals = (): MealSelection[] => {
  const result: MealSelection[] = [];
  DAYS.forEach((day) => {
    COURSES.forEach((course) => {
      const matchingPresets = PRESETS.filter((p) => p.course === course);
      const presetIdx =
        Math.abs(day.charCodeAt(0) + course.charCodeAt(0)) %
        matchingPresets.length;
      const preset = matchingPresets[presetIdx];

      result.push({
        id: `${day}-${course}`,
        day,
        course,
        presetName: preset.name,
        isSkipped: false,
        protein: preset.defaultProtein,
        vegetable: preset.defaultVeg,
        carb: preset.defaultCarb,
        sauce: preset.defaultSauce,
      });
    });
  });
  return result;
};

const generateClientMealsForClient = (clientId: string, planType: string): MealSelection[] => {
  const result: MealSelection[] = [];
  
  DAYS.forEach((day, dayIdx) => {
    COURSES.forEach((course) => {
      const matchingPresets = PRESETS.filter((p) => p.course === course);
      // Generate a stable customized design per customer based on hash, so they are not identical
      const charCodeSum = day.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) +
                          course.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) +
                          clientId.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0);
      const presetIdx = Math.abs(charCodeSum) % matchingPresets.length;
      const preset = matchingPresets[presetIdx];

      // Certain clients have weekend skip preferences
      let isSkipped = false;
      if (day === 'Saturday' || day === 'Sunday') {
        isSkipped = charCodeSum % 7 === 0; // 14% weekend skip
      } else {
        isSkipped = charCodeSum % 11 === 0; // 9% weekday skip
      }

      let protein = preset.defaultProtein;
      let vegetable = preset.defaultVeg;
      let carb = preset.defaultCarb;
      let sauce = preset.defaultSauce;

      // Plan adjustments to client meals
      if (planType === 'Elite' && charCodeSum % 2 === 0) {
        protein = 'Ribeye Steak';
      } else if (planType === 'Basic' && charCodeSum % 3 === 0) {
        protein = 'Tofu Scramble';
      }

      result.push({
        id: `${clientId}-${day}-${course}`,
        day,
        course,
        presetName: preset.name,
        isSkipped,
        protein,
        vegetable,
        carb,
        sauce,
      });
    });
  });
  return result;
};

const generateSeededClients = (count: number): Client[] => {
  const seeded: Client[] = [];
  
  const anchorProfiles = [
    { name: 'Sarah Jenkins', email: 'sarah.j@fitmail.com', planType: 'Premium', cal: 1800, prot: 140 },
    // { name: 'Marcus Vance', email: 'marcus.v@gainz.net', planType: 'Elite', cal: 2800, prot: 180 },
    // { name: 'Chloe Lin', email: 'clin@designstudio.io', planType: 'Standard', cal: 2000, prot: 110 },
    // { name: 'David Koenig', email: 'dkoenig@techcorp.com', planType: 'Elite', cal: 2200, prot: 150 },
    // { name: 'Emily Watson', email: 'emily.watson@greenlife.org', planType: 'Basic', cal: 1600, prot: 90 },
  ];

  for (let i = 0; i < count; i++) {
    if (i < anchorProfiles.length) {
      const anchor = anchorProfiles[i];
      seeded.push({
        id: `client-${i + 1}`,
        name: anchor.name,
        email: anchor.email,
        planType: anchor.planType as any,
        dailyCalorieGoal: anchor.cal,
        dailyProteinGoal: anchor.prot,
        meals: generateClientMealsForClient(`client-${i + 1}`, anchor.planType),
        isActive: true,
      });
    } else {
      const fName = FIRST_NAMES[i % FIRST_NAMES.length];
      const lName = LAST_NAMES[(i + 7) % LAST_NAMES.length];
      const pType = PLANS[i % PLANS.length];
      
      let calGoal = 2000;
      let protGoal = 120;
      if (pType === 'Elite') {
        calGoal = 2500;
        protGoal = 160;
      } else if (pType === 'Premium') {
        calGoal = 2200;
        protGoal = 145;
      } else if (pType === 'Basic') {
        calGoal = 1550;
        protGoal = 80;
      }

      seeded.push({
        id: `client-${i + 1}`,
        name: `${fName} ${lName}`,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}@fitbusiness.com`,
        planType: pType,
        dailyCalorieGoal: calGoal,
        dailyProteinGoal: protGoal,
        meals: generateClientMealsForClient(`client-${i + 1}`, pType),
        isActive: i % 17 !== 0, // ~94% active subscribers this week
      });
    }
  }
  console.log(`Generated ${seeded.length} seeded clients for testing.`);
  return seeded;
};

const initialProfile: CustomerProfile = {
  name: 'Sarah Jenkins',
  email: 'sarah.j@fitmail.com',
  planType: 'Premium',
  dailyCalorieGoal: 2000,
  dailyProteinGoal: 130,
  subscriberCount: 50,
};

const defaultClients = generateSeededClients(1);

export const useMealStore = create<MealState>()(
  persist(
    (set, get) => ({
      meals: defaultClients[0].meals,
      profile: initialProfile,
      savedPlans: [],
      isAiLoading: false,
      aiRecommendation: null,
      aiError: null,
      
      // Default custom clients list
      clients: defaultClients,
      activeClientId: 'client-1',

      toggleSkip: (id) =>
        set((state) => {
          const updatedMeals = state.meals.map((m) =>
            m.id === id ? { ...m, isSkipped: !m.isSkipped } : m
          );
          const updatedClients = state.clients.map((c) =>
            c.id === state.activeClientId ? { ...c, meals: updatedMeals } : c
          );
          return {
            meals: updatedMeals,
            clients: updatedClients,
          };
        }),

      updateMealCustomization: (id, updates) =>
        set((state) => {
          const updatedMeals = state.meals.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          );
          const updatedClients = state.clients.map((c) =>
            c.id === state.activeClientId ? { ...c, meals: updatedMeals } : c
          );
          return {
            meals: updatedMeals,
            clients: updatedClients,
          };
        }),

      changeMealPreset: (id, presetName) =>
        set((state) => {
          const preset = PRESETS.find((p) => p.name === presetName);
          if (!preset) return {};
          const updatedMeals = state.meals.map((m) =>
            m.id === id
              ? {
                  ...m,
                  presetName,
                  protein: preset.defaultProtein,
                  vegetable: preset.defaultVeg,
                  carb: preset.defaultCarb,
                  sauce: preset.defaultSauce,
                }
              : m
          );
          const updatedClients = state.clients.map((c) =>
            c.id === state.activeClientId ? { ...c, meals: updatedMeals } : c
          );
          return {
            meals: updatedMeals,
            clients: updatedClients,
          };
        }),

      randomizeWeek: () =>
        set((state) => {
          const updatedMeals = state.meals.map((m) => {
            const coursePresets = PRESETS.filter((p) => p.course === m.course);
            const randomPreset =
              coursePresets[Math.floor(Math.random() * coursePresets.length)];

            const isSkipped = Math.random() < 0.1;

            const proteins = INGREDIENTS.filter((i) => i.category === 'protein');
            const vegetables = INGREDIENTS.filter((i) => i.category === 'vegetable');
            const carbs = INGREDIENTS.filter((i) => i.category === 'carb');
            const sauces = INGREDIENTS.filter((i) => i.category === 'sauce');

            const randomProtein =
              proteins[Math.floor(Math.random() * proteins.length)]?.name ||
              randomPreset.defaultProtein;
            const randomVeg =
              vegetables[Math.floor(Math.random() * vegetables.length)]?.name ||
              randomPreset.defaultVeg;
            const randomCarb =
              carbs[Math.floor(Math.random() * carbs.length)]?.name ||
              randomPreset.defaultCarb;
            const randomSauce =
              sauces[Math.floor(Math.random() * sauces.length)]?.name ||
              randomPreset.defaultSauce;

            return {
              ...m,
              presetName: randomPreset.name,
              isSkipped,
              protein: randomProtein,
              vegetable: randomVeg,
              carb: randomCarb,
              sauce: randomSauce,
            };
          });

          const updatedClients = state.clients.map((c) =>
            c.id === state.activeClientId ? { ...c, meals: updatedMeals } : c
          );

          return {
            meals: updatedMeals,
            clients: updatedClients,
          };
        }),

      updateProfile: (profileUpdates) =>
        set((state) => {
          const updatedProfile = { ...state.profile, ...profileUpdates };
          let updatedClients = [...state.clients];
          
          if (profileUpdates.subscriberCount !== undefined) {
            const newCount = Math.max(1, profileUpdates.subscriberCount);
            console.log("Updating subscriber count to:", profileUpdates);
            if (newCount > updatedClients.length) {
              const extraClients = generateSeededClients(newCount).slice(updatedClients.length);
              updatedClients = [...updatedClients, ...extraClients];
            } else if (newCount < updatedClients.length) {
              updatedClients = updatedClients.slice(0, newCount);
            }
          }

          let activeId = state.activeClientId;
          if (updatedClients.length > 0 && !updatedClients.some(c => c.id === activeId)) {
            activeId = updatedClients[0].id;
          }

          const activeClient = updatedClients.find(c => c.id === activeId);

          return {
            profile: updatedProfile,
            clients: updatedClients,
            activeClientId: activeId,
            meals: activeClient ? activeClient.meals : state.meals,
          };
        }),

      saveCurrentPlan: (planName) =>
        set((state) => {
          const newPlan: SavedPlan = {
            id: `plan-${Date.now()}`,
            name: planName,
            profile: { ...state.profile },
            meals: JSON.parse(JSON.stringify(state.meals)),
            createdAt: new Date().toISOString(),
          };
          return {
            savedPlans: [newPlan, ...state.savedPlans],
          };
        }),

      loadSavedPlan: (planId) =>
        set((state) => {
          const plan = state.savedPlans.find((p) => p.id === planId);
          if (!plan) return {};
          return {
            meals: JSON.parse(JSON.stringify(plan.meals)),
            profile: { ...plan.profile },
          };
        }),

      deleteSavedPlan: (planId) =>
        set((state) => ({
          savedPlans: state.savedPlans.filter((p) => p.id !== planId),
        })),

      generateAiRecommendation: async () => {
        set({ isAiLoading: true, aiRecommendation: null, aiError: null });
        const currentMeals = get().meals;
        const currentProfile = get().profile;

        try {
          const response = await fetch('/api/ai-recommend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ meals: currentMeals, profile: currentProfile }),
          });

          if (!response.ok) {
            throw new Error('Failed to generate recommendation. Check backend status.');
          }

          const data = await response.json();
          set({
            aiRecommendation: data.recommendation,
            isAiLoading: false,
          });
        } catch (error: any) {
          set({
            aiError: error.message || 'AI recommendation failed',
            isAiLoading: false,
          });
        }
      },

      // Multi-client management implementations
      selectClient: (clientId) =>
        set((state) => {
          const client = state.clients.find((c) => c.id === clientId);
          if (!client) return {};
          return {
            activeClientId: clientId,
            meals: client.meals,
            profile: {
              ...state.profile,
              name: client.name,
              email: client.email,
              planType: client.planType,
              dailyCalorieGoal: client.dailyCalorieGoal,
              dailyProteinGoal: client.dailyProteinGoal,
            }
          };
        }),

       addNewClient: (name, planType, extra) =>
        set((state) => {
          const newId = `client-${Date.now()}`;
          let calGoal = extra?.dailyCalorieGoal ?? 2000;
          let protGoal = extra?.dailyProteinGoal ?? 120;
          if (!extra?.dailyCalorieGoal && !extra?.dailyProteinGoal) {
            if (planType === 'Elite') {
              calGoal = 2600;
              protGoal = 165;
            } else if (planType === 'Premium') {
              calGoal = 2100;
              protGoal = 140;
            } else if (planType === 'Basic') {
              calGoal = 1500;
              protGoal = 80;
            }
          }

          const newClient: Client = {
            id: newId,
            name: name || `Client #${state.clients.length + 1}`,
            email: `${(name || 'client').toLowerCase().replace(/\s+/g, '.')}@fitbusiness.com`,
            planType,
            dailyCalorieGoal: calGoal,
            dailyProteinGoal: protGoal,
            meals: generateClientMealsForClient(newId, planType),
            isActive: true,
            dropoffLocation: extra?.dropoffLocation || '',
            contact: extra?.contact || '',
            notes: extra?.notes || '',
          };
          const updatedClients = [...state.clients, newClient];
          return {
            clients: updatedClients,
            profile: { 
              ...state.profile, 
              subscriberCount: updatedClients.length,
              name: newClient.name,
              email: newClient.email,
              planType: newClient.planType,
              dailyCalorieGoal: newClient.dailyCalorieGoal,
              dailyProteinGoal: newClient.dailyProteinGoal,
            },
            activeClientId: newId,
            meals: newClient.meals,
          };
        }),

      deleteClient: (clientId) =>
        set((state) => {
          const updatedClients = state.clients.filter((c) => c.id !== clientId);
          let activeId = state.activeClientId;
          if (activeId === clientId) {
            activeId = updatedClients[0]?.id || '';
          }
          const activeClient = updatedClients.find((c) => c.id === activeId);
          return {
            clients: updatedClients,
            profile: { 
              ...state.profile, 
              subscriberCount: updatedClients.length,
              ...(activeClient ? {
                name: activeClient.name,
                email: activeClient.email,
                planType: activeClient.planType,
                dailyCalorieGoal: activeClient.dailyCalorieGoal,
                dailyProteinGoal: activeClient.dailyProteinGoal,
              } : {})
            },
            activeClientId: activeId,
            meals: activeClient ? activeClient.meals : state.meals,
          };
        }),

      updateClientProfile: (clientId, updates) =>
        set((state) => {
          const updatedClients = state.clients.map((c) =>
            c.id === clientId ? { ...c, ...updates } : c
          );
          const activeClient = updatedClients.find((c) => c.id === state.activeClientId);
          return {
            clients: updatedClients,
            meals: activeClient ? activeClient.meals : state.meals,
            profile: activeClient ? {
              ...state.profile,
              name: activeClient.name,
              email: activeClient.email,
              planType: activeClient.planType,
              dailyCalorieGoal: activeClient.dailyCalorieGoal,
              dailyProteinGoal: activeClient.dailyProteinGoal,
            } : state.profile
          };
        }),

      updateMealStatus: (clientId, mealId, status) =>
        set((state) => {
          const updatedClients = state.clients.map((c) => {
            if (c.id === clientId) {
              const updatedMeals = c.meals.map((m) =>
                m.id === mealId ? { ...m, status } : m
              );
              return { ...c, meals: updatedMeals };
            }
            return c;
          });
          const activeClient = updatedClients.find((c) => c.id === state.activeClientId);
          return {
            clients: updatedClients,
            meals: activeClient ? activeClient.meals : state.meals,
          };
        }),

      batchUpdateMealsStatus: (day, status) =>
        set((state) => {
          const updatedClients = state.clients.map((c) => {
            if (!c.isActive) return c;
            const updatedMeals = c.meals.map((m) => {
              if (m.day === day && !m.isSkipped) {
                return { ...m, status };
              }
              return m;
            });
            return { ...c, meals: updatedMeals };
          });
          const activeClient = updatedClients.find((c) => c.id === state.activeClientId);
          return {
            clients: updatedClients,
            meals: activeClient ? activeClient.meals : state.meals,
          };
        }),

      getWeeklySummary: () => {
        const allClients = get().clients || [];
        const activeClients = allClients.filter(c => c.isActive);

        let batchMealsOrdered = 0;
        let batchMealsSkipped = 0;
        let batchTotalCalories = 0;
        let batchTotalProtein = 0;
        let batchTotalCarbs = 0;
        let batchTotalFat = 0;
        let batchTotalCost = 0;

        // Track single viewed customer stats for fallback single widgets
        let mealsOrdered = 0;
        let mealsSkipped = 0;
        let totalCalories = 0;
        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;
        let totalCost = 0;

        const currentMeals = get().meals;
        currentMeals.forEach((m) => {
          if (m.isSkipped) {
            mealsSkipped++;
          } else {
            mealsOrdered++;
            const stats = calculateMealStats(m);
            totalCalories += stats.macros.calories;
            totalProtein += stats.macros.protein;
            totalCarbs += stats.macros.carbs;
            totalFat += stats.macros.fat;
            totalCost += stats.cost;
          }
        });

        // Now aggregate all active kitchen subscribers
        activeClients.forEach((client) => {
          client.meals.forEach((m) => {
            if (m.isSkipped) {
              batchMealsSkipped++;
            } else {
              batchMealsOrdered++;
              const stats = calculateMealStats(m);
              batchTotalCalories += stats.macros.calories;
              batchTotalProtein += stats.macros.protein;
              batchTotalCarbs += stats.macros.carbs;
              batchTotalFat += stats.macros.fat;
              batchTotalCost += stats.cost;
            }
          });
        });

        return {
          mealsOrdered,
          mealsSkipped,
          totalCalories,
          totalProtein: Math.round(totalProtein * 10) / 10,
          totalCarbs: Math.round(totalCarbs * 10) / 10,
          totalFat: Math.round(totalFat * 10) / 10,
          totalCost: Math.round(totalCost * 100) / 100,
          batchMealsOrdered,
          batchMealsSkipped,
          batchTotalCalories,
          batchTotalProtein: Math.round(batchTotalProtein * 10) / 10,
          batchTotalCarbs: Math.round(batchTotalCarbs * 10) / 10,
          batchTotalFat: Math.round(batchTotalFat * 10) / 10,
          batchTotalCost: Math.round(batchTotalCost * 100) / 100,
        };
      },

      getIngredientForecast: () => {
        const allClients = get().clients || [];
        const activeClients = allClients.filter(c => c.isActive);
        const demandMap: Record<string, number> = {};

        // Aggregate demands across all active clients
        activeClients.forEach((client) => {
          client.meals.forEach((m) => {
            if (!m.isSkipped) {
              const ingredientsUsed = [m.protein, m.vegetable, m.carb, m.sauce];
              ingredientsUsed.forEach((name) => {
                if (name && name !== 'None') {
                  demandMap[name] = (demandMap[name] || 0) + 1;
                }
              });
            }
          });
        });

        const forecastList: IngredientForecast[] = INGREDIENTS.map((ingredient) => {
          const count = demandMap[ingredient.name] || 0;
          const weeklyDemandKg = (count * ingredient.portionSizeGrams) / 1000;

          let eoq = 0;
          if (weeklyDemandKg > 0 && ingredient.holdingCost > 0) {
            eoq = Math.sqrt((2 * weeklyDemandKg * ingredient.orderCost) / ingredient.holdingCost);
            eoq = Math.round(eoq * 100) / 100;
          }

          return {
            name: ingredient.name,
            category: ingredient.category,
            weeklyDemandKg: Math.round(weeklyDemandKg * 100) / 100,
            eoq,
            holdingCost: ingredient.holdingCost,
            orderCost: ingredient.orderCost,
            costPerKg: ingredient.costPerKg,
          };
        }).filter((f) => f.weeklyDemandKg > 0);

        return forecastList;
      },
    }),
    {
      name: 'meal-planner-storage',
      partialize: (state) => ({
        meals: state.meals,
        profile: state.profile,
        savedPlans: state.savedPlans,
        clients: state.clients,
        activeClientId: state.activeClientId,
      }),
    }
  )
);
