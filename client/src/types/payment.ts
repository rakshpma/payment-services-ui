export interface Payment {
  id: string;
  orderId: string;
  invoiceNo: string;
  lotId: string;
  serviceName: string;
  serviceProvider: string;
  baseAmount: string;
  fees: string;
  totalAmount: string;
  status: "pending" | "success" | "failed";
  sellerName: string;
  buyerName: string;
  transactionId?: string | null;
  paymentMethod?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankConfiguration {
  id: string;
  bankCode: string;
  bankName: string;
  isActive: boolean;
  apiEndpoint?: string | null;
  encryptionKey?: string | null;
}

export interface PaymentProcessRequest {
  paymentIds: string[];
  paymentMode: "full-online" | "cash-online-with-fee" | "cash-online-without-fee" | "online-except-market" | "cash-except-market";
  bankCode: string;
}
