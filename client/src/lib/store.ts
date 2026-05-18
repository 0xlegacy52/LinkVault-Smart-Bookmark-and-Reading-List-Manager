import { create } from "zustand";

interface User {
  id: number;
  email: string;
  name: string;
}

interface AppState {
  user: User | null;
  token: string | null;
  viewMode: "grid" | "list";
  selectedBookmarks: number[];
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setViewMode: (mode: "grid" | "list") => void;
  toggleBookmark: (id: number) => void;
  clearSelection: () => void;
  selectAll: (ids: number[]) => void;
  logout: () => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  token: localStorage.getItem("token"),
  viewMode: (localStorage.getItem("viewMode") as "grid" | "list") || "grid",
  selectedBookmarks: [],
  setUser: (user) => set({ user }),
  setToken: (token) => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");
    set({ token });
  },
  setViewMode: (mode) => {
    localStorage.setItem("viewMode", mode);
    set({ viewMode: mode });
  },
  toggleBookmark: (id) =>
    set((s) => ({
      selectedBookmarks: s.selectedBookmarks.includes(id)
        ? s.selectedBookmarks.filter((b) => b !== id)
        : [...s.selectedBookmarks, id],
    })),
  clearSelection: () => set({ selectedBookmarks: [] }),
  selectAll: (ids) => set({ selectedBookmarks: ids }),
  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null, selectedBookmarks: [] });
  },
}));
