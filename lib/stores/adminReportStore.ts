import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReportedStitch } from '@/lib/types/admin';

interface AdminReportState {
  activeReport: ReportedStitch | null;
  setActiveReport: (report: ReportedStitch) => void;
  clearActiveReport: () => void;
}

export const useAdminReportStore = create<AdminReportState>()(
  persist(
    (set) => ({
      activeReport: null,
      setActiveReport: (report) => set({ activeReport: report }),
      clearActiveReport: () => set({ activeReport: null }),
    }),
    {
      name: 'admin-report-store',
    },
  ),
);
