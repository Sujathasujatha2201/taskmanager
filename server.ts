/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for AI Smart Day Planner
  app.post("/api/smart-planner/schedule", async (req, res) => {
    try {
      const { tasks, currentLocalTime, workStart = "09:00", workEnd = "18:00" } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.includes("placeholder")) {
        console.warn("GEMINI_API_KEY is not configured or uses placeholder. Falling back to local heuristic scheduling.");
        const fallback = generateHeuristicSchedule(tasks, currentLocalTime, workStart, workEnd);
        return res.json({ ...fallback, isFallback: true });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are an elite, modern, and deeply caring personal productivity AI assistant. Your goal is to design an optimal, ultra-realistic day plan for a client's tasks.
      - Arrange tasks in a daily timeline starting around ${workStart} and wrapping up around ${workEnd} (unless they overflow).
      - Honor task priorities ('high' priority tasks should usually go early or in prime productivity windows).
      - Respect estimated durations (duration property in minutes). If duration is unspecified or 0, default to 45 or 60 minutes.
      - Account for deadlines/due dates (closer deadlines or overdue tasks should trigger risks / be prioritized).
      - Keep short buffer breaks between intensive tasks.
      - Return task-specific assistant notes explaining why this timing is wise or tips on how to prepare.
      - Frame reminders and insights with supportive, sophisticated, and encouraging human-like voice. Check if there are any overdue tasks or tasks due today and write clear warning objects.`;

      const prompt = `Design an optimal daily schedule.
      - Current date and local time: ${currentLocalTime}
      - Work hours range: ${workStart} to ${workEnd}
      - Active, uncompleted tasks list: ${JSON.stringify(tasks)}
      
      Please analyze the current workload, priorities, and deadlines, then arrange these tasks into an exquisite, achievable sequence. Make sure the output is a valid JSON object matching the requested schema.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              schedule: {
                type: Type.ARRAY,
                description: "Array of timeblocks scheduled for the tasks.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    taskId: { type: Type.STRING },
                    startTime: { type: Type.STRING, description: "Start time block in 24h format (e.g. '09:00')" },
                    endTime: { type: Type.STRING, description: "End time block in 24h format (e.g. '10:00')" },
                    assistantNote: { type: Type.STRING, description: "Personalized advice or helpful tips on tackles." }
                  },
                  required: ["taskId", "startTime", "endTime"]
                }
              },
              insights: {
                type: Type.OBJECT,
                properties: {
                  bestProductivityTime: { type: Type.STRING, description: "Best bracket for focus (e.g., '10:00 AM - 12:00 PM')" },
                  productivityReason: { type: Type.STRING, description: "Why that slot is superior today based on task profiles." },
                  deadlineRisks: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING }, 
                    description: "Warnings about approaching deadlines or overdue milestones." 
                  },
                  generalAdvice: { type: Type.STRING, description: "A high-quality, friendly, empowering note of insight from a coach." }
                },
                required: ["bestProductivityTime", "productivityReason", "deadlineRisks", "generalAdvice"]
              }
            },
            required: ["schedule", "insights"]
          }
        }
      });

      const textResult = response.text;
      if (!textResult) {
        throw new Error("No response output from Gemini model.");
      }

      const parsed = JSON.parse(textResult);
      res.json(parsed);

    } catch (error: any) {
      console.error("Gemini Scheduler Failed, falling back to local heuristic scheduler:", error);
      const fallback = generateHeuristicSchedule(req.body.tasks, req.body.currentLocalTime, req.body.workStart, req.body.workEnd);
      res.json({ ...fallback, isFallback: true, error: error.message });
    }
  });

  // Heuristic fall-back system in case of API offline, key unconfigured or errors
  function generateHeuristicSchedule(tasks: any[], currentLocalTime: string, workStart: string, workEnd: string) {
    const list = [...(tasks || [])].filter(t => t.status !== 'completed');
    
    // Priority weights (high = 3, medium = 2, low = 1)
    const weights = { high: 3, medium: 2, low: 1 };
    list.sort((a, b) => {
      const wa = weights[a.priority as keyof typeof weights] || 0;
      const wb = weights[b.priority as keyof typeof weights] || 0;
      if (wa !== wb) return wb - wa;
      return (a.dueDate || '').localeCompare(b.dueDate || '');
    });

    const schedule: any[] = [];
    let curHour = parseInt(workStart.split(":")[0]) || 9;
    let curMin = parseInt(workStart.split(":")[1]) || 0;

    for (const task of list) {
      const duration = task.duration || 60;
      const pad = (v: number) => v.toString().padStart(2, '0');
      
      const st = `${pad(curHour)}:${pad(curMin)}`;
      
      let endM = curMin + duration;
      let endH = curHour + Math.floor(endM / 60);
      endM = endM % 60;
      
      const et = `${pad(endH)}:${pad(endM)}`;
      
      schedule.push({
        taskId: task.id,
        startTime: st,
        endTime: et,
        assistantNote: `Heuristically scheduled early due to ${task.priority} priority ranking. Take it step-by-step!`
      });

      // 10 minutes buffer break
      curMin = endM + 10;
      curHour = endH + Math.floor(curMin / 60);
      curMin = curMin % 60;
    }

    const todayStr = (currentLocalTime || new Date().toISOString()).split('T')[0];
    const risks: string[] = [];
    for (const task of list) {
      if (task.dueDate && task.dueDate < todayStr) {
        risks.push(`Task "${task.title}" is overdue since ${task.dueDate}.`);
      } else if (task.dueDate && task.dueDate === todayStr) {
        risks.push(`Task "${task.title}" is due today!`);
      }
    }

    if (risks.length === 0) {
      risks.push("No immediate high-risk milestone deadlines found.");
    }

    return {
      schedule,
      insights: {
        bestProductivityTime: "09:30 AM - 11:30 AM",
        productivityReason: "Fresh energy levels ideal for tackling your high priority task blocks.",
        deadlineRisks: risks,
        generalAdvice: "A cohesive day plan was computed based on your priority parameters. Focus on doing one thing at a time with clear, dedicated margins!"
      }
    };
  }

  // Vite development middleware vs Static Production bundle logic
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
