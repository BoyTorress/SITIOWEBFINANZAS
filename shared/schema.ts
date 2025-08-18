import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(), // 'brandon' | 'nadia'
  createdAt: timestamp("created_at").defaultNow(),
});

export const incomes = pgTable("incomes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'uber' | 'teaching' | 'tutoring'
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  hours: decimal("hours", { precision: 5, scale: 2 }), // for hourly work
  description: text("description"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // 'rent_apartment' | 'rent_car' | 'credit' | 'fuel' | 'utilities' | 'groceries' | 'pharmacy' | 'gym' | 'other'
  subcategory: text("subcategory"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  isFixed: boolean("is_fixed").default(false),
  description: text("description"),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const schedules = pgTable("schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // 'uber' | 'university' | 'blocked'
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  startTime: text("start_time").notNull(), // HH:MM format
  endTime: text("end_time").notNull(), // HH:MM format
  isRecurring: boolean("is_recurring").default(true),
  description: text("description"),
  date: timestamp("date"), // for specific date overrides
  createdAt: timestamp("created_at").defaultNow(),
});

export const fuelPrices = pgTable("fuel_prices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  pricePerLiter: decimal("price_per_liter", { precision: 8, scale: 2 }).notNull(),
  source: text("source"), // API source
  region: text("region").default('chile'),
  fuelType: text("fuel_type").default('gasoline_93'),
  updatedAt: timestamp("updated_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fuelConsumption = pgTable("fuel_consumption", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  kilometers: decimal("kilometers", { precision: 8, scale: 2 }).notNull(),
  liters: decimal("liters", { precision: 8, scale: 2 }).notNull(),
  cost: decimal("cost", { precision: 12, scale: 2 }).notNull(),
  pricePerLiter: decimal("price_per_liter", { precision: 8, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  incomes: many(incomes),
  schedules: many(schedules),
  fuelConsumption: many(fuelConsumption),
}));

export const incomesRelations = relations(incomes, ({ one }) => ({
  user: one(users, {
    fields: [incomes.userId],
    references: [users.id],
  }),
}));

export const schedulesRelations = relations(schedules, ({ one }) => ({
  user: one(users, {
    fields: [schedules.userId],
    references: [users.id],
  }),
}));

export const fuelConsumptionRelations = relations(fuelConsumption, ({ one }) => ({
  user: one(users, {
    fields: [fuelConsumption.userId],
    references: [users.id],
  }),
}));

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertIncomeSchema = createInsertSchema(incomes).omit({ id: true, createdAt: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true, createdAt: true });
export const insertScheduleSchema = createInsertSchema(schedules).omit({ id: true, createdAt: true });
export const insertFuelPriceSchema = createInsertSchema(fuelPrices).omit({ id: true, createdAt: true, updatedAt: true });
export const insertFuelConsumptionSchema = createInsertSchema(fuelConsumption).omit({ id: true, createdAt: true });
export const insertSettingSchema = createInsertSchema(settings).omit({ id: true, updatedAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Income = typeof incomes.$inferSelect;
export type InsertIncome = z.infer<typeof insertIncomeSchema>;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Schedule = typeof schedules.$inferSelect;
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;
export type FuelPrice = typeof fuelPrices.$inferSelect;
export type InsertFuelPrice = z.infer<typeof insertFuelPriceSchema>;
export type FuelConsumption = typeof fuelConsumption.$inferSelect;
export type InsertFuelConsumption = z.infer<typeof insertFuelConsumptionSchema>;
export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;
