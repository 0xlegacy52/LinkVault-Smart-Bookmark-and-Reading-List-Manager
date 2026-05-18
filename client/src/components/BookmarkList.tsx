import { Star, ExternalLink, Edit2, Trash2, BookOpen, CheckCircle, Circle } from "lucide-react";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/utils";

interface BookmarkListProps {
  bookmarks: any[];
  onEdit: (b: any) => void;
  onDelete: (id: number) => void;
  onToggleFavorite: (id: number, current: boolean) => void;
  onStatusChange: (id: number, status: string) => void;
}

const statusConfig: Record<string, { icon: any; label: string; color: string; bg: string }> = {
  UNREAD: { icon: Circle, label: "Unread", color: "text-slate-400", bg: "bg-slate-50" },
  READING: { icon: BookOpen, label: "Reading", color: "text-amber-600", bg: "bg-amber-50" },
  READ: { icon: CheckCircle, label: "Read", color: "text-emerald-600", bg: "bg-emerald-50" },
};

const nextStatus: Record<string, string> = { UNREAD: "READING", READING: "READ", READ: "UNREAD" };

export default function BookmarkList({ bookmarks, onEdit, onDelete, onToggleFavorite, onStatusChange }: BookmarkListProps) {
  const { selectedBookmarks, toggleBookmark } = useStore();

  return (
    <div className="space-y-2">
      {bookmarks.map((b) => {
        const isSelected = selectedBookmarks.includes(b.id);
        const status = statusConfig[b.readStatus] || statusConfig.UNREAD;
        const StatusIcon = status.icon;
        return (
          <div
            key={b.id}
            className={`card p-4 group flex items-center gap-4 ${
              isSelected ? "ring-2 ring-indigo-500 border-indigo-300" : ""
            }`}
          >
            <button
              onClick={() => toggleBookmark(b.id)}
              className={`h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                isSelected
                  ? "bg-indigo-600 border-indigo-600 shadow-sm shadow-indigo-600/25"
                  : "border-slate-300 hover:border-indigo-400"
              }`}
            >
              {isSelected && <CheckCircle className="h-3.5 w-3.5 text-white" />}
            </button>

            <div className="h-10 w-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden">
              {b.faviconUrl ? (
                <img src={b.faviconUrl} alt="" className="h-5 w-5" />
              ) : (
                <span className="text-sm font-bold text-slate-300">{b.domain?.[0]?.toUpperCase()}</span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h3 className="font-semibold text-sm text-slate-900 truncate">{b.title}</h3>
                <span className="text-xs text-slate-400 shrink-0 hidden lg:inline">{b.domain}</span>
              </div>
              {b.description && <p className="text-xs text-slate-500 truncate leading-relaxed">{b.description}</p>}
              {b.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {b.tags.slice(0, 4).map((bt: any) => (
                    <span
                      key={bt.tag.id}
                      className="tag-pill text-[11px]"
                      style={{ backgroundColor: bt.tag.color + "15", color: bt.tag.color }}
                    >
                      {bt.tag.name}
                    </span>
                  ))}
                  {b.tags.length > 4 && (
                    <span className="tag-pill text-[11px] bg-slate-100 text-slate-500">+{b.tags.length - 4}</span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => onStatusChange(b.id, nextStatus[b.readStatus])}
                className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-colors ${status.color} ${status.bg} hover:opacity-80`}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{status.label}</span>
              </button>

              <button
                onClick={() => onToggleFavorite(b.id, b.isFavorite)}
                className={`p-1.5 rounded-lg transition-all duration-200 ${
                  b.isFavorite
                    ? "text-amber-500 bg-amber-50"
                    : "text-slate-300 hover:text-amber-500 hover:bg-amber-50"
                }`}
              >
                <Star className="h-4 w-4" fill={b.isFavorite ? "currentColor" : "none"} />
              </button>

              <span className="text-xs text-slate-400 hidden xl:inline tabular-nums">{formatDate(b.savedAt)}</span>

              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200">
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-all">
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button onClick={() => onEdit(b)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-all">
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => onDelete(b.id)} className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
