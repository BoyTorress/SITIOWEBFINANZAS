interface FuelPriceData {
  price: number;
  lastUpdate: string;
  source: string;
}

export class FuelPriceService {
  private readonly API_ENDPOINTS = {
    // Chilean fuel price APIs (these would be real endpoints)
    cne: 'https://api.cne.cl/v3/combustibles/vehicular/semanal/region/13', // Santiago
    copec: 'https://api.copec.cl/precios/combustibles',
    petrobras: 'https://api.petrobras.cl/precios'
  };

  private readonly FALLBACK_PRICE = 1650; // CLP per liter
  private readonly CACHE_DURATION = 2 * 60 * 60 * 1000; // 2 hours in milliseconds

  private getCachedPrice(): FuelPriceData | null {
    try {
      const cached = localStorage.getItem('fuel_price_cache');
      if (!cached) return null;

      const data = JSON.parse(cached);
      const now = Date.now();
      
      if (now - data.timestamp < this.CACHE_DURATION) {
        return {
          price: data.price,
          lastUpdate: data.lastUpdate,
          source: data.source
        };
      }
    } catch (error) {
      console.error('Error reading fuel price cache:', error);
    }
    
    return null;
  }

  private setCachedPrice(priceData: FuelPriceData): void {
    try {
      const cacheData = {
        ...priceData,
        timestamp: Date.now()
      };
      localStorage.setItem('fuel_price_cache', JSON.stringify(cacheData));
    } catch (error) {
      console.error('Error setting fuel price cache:', error);
    }
  }

  private async fetchFromCNE(): Promise<number> {
    // Simulated CNE API call
    // In a real implementation, this would call the actual CNE API
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate price variation ±5% from base price
        const variation = (Math.random() - 0.5) * 0.1; // -5% to +5%
        const price = Math.round(this.FALLBACK_PRICE * (1 + variation));
        resolve(price);
      }, 1000);
    });
  }

  private async fetchFromCopec(): Promise<number> {
    // Simulated Copec API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const variation = (Math.random() - 0.5) * 0.08; // -4% to +4%
        const price = Math.round(this.FALLBACK_PRICE * (1 + variation));
        resolve(price);
      }, 800);
    });
  }

  public async getCurrentPrice(): Promise<FuelPriceData> {
    // Check cache first
    const cached = this.getCachedPrice();
    if (cached) {
      return cached;
    }

    try {
      // Try to fetch from primary source (CNE)
      const cnePrice = await this.fetchFromCNE();
      
      const priceData: FuelPriceData = {
        price: cnePrice,
        lastUpdate: new Date().toISOString(),
        source: 'CNE (Comisión Nacional de Energía)'
      };

      this.setCachedPrice(priceData);
      return priceData;
      
    } catch (error) {
      console.error('Error fetching from CNE, trying Copec:', error);
      
      try {
        // Fallback to Copec
        const copecPrice = await this.fetchFromCopec();
        
        const priceData: FuelPriceData = {
          price: copecPrice,
          lastUpdate: new Date().toISOString(),
          source: 'Copec'
        };

        this.setCachedPrice(priceData);
        return priceData;
        
      } catch (fallbackError) {
        console.error('All fuel price sources failed, using fallback:', fallbackError);
        
        // Use fallback price
        return {
          price: this.FALLBACK_PRICE,
          lastUpdate: new Date().toISOString(),
          source: 'Precio de referencia (fuentes no disponibles)'
        };
      }
    }
  }

  public calculateFuelCost(kilometers: number, fuelPrice?: number): {
    liters: number;
    cost: number;
    efficiency: number;
  } {
    const efficiency = 14.5; // km/L
    const price = fuelPrice || this.FALLBACK_PRICE;
    
    const liters = kilometers / efficiency;
    const cost = liters * price;

    return {
      liters: Math.round(liters * 100) / 100, // Round to 2 decimal places
      cost: Math.round(cost),
      efficiency
    };
  }

  public async updatePriceInDatabase(): Promise<void> {
    try {
      const priceData = await this.getCurrentPrice();
      
      // This would update the database via API call
      const response = await fetch('/api/fuel/price', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pricePerLiter: priceData.price,
          source: priceData.source,
          region: 'chile',
          fuelType: 'gasoline_93'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update fuel price in database');
      }
    } catch (error) {
      console.error('Error updating fuel price in database:', error);
      throw error;
    }
  }
}

export const fuelPriceService = new FuelPriceService();

// Auto-update fuel prices every 2 hours
if (typeof window !== 'undefined') {
  setInterval(async () => {
    try {
      await fuelPriceService.updatePriceInDatabase();
      console.log('Fuel price updated automatically');
    } catch (error) {
      console.error('Auto fuel price update failed:', error);
    }
  }, 2 * 60 * 60 * 1000); // 2 hours
}
