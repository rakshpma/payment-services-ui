import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { paymentFilterSchema, paymentProcessSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get payments with filtering and pagination
  app.get("/api/payments", async (req, res) => {
    try {
      const filter = paymentFilterSchema.parse({
        status: req.query.status,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      });

      const result = await storage.getPayments(filter);
      res.json(result);
    } catch (error) {
      res.status(400).json({ message: "Invalid filter parameters", error });
    }
  });

  // Get single payment
  app.get("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ message: "Error fetching payment", error });
    }
  });

  // Process payments
  app.post("/api/payments/process", async (req, res) => {
    try {
      const processData = paymentProcessSchema.parse(req.body);
      
      // Validate bank configuration exists
      const bankConfig = await storage.getBankConfiguration(processData.bankCode);
      if (!bankConfig) {
        return res.status(400).json({ message: "Invalid bank configuration" });
      }

      // Simulate payment processing
      const results = [];
      for (const paymentId of processData.paymentIds) {
        const payment = await storage.getPayment(paymentId);
        if (!payment) {
          results.push({ paymentId, status: "error", message: "Payment not found" });
          continue;
        }

        // Simulate bank API call based on payment mode and bank
        const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
        
        // For demo purposes, simulate success/failure (90% success rate)
        const isSuccess = Math.random() > 0.1;
        const newStatus = isSuccess ? "success" : "failed";
        
        const updatedPayment = await storage.updatePaymentStatus(
          paymentId,
          newStatus,
          isSuccess ? transactionId : undefined,
          isSuccess ? bankConfig.bankName : undefined
        );

        results.push({
          paymentId,
          status: newStatus,
          transactionId: isSuccess ? transactionId : undefined,
          message: isSuccess ? "Payment processed successfully" : "Payment processing failed"
        });
      }

      res.json({
        message: "Payment processing completed",
        results,
        bankUsed: bankConfig.bankName,
        paymentMode: processData.paymentMode
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid payment process data", error });
    }
  });

  // Get bank configurations
  app.get("/api/banks", async (req, res) => {
    try {
      const banks = await storage.getBankConfigurations();
      res.json(banks);
    } catch (error) {
      res.status(500).json({ message: "Error fetching bank configurations", error });
    }
  });

  // Export payments
  app.get("/api/payments/export/:format", async (req, res) => {
    try {
      const format = req.params.format;
      if (!["excel", "csv", "pdf"].includes(format)) {
        return res.status(400).json({ message: "Invalid export format" });
      }

      const filter = paymentFilterSchema.parse({
        status: req.query.status,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        page: 1,
        limit: 1000, // Export all matching records
      });

      const { payments } = await storage.getPayments(filter);

      // For demo purposes, return export configuration
      // In real implementation, this would generate actual files
      res.json({
        message: `Exporting ${payments.length} payments in ${format} format`,
        format,
        recordCount: payments.length,
        downloadUrl: `/downloads/payments_${Date.now()}.${format}`,
        payments: payments.map(p => ({
          orderId: p.orderId,
          lotId: p.lotId,
          serviceName: p.serviceName,
          serviceProvider: p.serviceProvider,
          totalAmount: p.totalAmount,
          status: p.status,
          createdAt: p.createdAt
        }))
      });
    } catch (error) {
      res.status(400).json({ message: "Export failed", error });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
