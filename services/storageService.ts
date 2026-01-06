import { DailyStat } from '../types';

const STORAGE_KEY = 'zenpomodoro_stats';

export const getStats = (): DailyStat[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load stats", error);
    return [];
  }
};

export const saveSession = (minutes: number) => {
  try {
    const stats = getStats();
    const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD format in local time
    
    const existingEntryIndex = stats.findIndex(s => s.date === today);

    if (existingEntryIndex >= 0) {
      stats[existingEntryIndex].count += 1;
      stats[existingEntryIndex].minutes += minutes;
    } else {
      stats.push({
        date: today,
        count: 1,
        minutes: minutes
      });
    }

    // Keep only last 30 days to keep storage clean
    const cleanedStats = stats.slice(-30);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanedStats));
    return cleanedStats;
  } catch (error) {
    console.error("Failed to save session", error);
    return [];
  }
};

export const clearStats = () => {
  localStorage.removeItem(STORAGE_KEY);
};