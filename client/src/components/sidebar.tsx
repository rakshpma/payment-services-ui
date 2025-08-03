import { Leaf, CreditCard } from "lucide-react";

export default function Sidebar() {
  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-[hsl(120,100%,19%)] rounded-lg flex items-center justify-center">
            <Leaf className="text-white text-sm w-4 h-4" />
          </div>
          <div>
            <div className="font-semibold text-[hsl(0,0%,13%)] text-sm">eNAM 2.0</div>
            <div className="text-xs text-[hsl(0,0%,40%)]">Payment Module</div>
          </div>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="mt-6">
        <div className="px-4">
          <div className="sidebar-item active flex items-center px-4 py-3 rounded-lg cursor-pointer">
            <CreditCard className="text-sm mr-3 w-4 h-4" />
            <span className="text-sm font-medium">Payments</span>
          </div>
        </div>
      </nav>
    </div>
  );
}
