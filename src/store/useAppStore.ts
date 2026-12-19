import { create } from 'zustand';
import type { UserRole } from '@/types/common';

interface AuthUserSummary {
  id: string;
  name: string;
  role: UserRole;
}

interface AppState {
  user: AuthUserSummary | null;
  isMobileNavOpen: boolean;
  shortlistedIds: string[];
  compareIds: string[];
  setUser: (user: AuthUserSummary | null) => void;
  setMobileNavOpen: (open: boolean) => void;
  toggleShortlist: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  resetSession: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  isMobileNavOpen: false,
  shortlistedIds: [],
  compareIds: [],
  setUser: (user) => set({ user }),
  setMobileNavOpen: (isMobileNavOpen) => set({ isMobileNavOpen }),
  toggleShortlist: (id) =>
    set((state) => ({
      shortlistedIds: state.shortlistedIds.includes(id)
        ? state.shortlistedIds.filter((item) => item !== id)
        : [...state.shortlistedIds, id],
    })),
  toggleCompare: (id) =>
    set((state) => {
      if (state.compareIds.includes(id)) {
        return { compareIds: state.compareIds.filter((item) => item !== id) };
      }
      if (state.compareIds.length >= 3) {
        return state;
      }
      return { compareIds: [...state.compareIds, id] };
    }),
  clearCompare: () => set({ compareIds: [] }),
  resetSession: () => set({ user: null }),
}));
