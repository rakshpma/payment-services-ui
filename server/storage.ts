import { type User, type InsertUser, type Payment, type InsertPayment, type BankConfiguration, type InsertBankConfig, type PaymentFilter } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getPayments(filter: PaymentFilter): Promise<{ payments: Payment[], total: number }>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePaymentStatus(id: string, status: string, transactionId?: string, paymentMethod?: string): Promise<Payment | undefined>;
  
  getBankConfigurations(): Promise<BankConfiguration[]>;
  getBankConfiguration(bankCode: string): Promise<BankConfiguration | undefined>;
  createBankConfiguration(config: InsertBankConfig): Promise<BankConfiguration>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private payments: Map<string, Payment>;
  private bankConfigurations: Map<string, BankConfiguration>;

  constructor() {
    this.users = new Map();
    this.payments = new Map();
    this.bankConfigurations = new Map();
    this.initializeData();
  }

  private initializeData() {
    // Initialize sample bank configurations
    const banks = [
      { bankCode: "hdfc", bankName: "HDFC Bank", isActive: true, apiEndpoint: "/api/hdfc", encryptionKey: "hdfc_key" },
      { bankCode: "axis", bankName: "Axis Bank", isActive: true, apiEndpoint: "/api/axis", encryptionKey: "axis_key" },
      { bankCode: "idfc", bankName: "IDFC Bank", isActive: true, apiEndpoint: "/api/idfc", encryptionKey: "idfc_key" },
      { bankCode: "sbi", bankName: "SBI Bank", isActive: true, apiEndpoint: "/api/sbi", encryptionKey: "sbi_key" },
    ];

    banks.forEach(bank => {
      const id = randomUUID();
      const config: BankConfiguration = { ...bank, id };
      this.bankConfigurations.set(id, config);
    });

    // Initialize sample payments
    const samplePayments = [
      {
        orderId: "INV-2024-001",
        invoiceNo: "NAMKJRBN250A001",
        lotId: "LOT-456", 
        serviceName: "Market Fee",
        serviceProvider: "Green Valley Farms",
        baseAmount: "120000.00",
        fees: "5750.00",
        totalAmount: "125750.00",
        status: "pending" as const,
        sellerName: "SAMEER HASMANDANI",
        buyerName: "Jagpreet Singh",
        transactionId: null,
        paymentMethod: null,
      },
      {
        orderId: "INV-2024-002",
        invoiceNo: "NAMKJRBN250A007",
        lotId: "LOT-789",
        serviceName: "Transaction Fee", 
        serviceProvider: "Sunrise Agriculture",
        baseAmount: "80000.00",
        fees: "5500.00",
        totalAmount: "85500.00",
        status: "success" as const,
        sellerName: "Ramesh Reddy",
        buyerName: "Buyer Individual",
        transactionId: "TXN987654321",
        paymentMethod: "AXIS Bank",
      },
      {
        orderId: "INV-2024-003",
        invoiceNo: "NAMKJRBN250A004",
        lotId: "LOT-321",
        serviceName: "Storage Fee",
        serviceProvider: "Golden Harvest Co.",
        baseAmount: "60000.00",
        fees: "5250.00",
        totalAmount: "65250.00",
        status: "pending" as const,
        sellerName: "Deep Verm",
        buyerName: "Hemanth Kumar",
        transactionId: null,
        paymentMethod: null,
      },
      {
        orderId: "INV-2024-004",
        invoiceNo: "NAMKJRBN250A003",
        lotId: "LOT-654",
        serviceName: "Processing Fee",
        serviceProvider: "Fresh Fields Ltd.",
        baseAmount: "42000.00",
        fees: "3800.00",
        totalAmount: "45800.00",
        status: "failed" as const,
        sellerName: "Randheer Singh",
        buyerName: "Hemanth Kumar", 
        transactionId: "TXN456123789",
        paymentMethod: "SBI Bank",
      },
    ];

    samplePayments.forEach(payment => {
      const id = randomUUID();
      const now = new Date();
      const paymentRecord: Payment = {
        ...payment,
        id,
        createdAt: now,
        updatedAt: now,
      };
      this.payments.set(id, paymentRecord);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id, role: insertUser.role || "buyer_individual" };
    this.users.set(id, user);
    return user;
  }

  async getPayments(filter: PaymentFilter): Promise<{ payments: Payment[], total: number }> {
    let filteredPayments = Array.from(this.payments.values());

    if (filter.status) {
      filteredPayments = filteredPayments.filter(p => p.status === filter.status);
    }

    if (filter.startDate) {
      const startDate = new Date(filter.startDate);
      filteredPayments = filteredPayments.filter(p => p.createdAt >= startDate);
    }

    if (filter.endDate) {
      const endDate = new Date(filter.endDate);
      filteredPayments = filteredPayments.filter(p => p.createdAt <= endDate);
    }

    // Sort by creation date descending
    filteredPayments.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const total = filteredPayments.length;
    const startIndex = (filter.page - 1) * filter.limit;
    const endIndex = startIndex + filter.limit;
    const paginatedPayments = filteredPayments.slice(startIndex, endIndex);

    return { payments: paginatedPayments, total };
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(payment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const now = new Date();
    const paymentRecord: Payment = {
      ...payment,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.payments.set(id, paymentRecord);
    return paymentRecord;
  }

  async updatePaymentStatus(id: string, status: string, transactionId?: string, paymentMethod?: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;

    const updatedPayment: Payment = {
      ...payment,
      status,
      transactionId: transactionId || payment.transactionId,
      paymentMethod: paymentMethod || payment.paymentMethod,
      updatedAt: new Date(),
    };

    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  async getBankConfigurations(): Promise<BankConfiguration[]> {
    return Array.from(this.bankConfigurations.values()).filter(bank => bank.isActive);
  }

  async getBankConfiguration(bankCode: string): Promise<BankConfiguration | undefined> {
    return Array.from(this.bankConfigurations.values()).find(bank => bank.bankCode === bankCode);
  }

  async createBankConfiguration(config: InsertBankConfig): Promise<BankConfiguration> {
    const id = randomUUID();
    const bankConfig: BankConfiguration = { ...config, id };
    this.bankConfigurations.set(id, bankConfig);
    return bankConfig;
  }
}

export const storage = new MemStorage();
