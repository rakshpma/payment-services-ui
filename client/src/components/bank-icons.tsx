interface BankIconProps {
  bankCode: string;
  className?: string;
}

export function BankIcon({ bankCode, className = "w-12 h-12" }: BankIconProps) {
  const code = bankCode.toUpperCase();
  
  switch (code) {
    case 'HDFC':
      return (
        <div className={`${className} rounded-lg bg-blue-600 flex items-center justify-center`}>
          <svg viewBox="0 0 40 40" className="w-8 h-8 text-white fill-current">
            <rect x="5" y="10" width="30" height="20" rx="2" />
            <rect x="8" y="14" width="6" height="4" fill="currentColor" opacity="0.8" />
            <rect x="17" y="14" width="6" height="4" fill="currentColor" opacity="0.8" />
            <rect x="26" y="14" width="6" height="4" fill="currentColor" opacity="0.8" />
            <rect x="8" y="22" width="24" height="2" fill="currentColor" opacity="0.6" />
          </svg>
        </div>
      );
    
    case 'AXIS':
      return (
        <div className={`${className} rounded-lg bg-red-600 flex items-center justify-center`}>
          <svg viewBox="0 0 40 40" className="w-8 h-8 text-white fill-current">
            <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M12 20 L20 12 L28 20 L20 28 Z" fill="currentColor" opacity="0.8" />
            <circle cx="20" cy="20" r="4" fill="currentColor" />
          </svg>
        </div>
      );

    case 'IDFC':
      return (
        <div className={`${className} rounded-lg bg-purple-600 flex items-center justify-center`}>
          <svg viewBox="0 0 40 40" className="w-8 h-8 text-white fill-current">
            <rect x="8" y="8" width="24" height="24" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="12" y="12" width="16" height="8" rx="2" fill="currentColor" opacity="0.8" />
            <rect x="12" y="24" width="6" height="4" rx="1" fill="currentColor" opacity="0.6" />
            <rect x="22" y="24" width="6" height="4" rx="1" fill="currentColor" opacity="0.6" />
          </svg>
        </div>
      );

    case 'SBI':
      return (
        <div className={`${className} rounded-lg bg-green-600 flex items-center justify-center`}>
          <svg viewBox="0 0 40 40" className="w-8 h-8 text-white fill-current">
            <path d="M8 15 L20 8 L32 15 L32 28 L8 28 Z" fill="currentColor" opacity="0.8" />
            <rect x="12" y="18" width="3" height="8" fill="currentColor" />
            <rect x="16.5" y="18" width="3" height="8" fill="currentColor" />
            <rect x="21" y="18" width="3" height="8" fill="currentColor" />
            <rect x="25.5" y="18" width="3" height="8" fill="currentColor" />
            <rect x="10" y="28" width="20" height="3" fill="currentColor" />
          </svg>
        </div>
      );

    default:
      return (
        <div className={`${className} rounded-lg bg-gray-600 flex items-center justify-center`}>
          <span className="text-white font-bold text-xs">{code}</span>
        </div>
      );
  }
}

export function getBankName(bankCode: string): string {
  const names: Record<string, string> = {
    'hdfc': 'HDFC Bank',
    'axis': 'Axis Bank', 
    'idfc': 'IDFC First Bank',
    'sbi': 'State Bank of India'
  };
  return names[bankCode.toLowerCase()] || bankCode.toUpperCase();
}