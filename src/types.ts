/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TaskCategory = 'outdoor' | 'indoor' | 'work' | 'personal';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  category: TaskCategory;
  motivation?: string;
  bestTime?: string;
  weatherWarning?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  isRainy: boolean;
  forecast: { time: string; condition: string }[];
}
