import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("buyer_individual"),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  orderId: text("order_id").notNull().unique(),
  invoiceNo: text("invoice_no").notNull(),
  lotId: text("lot_id").notNull(),
  serviceName: text("service_name").notNull(),
  serviceProvider: text("service_provider").notNull(),
  baseAmount: decimal("base_amount", { precision: 12, scale: 2 }).notNull(),
  fees: decimal("fees", { precision: 12, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // pending, success, failed
  sellerName: text("seller_name").notNull(),
  buyerName: text("buyer_name").notNull(),
  transactionId: text("transaction_id"),
  paymentMethod: text("payment_method"),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const bankConfigurations = pgTable("bank_configurations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bankCode: text("bank_code").notNull().unique(), // hdfc, axis, idfc, sbi
  bankName: text("bank_name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  apiEndpoint: text("api_endpoint"),
  encryptionKey: text("encryption_key"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBankConfigSchema = createInsertSchema(bankConfigurations).omit({
  id: true,
});

export const paymentFilterSchema = z.object({
  status: z.enum(["pending", "success", "failed"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.number().default(1),
  limit: z.number().default(10),
});

export const paymentProcessSchema = z.object({
  paymentIds: z.array(z.string()).min(1),
  paymentMode: z.enum([
    "full-online",
    "cash-online-with-fee", 
    "cash-online-without-fee",
    "online-except-market",
    "cash-except-market"
  ]),
  bankCode: z.string().min(1),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertBankConfig = z.infer<typeof insertBankConfigSchema>;
export type BankConfiguration = typeof bankConfigurations.$inferSelect;
export type PaymentFilter = z.infer<typeof paymentFilterSchema>;
export type PaymentProcess = z.infer<typeof paymentProcessSchema>;
