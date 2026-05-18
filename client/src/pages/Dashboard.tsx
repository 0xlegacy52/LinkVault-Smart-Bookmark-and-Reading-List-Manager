import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useStore } from "../lib/store";
import { useAuth } from "../hooks/useAuth";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import BookmarkGrid from "../components/BookmarkGrid";
import BookmarkList from "../components/BookmarkList";
import AddBookmarkModal from "../components/AddBookmarkModal";
import EditBookmarkModal from "../components/EditBookmarkModal";
import BulkActions from "../components/BulkActions";
import ImportExportModal from "../components/ImportExportModal";
import toast from "react-hot-toast";
import { Plus, Bookmark, Sparkles } from "lucide-react";

export default function Dashboard() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<any>(null);
  const [showImportExport, setShowImportExport] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const { viewMode, selectedBookmarks, clearSelection } = useStore();
  const queryClient = useQueryClient();

  const { data: bookmarkData, isLoading } = useQuery({
    queryKey: ["bookmarks", filters],
    queryFn: () => api.bookmarks.list(filters),
  });

  const { data: collections = [] } = useQuery({
    queryKey: ["collections"],
    queryFn: api.collections.list,
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["tags"],
    queryFn: api.tags.list,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.bookmarks.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark deleted");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => api.bookmarks.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });

  const bookmarks = bookmarkData?.bookmarks || [];

  const handleKeyPress = useCallback(
    (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        setShowAddModal(true);
      }
      if (e.key === "f" || e.key === "F") {
        if (selectedBookmarks.length === 1) {
          e.preventDefault();
          const bm = bookmarks.find((b: any) => b.id === selectedBookmarks[0]);
          if (bm) updateMutation.mutate({ id: bm.id, data: { isFavorite: !bm.isFavorite } });
        }
      }
      if (e.key === "r" || e.key === "R") {
        if (selectedBookmarks.length === 1) {
          e.preventDefault();
          const bm = bookmarks.find((b: any) => b.id === selectedBookmarks[0]);
          if (bm) {
            const next: Record<string, string> = { UNREAD: "READING", READING: "READ", READ: "UNREAD" };
            updateMutation.mutate({ id: bm.id, data: { readStatus: next[bm.readStatus] || "UNREAD" } });
          }
        }
      }
    },
    [selectedBookmarks, bookmarks, updateMutation]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar
        collections={collections}
        tags={tags}
        filters={filters}
        setFilters={(f) => { setFilters(f); clearSelection(); }}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onAddBookmark={() => setShowAddModal(true)}
          onImportExport={() => setShowImportExport(true)}
          filters={filters}
          setFilters={setFilters}
          totalBookmarks={bookmarkData?.total || 0}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />
        {selectedBookmarks.length > 0 && (
          <BulkActions collections={collections} tags={tags} />
        )}
        <main className="flex-1 p-6 overflow-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="flex flex-col items-center gap-3">
                <div className="h-10 w-10 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                <p className="text-sm text-slate-400">Loading bookmarks...</p>
              </div>
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center">
              <div className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl mb-6">
                <Bookmark className="h-12 w-12 text-indigo-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">No bookmarks yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
                Save your first bookmark to get started. Paste any URL and we'll fetch the title, description, and preview image automatically.
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary"
              >
                <Plus className="h-4 w-4" />
                Add Your First Bookmark
              </button>
              <div className="mt-8 flex items-center gap-2 text-xs text-slate-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Press <kbd className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-500 font-mono text-[10px]">S</kbd> to quickly add a bookmark</span>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <BookmarkGrid
              bookmarks={bookmarks}
              onEdit={setEditingBookmark}
              onDelete={(id) => deleteMutation.mutate(id)}
              onToggleFavorite={(id, isFavorite) => updateMutation.mutate({ id, data: { isFavorite: !isFavorite } })}
              onStatusChange={(id, readStatus) => updateMutation.mutate({ id, data: { readStatus } })}
            />
          ) : (
            <BookmarkList
              bookmarks={bookmarks}
              onEdit={setEditingBookmark}
              onDelete={(id) => deleteMutation.mutate(id)}
              onToggleFavorite={(id, isFavorite) => updateMutation.mutate({ id, data: { isFavorite: !isFavorite } })}
              onStatusChange={(id, readStatus) => updateMutation.mutate({ id, data: { readStatus } })}
            />
          )}
          {bookmarkData && bookmarkData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              {Array.from({ length: bookmarkData.totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setFilters({ ...filters, page: String(i + 1) })}
                  className={`h-9 min-w-[36px] px-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    Number(filters.page || 1) === i + 1
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/25"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </main>
      </div>

      {showAddModal && (
        <AddBookmarkModal
          collections={collections}
          tags={tags}
          onClose={() => setShowAddModal(false)}
        />
      )}
      {editingBookmark && (
        <EditBookmarkModal
          bookmark={editingBookmark}
          collections={collections}
          tags={tags}
          onClose={() => setEditingBookmark(null)}
        />
      )}
      {showImportExport && (
        <ImportExportModal onClose={() => setShowImportExport(false)} />
      )}
    </div>
  );
}
