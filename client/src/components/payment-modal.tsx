import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Payment, BankConfiguration } from "@/types/payment";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { BankIcon, getBankName } from "./bank-icons";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPayments: string[];
  singlePayment?: Payment | null;
}

export default function PaymentModal({ 
  isOpen, 
  onClose, 
  selectedPayments, 
  singlePayment 
}: PaymentModalProps) {
  const [paymentMode, setPaymentMode] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: banks } = useQuery({
    queryKey: ["/api/banks"],
    enabled: isOpen,
  });

  const bankConfigurations: BankConfiguration[] = (banks as BankConfiguration[]) || [];

  const processPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/payments/process", data);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      toast({
        title: "Payment Processed",
        description: "Payment has been processed successfully",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Payment Failed",
        description: "There was an error processing the payment",
        variant: "destructive",
      });
    },
  });

  const handleProcessPayment = async () => {
    if (!paymentMode || !selectedBank) {
      toast({
        title: "Incomplete Information",
        description: "Please select both payment mode and bank",
        variant: "destructive",
      });
      return;
    }

    await processPaymentMutation.mutateAsync({
      paymentIds: selectedPayments,
      paymentMode,
      bankCode: selectedBank,
    });
  };

  // Get all payments to calculate totals for multiple selections
  const { data: paymentsData } = useQuery({
    queryKey: ["/api/payments"],
    enabled: isOpen && selectedPayments.length > 1,
  });

  const allPayments: Payment[] = (paymentsData?.payments as Payment[]) || [];

  const getTotalAmount = () => {
    if (singlePayment) {
      return parseFloat(singlePayment.totalAmount);
    }
    // For multiple payments, calculate from all payments
    return allPayments
      .filter(payment => selectedPayments.includes(payment.id))
      .reduce((total, payment) => total + parseFloat(payment.totalAmount), 0);
  };

  const totalAmount = getTotalAmount();
  const maxCashAmount = Math.min(totalAmount * 0.1, 5000);
  const onlineAmount = totalAmount - maxCashAmount;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-[hsl(0,0%,13%)]">
            Process Payment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <div>
            <h3 className="text-lg font-medium text-[hsl(0,0%,13%)] mb-3">Order Summary</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-[hsl(0,0%,40%)]">Selected Orders:</span>
                <span className="text-sm font-medium text-[hsl(0,0%,13%)]">
                  {selectedPayments.length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-[hsl(0,0%,13%)]">Total Payable Amount:</span>
                <span className="text-xl font-bold text-primary-green">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
              {selectedPayments.length > 1 && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Max Cash (10%):</span>
                      <span className="ml-2 font-medium text-gray-800">₹{maxCashAmount.toLocaleString("en-IN")}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Online Amount:</span>
                      <span className="ml-2 font-medium text-gray-800">₹{onlineAmount.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Payment Mode Selection */}
          <div>
            <h3 className="text-lg font-medium text-[hsl(0,0%,13%)] mb-3">Payment Mode</h3>
            <RadioGroup value={paymentMode} onValueChange={setPaymentMode}>
              <div className="space-y-3">
                <div className="border border-gray-200 rounded-lg p-4 hover:border-[hsl(120,100%,19%)] cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="full-online" id="full-online" />
                    <Label htmlFor="full-online" className="flex-1 cursor-pointer">
                      <div className="font-medium text-[hsl(0,0%,13%)]">Full Payment Online mode</div>
                      <div className="text-sm text-[hsl(0,0%,40%)]">Complete payment through online banking</div>
                    </Label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-[hsl(120,100%,19%)] cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="cash-online-with-fee" id="cash-online-with-fee" />
                    <Label htmlFor="cash-online-with-fee" className="flex-1 cursor-pointer">
                      <div className="font-medium text-[hsl(0,0%,13%)]">
                        10% Cash Payment and the remaining 90% Online payment with Market fee
                      </div>
                      <div className="text-sm text-[hsl(0,0%,40%)]">Max Cash limit is 5000 Rs, whichever is lower</div>
                    </Label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-[hsl(120,100%,19%)] cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="cash-online-without-fee" id="cash-online-without-fee" />
                    <Label htmlFor="cash-online-without-fee" className="flex-1 cursor-pointer">
                      <div className="font-medium text-[hsl(0,0%,13%)]">
                        10% Cash Payment and the remaining 90% Online payment without Market fee
                      </div>
                      <div className="text-sm text-[hsl(0,0%,40%)]">Other fees involved</div>
                    </Label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-[hsl(120,100%,19%)] cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="online-except-market" id="online-except-market" />
                    <Label htmlFor="online-except-market" className="flex-1 cursor-pointer">
                      <div className="font-medium text-[hsl(0,0%,13%)]">All Online payments except the Market Fee</div>
                      <div className="text-sm text-[hsl(0,0%,40%)]">Market fee is pending here</div>
                    </Label>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-[hsl(120,100%,19%)] cursor-pointer">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="cash-except-market" id="cash-except-market" />
                    <Label htmlFor="cash-except-market" className="flex-1 cursor-pointer">
                      <div className="font-medium text-[hsl(0,0%,13%)]">All Cash payments except the Market Fee</div>
                      <div className="text-sm text-[hsl(0,0%,40%)]">Market fee will be charged separately</div>
                    </Label>
                  </div>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Bank Selection */}
          <div>
            <h3 className="text-lg font-medium text-[hsl(0,0%,13%)] mb-3">Select Bank</h3>
            <div className="grid grid-cols-2 gap-4">
              {bankConfigurations.map((bank) => (
                <div
                  key={bank.id}
                  className={`border-2 rounded-lg p-4 cursor-pointer hover:shadow-md transition-all ${
                    selectedBank === bank.bankCode
                      ? "border-[hsl(120,100%,19%)] bg-[hsl(120,60%,97%)] shadow-lg"
                      : "border-gray-200"
                  }`}
                  onClick={() => setSelectedBank(bank.bankCode)}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <BankIcon bankCode={bank.bankCode} />
                    <span className="text-sm font-medium text-[hsl(0,0%,13%)]">{getBankName(bank.bankCode)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleProcessPayment}
            disabled={!paymentMode || !selectedBank || processPaymentMutation.isPending}
            className="btn-primary-green"
          >
            {processPaymentMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              "Pay Now"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
