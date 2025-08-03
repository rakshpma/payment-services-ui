import { useState } from "react";
import Sidebar from "./sidebar";
import Header from "./header";
import PaymentTable from "./payment-table";
import PaymentModal from "./payment-modal";
import { Payment } from "@/types/payment";

export default function PaymentDashboard() {
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentForModal, setSelectedPaymentForModal] = useState<Payment | null>(null);

  const handlePayNow = (payment: Payment) => {
    setSelectedPaymentForModal(payment);
    setSelectedPayments([payment.id]);
    setIsPaymentModalOpen(true);
  };

  const handlePaySelected = () => {
    if (selectedPayments.length > 0) {
      setSelectedPaymentForModal(null);
      setIsPaymentModalOpen(true);
    }
  };

  const handleCloseModal = () => {
    setIsPaymentModalOpen(false);
    setSelectedPaymentForModal(null);
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <PaymentTable
            selectedPayments={selectedPayments}
            onSelectionChange={setSelectedPayments}
            onPayNow={handlePayNow}
            onPaySelected={handlePaySelected}
          />
        </main>
      </div>
      
      {isPaymentModalOpen && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={handleCloseModal}
          selectedPayments={selectedPayments}
          singlePayment={selectedPaymentForModal}
        />
      )}
    </div>
  );
}
