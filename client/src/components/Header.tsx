import { useState } from "react";
import { useStore } from "../lib/store";
import { Search, Plus, LayoutGrid, List, PanelLeft, ArrowDownToLine, X } from "lucide-react";

interface HeaderProps {
  onAddBookmark: () => void;
  onImportExport: () => void;
  filters: Record<string, string>;
  setFilters: (f: Record<string, string>) => void;
  totalBookmarks: number;
  onToggleSidebar: () => void;
}

export default function Header({ onAddBookmark, onImportExport, filters, setFilters, totalBookmarks, onToggleSidebar }: HeaderProps) {
  const { viewMode, setViewMode } = useStore();
  const [searchInput, setSearchInput] = useState(filters.search || "");
  const [searchFocused, setSearchFocused] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setFilters({ ...filters, search: searchInput.trim() });
    } else {
      const { search, ...rest } = filters;
      setFilters(rest);
    }
  };

  const clearSearch = () => {
    setSearchInput("");
    const { search, ...rest } = filters;
    setFilters(rest);
  };

  return (
    <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-6 py-3 flex items-center gap-3 sticky top-0 z-10">
      <button onClick={onToggleSidebar} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all duration-200">
        <PanelLeft className="h-5 w-5" />
      </button>

      <form onSubmit={handleSearch} className={`flex-1 max-w-lg relative transition-all duration-300 ${searchFocused ? "max-w-xl" : ""}`}>
        <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors duration-200 ${searchFocused ? "text-indigo-500" : "text-slate-400"}`} />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          placeholder="Search bookmarks..."
          className="input-field pl-10 pr-10"
        />
        {searchInput && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="hidden sm:flex items-center gap-1 text-sm text-slate-400 tabular-nums px-2">
        <span className="font-medium text-slate-600">{totalBookmarks}</span>
        <span>bookmark{totalBookmarks !== 1 ? "s" : ""}</span>
      </div>

      <div className="flex items-center gap-0.5 bg-slate-100/80 rounded-xl p-1">
        <button
          onClick={() => setViewMode("grid")}
          className={`p-2 rounded-lg transition-all duration-200 ${
            viewMode === "grid"
              ? "bg-white shadow-sm text-indigo-600"
              : "text-slate-400 hover:text-slate-600"
          }`}
          title="Grid view"
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          onClick={() => setViewMode("list")}
          className={`p-2 rounded-lg transition-all duration-200 ${
            viewMode === "list"
              ? "bg-white shadow-sm text-indigo-600"
              : "text-slate-400 hover:text-slate-600"
          }`}
          title="List view"
        >
          <List className="h-4 w-4" />
        </button>
      </div>

      <button
        onClick={onImportExport}
        className="btn-ghost hidden sm:flex"
        title="Import / Export"
      >
        <ArrowDownToLine className="h-4 w-4" />
      </button>

      <button onClick={onAddBookmark} className="btn-primary">
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">Add Bookmark</span>
      </button>
    </header>
  );
}
