import { 
  users, incomes, expenses, schedules, fuelPrices, fuelConsumption, settings,
  type User, type InsertUser, type Income, type InsertIncome, 
  type Expense, type InsertExpense, type Schedule, type InsertSchedule,
  type FuelPrice, type InsertFuelPrice, type FuelConsumption, type InsertFuelConsumption,
  type Setting, type InsertSetting
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, asc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Incomes
  getIncomesByUser(userId: string, startDate?: Date, endDate?: Date): Promise<Income[]>;
  createIncome(income: InsertIncome): Promise<Income>;
  updateIncome(id: string, income: Partial<InsertIncome>): Promise<Income>;
  deleteIncome(id: string): Promise<void>;
  
  // Expenses
  getExpenses(startDate?: Date, endDate?: Date): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense>;
  deleteExpense(id: string): Promise<void>;
  
  // Schedules
  getSchedulesByUser(userId: string): Promise<Schedule[]>;
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule>;
  deleteSchedule(id: string): Promise<void>;
  
  // Fuel
  getLatestFuelPrice(): Promise<FuelPrice | undefined>;
  createFuelPrice(fuelPrice: InsertFuelPrice): Promise<FuelPrice>;
  getFuelConsumptionByUser(userId: string, startDate?: Date, endDate?: Date): Promise<FuelConsumption[]>;
  createFuelConsumption(consumption: InsertFuelConsumption): Promise<FuelConsumption>;
  
  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getIncomesByUser(userId: string, startDate?: Date, endDate?: Date): Promise<Income[]> {
    let whereConditions = [eq(incomes.userId, userId)];
    
    if (startDate && endDate) {
      whereConditions.push(
        gte(incomes.date, startDate),
        lte(incomes.date, endDate)
      );
    }
    
    return await db.select().from(incomes)
      .where(and(...whereConditions))
      .orderBy(desc(incomes.date));
  }

  async createIncome(income: InsertIncome): Promise<Income> {
    const [created] = await db.insert(incomes).values(income).returning();
    return created;
  }

  async updateIncome(id: string, income: Partial<InsertIncome>): Promise<Income> {
    const [updated] = await db.update(incomes)
      .set(income)
      .where(eq(incomes.id, id))
      .returning();
    return updated;
  }

  async deleteIncome(id: string): Promise<void> {
    await db.delete(incomes).where(eq(incomes.id, id));
  }

  async getExpenses(startDate?: Date, endDate?: Date): Promise<Expense[]> {
    let whereConditions = [];
    
    if (startDate && endDate) {
      whereConditions.push(
        gte(expenses.date, startDate),
        lte(expenses.date, endDate)
      );
    }
    
    if (whereConditions.length > 0) {
      return await db.select().from(expenses)
        .where(and(...whereConditions))
        .orderBy(desc(expenses.date));
    } else {
      return await db.select().from(expenses)
        .orderBy(desc(expenses.date));
    }
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [created] = await db.insert(expenses).values(expense).returning();
    return created;
  }

  async updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense> {
    const [updated] = await db.update(expenses)
      .set(expense)
      .where(eq(expenses.id, id))
      .returning();
    return updated;
  }

  async deleteExpense(id: string): Promise<void> {
    await db.delete(expenses).where(eq(expenses.id, id));
  }

  async getSchedulesByUser(userId: string): Promise<Schedule[]> {
    return await db.select().from(schedules)
      .where(eq(schedules.userId, userId))
      .orderBy(asc(schedules.dayOfWeek), asc(schedules.startTime));
  }

  async createSchedule(schedule: InsertSchedule): Promise<Schedule> {
    const [created] = await db.insert(schedules).values(schedule).returning();
    return created;
  }

  async updateSchedule(id: string, schedule: Partial<InsertSchedule>): Promise<Schedule> {
    const [updated] = await db.update(schedules)
      .set(schedule)
      .where(eq(schedules.id, id))
      .returning();
    return updated;
  }

  async deleteSchedule(id: string): Promise<void> {
    await db.delete(schedules).where(eq(schedules.id, id));
  }

  async getLatestFuelPrice(): Promise<FuelPrice | undefined> {
    const [price] = await db.select().from(fuelPrices)
      .orderBy(desc(fuelPrices.updatedAt))
      .limit(1);
    return price || undefined;
  }

  async createFuelPrice(fuelPrice: InsertFuelPrice): Promise<FuelPrice> {
    const [created] = await db.insert(fuelPrices).values(fuelPrice).returning();
    return created;
  }

  async getFuelConsumptionByUser(userId: string, startDate?: Date, endDate?: Date): Promise<FuelConsumption[]> {
    let whereConditions = [eq(fuelConsumption.userId, userId)];
    
    if (startDate && endDate) {
      whereConditions.push(
        gte(fuelConsumption.date, startDate),
        lte(fuelConsumption.date, endDate)
      );
    }
    
    return await db.select().from(fuelConsumption)
      .where(and(...whereConditions))
      .orderBy(desc(fuelConsumption.date));
  }

  async createFuelConsumption(consumption: InsertFuelConsumption): Promise<FuelConsumption> {
    const [created] = await db.insert(fuelConsumption).values(consumption).returning();
    return created;
  }

  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting || undefined;
  }

  async setSetting(setting: InsertSetting): Promise<Setting> {
    const existingSetting = await this.getSetting(setting.key);
    
    if (existingSetting) {
      const [updated] = await db.update(settings)
        .set({ value: setting.value, updatedAt: new Date() })
        .where(eq(settings.key, setting.key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings).values(setting).returning();
      return created;
    }
  }
}

export const storage = new DatabaseStorage();
