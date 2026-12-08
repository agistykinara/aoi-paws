import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

interface EligibilityTagProps {
  eligibility: 'Layak' | 'Kurang Layak' | null;
}

export const EligibilityTag: React.FC<EligibilityTagProps> = ({ eligibility }) => {
  if (eligibility === 'Layak') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#D8EBD9] text-[#234E28] text-xs font-semibold whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Layak</span>
      </span>
    );
  }

  if (eligibility === 'Kurang Layak') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8D8B8] text-[#7A3E1D] text-xs font-semibold whitespace-nowrap shrink-0">
        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Kurang Layak</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4EEF1] text-[#6F6369] text-xs font-medium whitespace-nowrap shrink-0">
      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Belum Dinilai</span>
    </span>
  );
};
