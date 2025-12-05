
import { GoogleGenAI } from "@google/genai";
import { Habit } from '../types';

export const generateImprovementSuggestions = async (
  failedHabitIds: string[],
  allHabits: Habit[]
): Promise<string> => {
  // Initialize AI client assuming process.env.API_KEY is available and valid
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  if (failedHabitIds.length === 0) {
    return "Perfect score! Keep up the momentum. Discipline is a muscle, and you are training it well.";
  }

  const failedHabitLabels = failedHabitIds.map(id => {
    const habit = allHabits.find(h => h.id === id);
    return habit ? `${habit.name} (${habit.type === 'avoid' ? 'You did this but should avoid it' : 'You skipped this'})` : id;
  });

  const prompt = `
    You are a stoic, non-judgmental, but firm discipline coach for a 30-day dopamine detox.
    The user has failed the following habits today:
    ${failedHabitLabels.join(', ')}

    Provide a short, actionable, and motivational improvement plan.
    - Format as a bulleted list.
    - Keep it under 150 words.
    - Focus on immediate recovery for tomorrow.
    - Do not lecture; provide tactical advice (e.g., if they stayed up late, suggest blue light filters or reading fiction).
    - Tone: Futuristic, minimal, encouraging.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Could not generate suggestions. Stay focused.";
  } catch (error) {
    console.error("Error generating feedback:", error);
    return "System offline. Realign your focus manually.";
  }
};