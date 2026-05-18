import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useStore } from "../lib/store";
import toast from "react-hot-toast";
import { Archive, Trash2, Star, FolderInput, X } from "lucide-react";
import { useState } from "react";

interface Props {
  collections: any[];
  tags: any[];
}

export default function BulkActions({ collections, tags }: Props) {
  const { selectedBookmarks, clearSelection } = useStore();
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const queryClient = useQueryClient();

  const bulkMutation = useMutation({
    mutationFn: (data: any) => api.bookmarks.bulk(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      clearSelection();
    },
  });

  const handleAction = (action: string, extra?: any) => {
    bulkMutation.mutate({ ids: selectedBookmarks, action, ...extra });
    toast.success(`Action applied to ${selectedBookmarks.length} bookmarks`);
  };

  return (
    <div className="bg-indigo-50/80 backdrop-blur-sm border-b border-indigo-100 px-6 py-2.5 flex items-center gap-3">
      <span className="text-sm font-semibold text-indigo-700 tabular-nums">
        {selectedBookmarks.length} selected
      </span>
      <div className="h-4 w-px bg-indigo-200" />
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => handleAction("favorite")}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 text-slate-700 transition-all shadow-sm"
        >
          <Star className="h-3.5 w-3.5" /> Favorite
        </button>
        <button
          onClick={() => handleAction("archive")}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 text-slate-700 transition-all shadow-sm"
        >
          <Archive className="h-3.5 w-3.5" /> Archive
        </button>
        <div className="relative">
          <button
            onClick={() => setShowMoveMenu(!showMoveMenu)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-1.5 text-slate-700 transition-all shadow-sm"
          >
            <FolderInput className="h-3.5 w-3.5" /> Move
          </button>
          {showMoveMenu && (
            <div className="absolute top-full left-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 z-20 min-w-[180px]">
              <button
                onClick={() => { handleAction("move", { collectionId: null }); setShowMoveMenu(false); }}
                className="w-full px-3.5 py-2 text-xs text-left hover:bg-slate-50 text-slate-600 transition-colors"
              >
                No collection
              </button>
              {collections.map((c) => (
                <button
                  key={c.id}
                  onClick={() => { handleAction("move", { collectionId: c.id }); setShowMoveMenu(false); }}
                  className="w-full px-3.5 py-2 text-xs text-left hover:bg-slate-50 flex items-center gap-2.5 text-slate-700 transition-colors"
                >
                  <div className="h-3 w-3 rounded-md ring-1 ring-black/5" style={{ backgroundColor: c.color }} />
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={() => { if (confirm("Delete selected bookmarks?")) handleAction("delete"); }}
          className="px-3 py-1.5 text-xs font-medium bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
      <button onClick={clearSelection} className="ml-auto p-1.5 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-100 rounded-lg transition-all">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
