interface TimeSlot {
  day: number; // 0-6 (Sunday-Saturday)
  start: string; // HH:MM format
  end: string; // HH:MM format
  type: 'available' | 'university' | 'blocked';
}

interface OptimizationResult {
  recommendedHours: number;
  weeklySchedule: TimeSlot[];
  projectedIncome: number;
  efficiency: number;
}

export class ScheduleOptimizer {
  private readonly HOURLY_RATE = 10000; // CLP per hour
  private readonly FUEL_EFFICIENCY = 14.5; // km/L
  private readonly AVERAGE_KM_PER_HOUR = 25; // Average km covered per hour of Uber work

  private universitySchedule: TimeSlot[] = [
    { day: 1, start: '08:30', end: '16:00', type: 'university' }, // Monday
    { day: 2, start: '08:30', end: '10:00', type: 'university' }, // Tuesday
    { day: 2, start: '14:30', end: '17:45', type: 'university' }, // Tuesday
    { day: 3, start: '08:30', end: '11:45', type: 'university' }, // Wednesday
    { day: 3, start: '14:30', end: '17:45', type: 'university' }, // Wednesday
    { day: 4, start: '14:30', end: '19:30', type: 'university' }, // Thursday
    { day: 5, start: '08:30', end: '10:00', type: 'university' }, // Friday
  ];

  private blockedHours: TimeSlot[] = [
    // Sleep hours (23:00 - 05:00)
    ...Array.from({ length: 7 }, (_, day) => ({
      day,
      start: '23:00',
      end: '05:00',
      type: 'blocked' as const
    }))
  ];

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  private calculateHours(start: string, end: string): number {
    const startMinutes = this.timeToMinutes(start);
    let endMinutes = this.timeToMinutes(end);
    
    // Handle overnight shifts
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60;
    }
    
    return (endMinutes - startMinutes) / 60;
  }

  private isTimeSlotBlocked(day: number, start: string, end: string): boolean {
    const startMinutes = this.timeToMinutes(start);
    const endMinutes = this.timeToMinutes(end);

    // Check university schedule
    for (const uniSlot of this.universitySchedule) {
      if (uniSlot.day === day) {
        const uniStart = this.timeToMinutes(uniSlot.start);
        const uniEnd = this.timeToMinutes(uniSlot.end);
        
        // Check for overlap
        if (startMinutes < uniEnd && endMinutes > uniStart) {
          return true;
        }
      }
    }

    // Check blocked hours (sleep)
    for (const blockedSlot of this.blockedHours) {
      if (blockedSlot.day === day) {
        const blockedStart = this.timeToMinutes(blockedSlot.start);
        let blockedEnd = this.timeToMinutes(blockedSlot.end);
        
        // Handle overnight blocked hours
        if (blockedEnd < blockedStart) {
          blockedEnd += 24 * 60;
        }
        
        // Check for overlap with overnight consideration
        if ((startMinutes < blockedEnd && endMinutes > blockedStart) ||
            (startMinutes >= 23 * 60 && endMinutes <= 5 * 60)) {
          return true;
        }
      }
    }

    return false;
  }

  private generateOptimalSchedule(targetIncome: number): TimeSlot[] {
    const targetHours = targetIncome / this.HOURLY_RATE;
    const optimalSlots: TimeSlot[] = [];

    // Priority 1: Early morning slots (05:00-07:00) on weekdays
    for (let day = 1; day <= 5; day++) {
      if (!this.isTimeSlotBlocked(day, '05:00', '07:00')) {
        optimalSlots.push({
          day,
          start: '05:00',
          end: '07:00',
          type: 'available'
        });
      }
    }

    // Priority 2: Available slots between university classes
    const weekdayGaps = [
      { day: 2, start: '10:00', end: '14:30' }, // Tuesday gap
      { day: 3, start: '11:45', end: '14:30' }, // Wednesday gap
      { day: 4, start: '19:30', end: '23:00' }, // Thursday evening
      { day: 5, start: '10:00', end: '23:00' }, // Friday afternoon/evening
    ];

    for (const gap of weekdayGaps) {
      if (!this.isTimeSlotBlocked(gap.day, gap.start, gap.end)) {
        optimalSlots.push({
          day: gap.day,
          start: gap.start,
          end: gap.end,
          type: 'available'
        });
      }
    }

    // Priority 3: Weekend slots (maximize Saturday and Sunday)
    const weekendSlots = [
      { day: 6, start: '05:00', end: '23:00' }, // Saturday
      { day: 0, start: '05:00', end: '20:00' }, // Sunday
    ];

    for (const slot of weekendSlots) {
      if (!this.isTimeSlotBlocked(slot.day, slot.start, slot.end)) {
        optimalSlots.push({
          day: slot.day,
          start: slot.start,
          end: slot.end,
          type: 'available'
        });
      }
    }

    return optimalSlots;
  }

  public optimize(currentIncome: number, targetIncome: number, fuelPricePerLiter: number = 1650): OptimizationResult {
    const currentHours = currentIncome / this.HOURLY_RATE;
    const targetHours = targetIncome / this.HOURLY_RATE;
    const additionalHours = Math.max(0, targetHours - currentHours);

    const optimizedSchedule = this.generateOptimalSchedule(targetIncome);
    
    // Calculate total available hours from optimized schedule
    const totalAvailableHours = optimizedSchedule.reduce((sum, slot) => {
      return sum + this.calculateHours(slot.start, slot.end);
    }, 0);

    // Calculate fuel costs
    const totalKilometers = targetHours * this.AVERAGE_KM_PER_HOUR;
    const fuelLiters = totalKilometers / this.FUEL_EFFICIENCY;
    const fuelCost = fuelLiters * fuelPricePerLiter;
    
    const netIncome = targetIncome - fuelCost;
    const efficiency = totalAvailableHours > 0 ? (targetHours / totalAvailableHours) * 100 : 0;

    return {
      recommendedHours: additionalHours,
      weeklySchedule: optimizedSchedule,
      projectedIncome: netIncome,
      efficiency: Math.min(100, efficiency)
    };
  }

  public getWeeklyDistribution(targetIncome: number): Array<{ day: string, hours: number, slots: string[] }> {
    const schedule = this.generateOptimalSchedule(targetIncome);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    const distribution = days.map((dayName, dayIndex) => {
      const daySlots = schedule.filter(slot => slot.day === dayIndex);
      const totalHours = daySlots.reduce((sum, slot) => {
        return sum + this.calculateHours(slot.start, slot.end);
      }, 0);
      
      const slotStrings = daySlots.map(slot => `${slot.start}-${slot.end}`);
      
      return {
        day: dayName,
        hours: totalHours,
        slots: slotStrings
      };
    });

    return distribution.filter(d => d.hours > 0);
  }
}

export const scheduleOptimizer = new ScheduleOptimizer();
