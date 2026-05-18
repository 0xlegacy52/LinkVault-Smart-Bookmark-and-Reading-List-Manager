import { Star, ExternalLink, Edit2, Trash2, BookOpen, CheckCircle, Circle, MoreHorizontal } from "lucide-react";
import { useStore } from "../lib/store";
import { formatDate } from "../lib/utils";

interface BookmarkGridProps {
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

export default function BookmarkGrid({ bookmarks, onEdit, onDelete, onToggleFavorite, onStatusChange }: BookmarkGridProps) {
  const { selectedBookmarks, toggleBookmark } = useStore();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {bookmarks.map((b) => {
        const isSelected = selectedBookmarks.includes(b.id);
        const status = statusConfig[b.readStatus] || statusConfig.UNREAD;
        const StatusIcon = status.icon;
        return (
          <div
            key={b.id}
            className={`card overflow-hidden group ${
              isSelected ? "ring-2 ring-indigo-500 border-indigo-300" : ""
            }`}
          >
            <div
              className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-50 cursor-pointer overflow-hidden"
              onClick={() => toggleBookmark(b.id)}
            >
              {b.imageUrl ? (
                <img
                  src={b.imageUrl}
                  alt=""
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                  {b.faviconUrl ? (
                    <img src={b.faviconUrl} alt="" className="h-14 w-14 opacity-20" />
                  ) : (
                    <div className="h-14 w-14 rounded-2xl bg-slate-200/50 flex items-center justify-center">
                      <span className="text-2xl font-bold text-slate-300">{b.domain?.[0]?.toUpperCase()}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="absolute top-2.5 right-2.5 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleFavorite(b.id, b.isFavorite); }}
                  className={`p-2 rounded-xl bg-white/90 backdrop-blur-sm shadow-lg transition-all duration-200 hover:scale-110 ${
                    b.isFavorite ? "text-amber-500" : "text-slate-400 hover:text-amber-500"
                  }`}
                >
                  <Star className="h-3.5 w-3.5" fill={b.isFavorite ? "currentColor" : "none"} />
                </button>
              </div>

              {isSelected && (
                <div className="absolute top-2.5 left-2.5">
                  <div className="h-6 w-6 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg">
                    <CheckCircle className="h-4 w-4 text-white" />
                  </div>
                </div>
              )}

              {b.isFavorite && !isSelected && (
                <div className="absolute top-2.5 left-2.5">
                  <Star className="h-4 w-4 text-amber-500 drop-shadow-sm" fill="currentColor" />
                </div>
              )}
            </div>

            <div className="p-4">
              <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 leading-snug mb-1.5">{b.title}</h3>
              {b.description && (
                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">{b.description}</p>
              )}

              <div className="flex items-center gap-2 mb-3">
                {b.faviconUrl && <img src={b.faviconUrl} alt="" className="h-4 w-4 rounded" />}
                <span className="text-xs text-slate-400 truncate">{b.domain}</span>
                <span className="text-xs text-slate-300 ml-auto">{formatDate(b.savedAt)}</span>
              </div>

              {b.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {b.tags.slice(0, 3).map((bt: any) => (
                    <span
                      key={bt.tag.id}
                      className="tag-pill"
                      style={{ backgroundColor: bt.tag.color + "15", color: bt.tag.color }}
                    >
                      {bt.tag.name}
                    </span>
                  ))}
                  {b.tags.length > 3 && (
                    <span className="tag-pill bg-slate-100 text-slate-500">+{b.tags.length - 3}</span>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  onClick={() => onStatusChange(b.id, nextStatus[b.readStatus])}
                  className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-colors ${status.color} ${status.bg} hover:opacity-80`}
                >
                  <StatusIcon className="h-3.5 w-3.5" />
                  {status.label}
                </button>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-all"
                    title="Open link"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button onClick={() => onEdit(b)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-all" title="Edit">
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button onClick={() => onDelete(b.id)} className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all" title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
