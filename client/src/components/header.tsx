import { RefreshCw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[hsl(0,0%,13%)]">Payment Dashboard</h1>
          <p className="text-sm text-[hsl(0,0%,40%)] mt-1">Manage your payments and transactions</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Role Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-[hsl(0,0%,40%)]">Role:</span>
            <Select defaultValue="buyer">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="buyer">Buyer Individual</SelectItem>
                <SelectItem value="seller">Seller Individual</SelectItem>
                <SelectItem value="admin">Mandi Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Refresh Button */}
          <Button className="btn-primary-green">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>
    </header>
  );
}
