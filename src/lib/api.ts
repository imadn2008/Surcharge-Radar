import { PERTH_SUBURBS, Suburb } from "../data/suburbs";

export interface SurgeData {
  suburbId: string;
  surgeMultiplier: number; // e.g., 1.0, 1.5, 2.5
  demandLevel: "low" | "medium" | "high";
  updatedAt: string;
  history: number[]; // Last 5 multipliers
  trafficCondition: "Light" | "Moderate" | "Heavy" | "Gridlock";
  demandTrend: "Rising" | "Falling" | "Steady";
  activeRequests: number;
}

// Store previous data to simulate history
let previousData: Record<string, number[]> = {};

// Simulate fetching surge data
export const fetchSurgeData = async (): Promise<SurgeData[]> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800));

  const now = new Date().toISOString();

  return PERTH_SUBURBS.map((suburb) => {
    // Random surge multiplier between 1.0 and 3.5
    const isSurging = Math.random() > 0.4; // 60% chance of surge
    let multiplier = 1.0;
    
    if (isSurging) {
      multiplier = 1.0 + Math.random() * 2.5;
    }
    
    multiplier = Number(multiplier.toFixed(1));

    let demandLevel: "low" | "medium" | "high" = "low";
    if (multiplier > 2.0) demandLevel = "high";
    else if (multiplier > 1.3) demandLevel = "medium";
    
    let trafficCondition: "Light" | "Moderate" | "Heavy" | "Gridlock" = "Light";
    if (multiplier > 2.5) trafficCondition = "Gridlock";
    else if (multiplier > 1.8) trafficCondition = "Heavy";
    else if (multiplier > 1.2) trafficCondition = "Moderate";

    const historyLen = previousData[suburb.id]?.length || 0;
    let demandTrend: "Rising" | "Falling" | "Steady" = "Steady";
    if (historyLen > 0) {
      const prev = previousData[suburb.id][historyLen - 1];
      if (multiplier > prev) demandTrend = "Rising";
      else if (multiplier < prev) demandTrend = "Falling";
    }

    const activeRequests = Math.floor(multiplier * (10 + Math.random() * 40));
    
    // Update history
    if (!previousData[suburb.id]) {
      previousData[suburb.id] = [1.0, 1.0, 1.0, 1.0, multiplier];
    } else {
      previousData[suburb.id] = [...previousData[suburb.id].slice(1), multiplier];
    }

    return {
      suburbId: suburb.id,
      surgeMultiplier: multiplier,
      demandLevel,
      updatedAt: now,
      history: previousData[suburb.id],
      trafficCondition,
      demandTrend,
      activeRequests,
    };
  });
};
