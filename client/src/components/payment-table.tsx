import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ChevronDown, Filter, Download, FileSpreadsheet, FileText, FileType, ArrowUpDown, CheckCircle2, ChevronLeft, ChevronsLeft, ChevronRightIcon, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import StatusBadge from "./status-badge";
import { Payment } from "@/types/payment";
import { useToast } from "@/hooks/use-toast";

interface PaymentTableProps {
  selectedPayments: string[];
  onSelectionChange: (selected: string[]) => void;
  onPayNow: (payment: Payment) => void;
  onPaySelected: () => void;
}

export default function PaymentTable({ 
  selectedPayments, 
  onSelectionChange, 
  onPayNow, 
  onPaySelected 
}: PaymentTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const { toast } = useToast();

  // Get user role from localStorage or context - default to buyer for demo
  const getUserRole = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.role || 'buyer_individual';
  };

  const userRole = getUserRole();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["/api/payments", { status: filterStatus, startDate, endDate, page: currentPage, limit: itemsPerPage }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filterStatus) params.append("status", filterStatus);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);
      params.append("page", currentPage.toString());
      params.append("limit", itemsPerPage.toString());

      const response = await fetch(`/api/payments?${params}`);
      if (!response.ok) throw new Error("Failed to fetch payments");
      return response.json();
    },
  });

  const payments: Payment[] = data?.payments || [];
  const totalPayments = data?.total || 0;
  const totalPages = Math.ceil(totalPayments / itemsPerPage);

  const toggleRowExpansion = (paymentId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(paymentId)) {
      newExpanded.delete(paymentId);
    } else {
      newExpanded.add(paymentId);
    }
    setExpandedRows(newExpanded);
  };

  // Only allow selection of non-paid orders
  const selectablePayments = payments.filter(p => p.status !== 'success');

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectionChange(selectablePayments.map(p => p.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectPayment = (paymentId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedPayments, paymentId]);
    } else {
      onSelectionChange(selectedPayments.filter(id => id !== paymentId));
    }
  };

  const handleFilter = () => {
    setCurrentPage(1);
    setTimeout(() => refetch(), 100);
  };

  const clearFilter = () => {
    setFilterStatus("");
    setStartDate("");
    setEndDate("");
    setCurrentPage(1);
    setTimeout(() => refetch(), 100);
  };

  const handleExport = async (format: string) => {
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.append("status", filterStatus);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const response = await fetch(`/api/payments/export/${format}?${params}`);
      if (!response.ok) throw new Error("Export failed");
      
      const result = await response.json();
      toast({
        title: "Export Successful",
        description: `${result.recordCount} payments exported in ${format.toUpperCase()} format`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting the data",
        variant: "destructive",
      });
    }
  };

  const isAllSelected = selectedPayments.length === selectablePayments.length && selectablePayments.length > 0;
  const isIndeterminate = selectedPayments.length > 0 && selectedPayments.length < selectablePayments.length;

  // Calculate total amount for selected payments
  const calculateTotalAmount = () => {
    return payments
      .filter(payment => selectedPayments.includes(payment.id))
      .reduce((total, payment) => total + parseFloat(payment.totalAmount), 0);
  };

  const formatCurrency = (amount: string) => {
    return `₹${parseFloat(amount).toLocaleString('en-IN')}`;
  };

  // Get column count based on role
  const getColumnCount = () => {
    return userRole === 'mandi_admin' ? 9 : 8; // Admin has both seller and buyer columns
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#16423C]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Pay for Selected and Filter/Export */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {selectedPayments.length > 0 && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  onClick={onPaySelected}
                  className="bg-[#16423C] hover:bg-[#0D2818] text-white flex items-center gap-2"
                >
                  Pay for Selected ({selectedPayments.length})
                  <span className="text-sm font-medium">
                    {formatCurrency(calculateTotalAmount().toString())}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <div>
                  <p>Cash Limit: ₹{(calculateTotalAmount() * 0.1).toLocaleString('en-IN')} (10%)</p>
                  <p>Online: ₹{(calculateTotalAmount() * 0.9).toLocaleString('en-IN')} (90%)</p>
                </div>
              </TooltipContent>
            </Tooltip>
          )}
          <span className="text-sm text-gray-600">{totalPayments} payments found</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Button */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-4">
                <h4 className="font-medium">Filter Payments</h4>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="success">Paid</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Start Date</label>
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">End Date</label>
                    <Input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleFilter} size="sm" className="flex-1">
                    Apply Filter
                  </Button>
                  <Button onClick={clearFilter} variant="outline" size="sm" className="flex-1">
                    Clear
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* Export Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleExport('excel')}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')}>
                <FileText className="mr-2 h-4 w-4" />
                CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')}>
                <FileType className="mr-2 h-4 w-4" />
                PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="w-12 p-3 text-left">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all payments"
                  className={isIndeterminate ? "data-[state=checked]:bg-[#16423C]" : ""}
                />
              </th>
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-1">
                  ORDER ID
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-1">
                  ORDER DETAILS
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SERVICE
              </th>
              
              {/* Role-based column headers */}
              {userRole === 'mandi_admin' ? (
                <>
                  <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SELLER NAME
                  </th>
                  <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    BUYER NAME
                  </th>
                </>
              ) : userRole === 'seller_individual' || userRole.startsWith('seller') ? (
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  BUYER NAME
                </th>
              ) : (
                <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SELLER NAME
                </th>
              )}
              
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center gap-1">
                  AMOUNT
                  <ArrowUpDown className="h-3 w-3" />
                </div>
              </th>
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                STATUS
              </th>
              <th className="p-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ACTION
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <React.Fragment key={payment.id}>
                <tr className="border-t hover:bg-gray-50">
                  <td className="p-3">
                    <Checkbox
                      checked={selectedPayments.includes(payment.id)}
                      onCheckedChange={(checked) => handleSelectPayment(payment.id, checked as boolean)}
                      disabled={payment.status === 'success'}
                      aria-label={`Select payment ${payment.orderId}`}
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleRowExpansion(payment.id)}
                        className="p-0 h-auto"
                      >
                        {expandedRows.has(payment.id) ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Button>
                      <span className="font-mono text-sm">{payment.orderId}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="space-y-1">
                      <div className="font-semibold text-sm">Lot: {payment.lotId}</div>
                      <div className="text-xs text-gray-600">
                        {new Date(payment.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}, {new Date(payment.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="space-y-1">
                      <div className="font-medium text-sm">{payment.serviceName}</div>
                      <div className="text-xs text-gray-600">{payment.serviceProvider}</div>
                    </div>
                  </td>
                  
                  {/* Role-based name columns */}
                  {userRole === 'mandi_admin' ? (
                    <>
                      <td className="p-3">
                        <div className="font-medium">{payment.sellerName}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium">{payment.buyerName}</div>
                      </td>
                    </>
                  ) : userRole === 'seller_individual' || userRole.startsWith('seller') ? (
                    <td className="p-3">
                      <div className="font-medium">{payment.buyerName}</div>
                    </td>
                  ) : (
                    <td className="p-3">
                      <div className="font-medium">{payment.sellerName}</div>
                    </td>
                  )}
                  
                  <td className="p-3">
                    <div className="space-y-1">
                      <div className="font-semibold">{formatCurrency(payment.totalAmount)}</div>
                      <div className="text-xs text-gray-600">
                        Base: {formatCurrency(payment.baseAmount)} + Fees
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {payment.status === 'success' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                      <StatusBadge status={payment.status} />
                    </div>
                  </td>
                  <td className="p-3">
                    {payment.status === 'pending' && (
                      <Button
                        onClick={() => onPayNow(payment)}
                        size="sm"
                        className="bg-[#16423C] hover:bg-[#0D2818] text-white"
                      >
                        Pay Now
                      </Button>
                    )}
                    {payment.status === 'failed' && (
                      <Button
                        onClick={() => onPayNow(payment)}
                        size="sm"
                        className="bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        Retry
                      </Button>
                    )}
                    {payment.status === 'success' && (
                      <div className="flex items-center gap-1 text-green-600 font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                        Paid
                      </div>
                    )}
                  </td>
                </tr>
                
                {/* Expanded Row */}
                {expandedRows.has(payment.id) && (
                  <tr className="border-t bg-gray-50">
                    <td colSpan={getColumnCount()} className="p-4">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-gray-700">Invoice Number:</span>
                          <div className="font-mono">{payment.invoiceNo}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Transaction ID:</span>
                          <div className="font-mono">{payment.transactionId || 'N/A'}</div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-700">Payment Method:</span>
                          <div>{payment.paymentMethod || 'N/A'}</div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between py-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-700">Rows per page</span>
            <Select value={itemsPerPage.toString()} onValueChange={(value) => {
              setItemsPerPage(Number(value));
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <span className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(1)}
            disabled={currentPage === 1}
            className="p-2"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="p-2"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="p-2"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentPage(totalPages)}
            disabled={currentPage === totalPages}
            className="p-2"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Show entries info */}
      <div className="text-sm text-gray-600">
        Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalPayments)} to{' '}
        {Math.min(currentPage * itemsPerPage, totalPayments)} of {totalPayments} entries
      </div>
    </div>
  );
}