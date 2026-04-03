import type { ROESnapshot } from '@/types';

// Default ROE values as fallback
const DEFAULT_ROE: ROESnapshot = {
  SGD: 62.5,
  INR: 1,
  THB: 2.5,
  USD: 83.0
};

let cachedROE: ROESnapshot | null = null;
let lastFetchTime: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const roeService = {
  async fetchCurrentROE(): Promise<ROESnapshot> {
    try {
      // Check cache first
      if (cachedROE && Date.now() - lastFetchTime < CACHE_DURATION) {
        return cachedROE;
      }

      // Fetch from TravClan ROE API
      const response = await fetch('https://roe.travclan.ai/', {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Parse the ROE data from the API response
      // The API returns rates in format: { SGD: 62.5, THB: 2.5, USD: 83.0, INR: 1 }
      const roeData: ROESnapshot = {
        SGD: data.SGD || data.sgd || DEFAULT_ROE.SGD,
        INR: data.INR || data.inr || 1,
        THB: data.THB || data.thb || DEFAULT_ROE.THB,
        USD: data.USD || data.usd || DEFAULT_ROE.USD,
      };

      // Validate rates
      if (roeData.SGD <= 0 || roeData.THB <= 0 || roeData.USD <= 0) {
        console.warn('Invalid ROE values received, using defaults');
        return DEFAULT_ROE;
      }

      cachedROE = roeData;
      lastFetchTime = Date.now();

      return roeData;
    } catch (error) {
      console.error('Error fetching ROE:', error);
      // Return cached or default values on error
      return cachedROE || DEFAULT_ROE;
    }
  },

  convertToINR(amount: number, currency: string, roeSnapshot: ROESnapshot): number {
    const rate = roeSnapshot[currency as keyof ROESnapshot];
    if (!rate || rate <= 0) {
      console.warn(`Invalid ROE rate for ${currency}: ${rate}`);
      return amount;
    }
    return amount * rate;
  },

  calculateProfitPercentage(profit: number, sp: number): number {
    if (sp <= 0) return 0;
    return parseFloat(((profit / sp) * 100).toFixed(2));
  },

  getCachedROE(): ROESnapshot | null {
    return cachedROE;
  },

  clearCache(): void {
    cachedROE = null;
    lastFetchTime = 0;
  }
};
