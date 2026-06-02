import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Standard ESM equivalent for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());

  // Initialize Gemini AI Client safely
  // let ai: GoogleGenAI | null = null;
  // const apiKey = process.env.GEMINI_API_KEY;

  // if (apiKey) {
  //   ai = new GoogleGenAI({
  //     apiKey,
  //     httpOptions: {
  //       headers: {
  //         'User-Agent': 'aistudio-build',
  //       },
  //     },
  //   });
  // } else {
  //   console.warn('WARNING: GEMINI_API_KEY environment variable is not set. AI Features will fall back to smart local advice.');
  // }

  // API Router health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', firebaseEnv: !!process.env.FIREBASE_PROJECT_ID });
  });

  // AI Recommendation API Action
  app.post('/api/ai-recommend', async (req, res) => {
    const { meals, profile } = req.body;

    if (!meals || !profile) {
      return res.status(400).json({ error: 'Missing meals or profile parameters.' });
    }

    try {
      if (!ai) {
        // High-quality local rules response in case API key is missing
        return res.json({
          recommendation: `### local smart recommendation (API Key not initialized)

Hello **${profile.name}**, here are some structured dietary optimizations for your **${profile.planType}** plan:

1. **Macro Balancers**: Your customized Daily Calorie Target of **${profile.dailyCalorieGoal} kcal** and Protein Target of **${profile.dailyProteinGoal}g** require consistent portions. Consider choosing **Chicken** or **Turkey** consistently to secure clean protein without excess fat.
2. **Minimize Waste**: You have selected multiple separate carb types. Consolidating on **Rice** and **Sweet Potatoes** will streamline your ingredient demand and reduce surplus inventory holding costs.
3. **Optimal Sauces**: Swap high-fat option like **Garlic Butter** with **Lemon Herb** or **Yogurt Sauce** to minimize unrequested caloric spikes on heavy-carb days.
4. **Profile Action Plan**: Since you are on the **${profile.planType}** plan, we highly recommend randomizing with a high-protein preference to meet your targets easily!
          `,
        });
      }

      const prompt = `
You are an expert chef, professional nutritionist, and smart supply-chain coordinator.
Analyze this customer's weekly meal plan and profile, and provide specific improvements and recommendations:

Customer Profile:
- Name: ${profile.name}
- Plan/Tier: ${profile.planType}
- Daily Calorie Goal: ${profile.dailyCalorieGoal} kcal
- Daily Protein Goal: ${profile.dailyProteinGoal} g

Selected Meals for the Week:
${JSON.stringify(
  meals.map((m: any) => ({
    id: m.id,
    day: m.day,
    course: m.course,
    preset: m.presetName,
    skipped: m.isSkipped,
    protein: m.protein,
    vegetable: m.vegetable,
    carb: m.carb,
    sauce: m.sauce,
  })),
  null,
  2
)}

Please provide a highly polished, beautifully formatted Markdown response addressing:
1. **Caloric & Nutrient Alignment**: Contrast current daily estimated totals against their goals, point out high/low days, and suggest which custom ingredient swaps would fit their target better.
2. **Waste Minimization**: Spot opportunities to reduce raw ingredient prep overhead. For example, if they have few single portions of rare proteins, suggest consolidating them to reduce left-over storage needs.
3. **Food Cost Optimizations**: Highlight more economical combinations (like utilizing Eggs or Tofu to replace expensive beef) that don't compromise on protein intake.
4. **Actionable Curated Adjustments**: Give them 3 concrete swaps that they can perform right now using the in-app customization dropdowns to completely optimize their week's totals, costs, and waste.

Keep the tone expert, warm, and highly scannable with balanced bold headers. Do not include development code or technical infrastructure details.
`;

      const aiResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
      });

      res.json({ recommendation: aiResponse.text });
    } catch (error: any) {
      console.error('Gemini AI Generation Error:', error);
      res.status(500).json({ error: 'Failed to generate recommendations from Gemini API.', details: error.message });
    }
  });

  // Mount Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weekly Customer Meal Planner server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start full-stack server:', err);
  process.exit(1);
});
