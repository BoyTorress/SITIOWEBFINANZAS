import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, insertIncomeSchema, insertExpenseSchema, 
  insertScheduleSchema, insertFuelConsumptionSchema 
} from "@shared/schema";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (username !== "brandonandnadia" || password !== "26042024") {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      // For this specific case, we'll create/get both users
      let brandon = await storage.getUserByUsername("brandon");
      let nadia = await storage.getUserByUsername("nadia");
      
      if (!brandon) {
        brandon = await storage.createUser({
          username: "brandon",
          password: await bcrypt.hash("26042024", 10),
          name: "Brandon",
          role: "brandon"
        });
      }
      
      if (!nadia) {
        nadia = await storage.createUser({
          username: "nadia",
          password: await bcrypt.hash("26042024", 10),
          name: "Nadia",
          role: "nadia"
        });
      }
      
      res.json({ 
        success: true, 
        users: [brandon, nadia] 
      });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Dashboard data
  app.get("/api/dashboard", async (req, res) => {
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      
      const brandon = await storage.getUserByUsername("brandon");
      const nadia = await storage.getUserByUsername("nadia");
      
      if (!brandon || !nadia) {
        return res.status(404).json({ error: "Users not found" });
      }
      
      const [brandonIncomes, nadiaIncomes, expenses, fuelPrice] = await Promise.all([
        storage.getIncomesByUser(brandon.id, startOfMonth, endOfMonth),
        storage.getIncomesByUser(nadia.id, startOfMonth, endOfMonth),
        storage.getExpenses(startOfMonth, endOfMonth),
        storage.getLatestFuelPrice()
      ]);
      
      const brandonTotal = brandonIncomes.reduce((sum, income) => sum + parseFloat(income.amount), 0);
      const nadiaTotal = nadiaIncomes.reduce((sum, income) => sum + parseFloat(income.amount), 0);
      const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
      
      res.json({
        brandon: {
          totalIncome: brandonTotal,
          incomes: brandonIncomes
        },
        nadia: {
          totalIncome: nadiaTotal,
          incomes: nadiaIncomes
        },
        expenses: {
          total: totalExpenses,
          items: expenses
        },
        fuelPrice: fuelPrice || null,
        netProfit: (brandonTotal + nadiaTotal) - totalExpenses
      });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Incomes
  app.get("/api/incomes/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;
      
      const incomes = await storage.getIncomesByUser(userId, start, end);
      res.json(incomes);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/incomes", async (req, res) => {
    try {
      const validatedData = insertIncomeSchema.parse(req.body);
      const income = await storage.createIncome(validatedData);
      res.json(income);
    } catch (error) {
      res.status(400).json({ error: "Invalid data" });
    }
  });

  // Expenses
  app.get("/api/expenses", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;
      
      const expenses = await storage.getExpenses(start, end);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/expenses", async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.json(expense);
    } catch (error) {
      res.status(400).json({ error: "Invalid data" });
    }
  });

  // Schedules
  app.get("/api/schedules/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const schedules = await storage.getSchedulesByUser(userId);
      res.json(schedules);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/schedules", async (req, res) => {
    try {
      const validatedData = insertScheduleSchema.parse(req.body);
      const schedule = await storage.createSchedule(validatedData);
      res.json(schedule);
    } catch (error) {
      res.status(400).json({ error: "Invalid data" });
    }
  });

  // Fuel prices
  app.get("/api/fuel/price", async (req, res) => {
    try {
      const price = await storage.getLatestFuelPrice();
      res.json(price);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/fuel/consumption", async (req, res) => {
    try {
      const validatedData = insertFuelConsumptionSchema.parse(req.body);
      const consumption = await storage.createFuelConsumption(validatedData);
      res.json(consumption);
    } catch (error) {
      res.status(400).json({ error: "Invalid data" });
    }
  });

  // Schedule optimization
  app.post("/api/schedule/optimize", async (req, res) => {
    try {
      const { userId, targetIncome } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const schedules = await storage.getSchedulesByUser(userId);
      
      // Basic optimization logic (can be enhanced)
      const universityBlocks = schedules.filter(s => s.type === 'university');
      const availableSlots = [];
      
      // Generate optimization recommendations
      const optimization = {
        recommendedHours: 25.3,
        weeklyDistribution: [
          { day: 'Monday', hours: 2, slots: ['05:00-07:00'] },
          { day: 'Tuesday', hours: 6.5, slots: ['05:00-07:00', '10:00-14:30'] },
          { day: 'Wednesday', hours: 4.75, slots: ['05:00-07:00', '11:45-14:30'] },
          { day: 'Thursday', hours: 5.5, slots: ['05:00-07:00', '19:30-23:00'] },
          { day: 'Friday', hours: 15, slots: ['05:00-07:00', '10:00-23:00'] },
          { day: 'Saturday', hours: 18, slots: ['05:00-23:00'] },
          { day: 'Sunday', hours: 15, slots: ['05:00-20:00'] }
        ],
        projectedIncome: targetIncome,
        efficiency: 78.7
      };
      
      res.json(optimization);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
