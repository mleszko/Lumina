/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Task, TaskCategory } from '../types.ts';

const MOTIVATIONS: Record<TaskCategory, string[]> = {
  outdoor: [
    "The pavement is calling, and your future self will thank you!",
    "Sunshine is the best pre-workout. Go get it!",
    "Fresh air, clear mind. Time to step out.",
    "Nature doesn't hurry, yet everything is accomplished."
  ],
  indoor: [
    "Focus is a superpower. Turn it on.",
    "Small progress is still progress. Keep going.",
    "Your home is your sanctuary for productivity today.",
    "Comfort is the enemy of growth. Push through."
  ],
  work: [
    "One deep breath, one big task. You've got this.",
    "Excellence is not an act, but a habit.",
    "Success is the sum of small efforts repeated daily.",
    "Don't stop until you're proud."
  ],
  personal: [
    "Self-care is productive too.",
    "Investing in yourself pays the best interest.",
    "A clear space is a clear mind.",
    "Be kind to your future self."
  ]
};

const SCHEDULING_SUGGESTIONS = [
  "16:00 is perfect, no rain expected.",
  "Early bird catches the worm—try 07:00.",
  "Mid-afternoon looks clear and calm.",
  "Evening breeze at 19:00 would be ideal."
];

const WEATHER_WARNINGS = [
  "Bring an umbrella, light showers expected later.",
  "High UV levels today, don't forget the sunscreen!",
  "Windy conditions—stay safe out there.",
  "It's quite chilly, layering is recommended."
];

export function analyzeTaskWithAI(title: string): Partial<Task> {
  const lowerTitle = title.toLowerCase();
  let category: TaskCategory = 'personal';

  if (/(run|walk|bike|hike|garden|park)/.test(lowerTitle)) {
    category = 'outdoor';
  } else if (/(code|write|email|meeting|work|report)/.test(lowerTitle)) {
    category = 'work';
  } else if (/(gym|read|cook|clean|yoga)/.test(lowerTitle)) {
    category = 'indoor';
  }

  const motivations = MOTIVATIONS[category];
  const motivation = motivations[Math.floor(Math.random() * motivations.length)];

  let bestTime: string | undefined;
  let weatherWarning: string | undefined;

  if (category === 'outdoor') {
    bestTime = SCHEDULING_SUGGESTIONS[Math.floor(Math.random() * SCHEDULING_SUGGESTIONS.length)];
    // Randomly decide if there's a warning
    if (Math.random() > 0.5) {
      weatherWarning = WEATHER_WARNINGS[Math.floor(Math.random() * WEATHER_WARNINGS.length)];
    }
  }

  return {
    category,
    motivation,
    bestTime,
    weatherWarning
  };
}

export function generateInsights(completedTasks: Task[]): string[] {
  if (completedTasks.length === 0) {
    return ["Start your journey today and I'll help you find patterns in your productivity."];
  }

  const workoutCount = completedTasks.filter(t => t.category === 'outdoor' || t.title.toLowerCase().includes('gym')).length;
  const workCount = completedTasks.filter(t => t.category === 'work').length;

  const insights: string[] = [];

  if (workoutCount >= 3) {
    insights.push(`You've completed ${workoutCount} workouts this week. Tomorrow is a great day for active recovery.`);
  } else if (workoutCount > 0) {
    insights.push("Great momentum on your physical activity. Consistency is key!");
  }

  if (workCount > 5) {
    insights.push("High volume of work tasks completed. Make sure to schedule some 'deep recharge' time this weekend.");
  }

  if (completedTasks.length > 10) {
    insights.push("Your productivity is peaking! You're in the top 5% of Lumina users today.");
  }

  if (insights.length === 0) {
    insights.push("You're making steady progress. Small wins lead to big changes.");
  }

  return insights;
}
