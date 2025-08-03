import { Clock, CheckCircle, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return {
          className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-light text-orange",
          icon: Clock,
          label: "Pending"
        };
      case "success":
        return {
          className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-light text-green-success",
          icon: CheckCircle,
          label: "Success"
        };
      case "failed":
        return {
          className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-light text-error-red",
          icon: XCircle,
          label: "Failed"
        };
      default:
        return {
          className: "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600",
          icon: Clock,
          label: "Unknown"
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <span className={config.className}>
      <Icon className="w-3 h-3 mr-1" />
      {config.label}
    </span>
  );
}
