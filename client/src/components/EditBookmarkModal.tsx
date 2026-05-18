import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import toast from "react-hot-toast";
import { X, ExternalLink, Edit2, Loader2 } from "lucide-react";

interface Props {
  bookmark: any;
  collections: any[];
  tags: any[];
  onClose: () => void;
}

export default function EditBookmarkModal({ bookmark, collections, tags, onClose }: Props) {
  const [title, setTitle] = useState(bookmark.title || "");
  const [description, setDescription] = useState(bookmark.description || "");
  const [imageUrl, setImageUrl] = useState(bookmark.imageUrl || "");
  const [collectionId, setCollectionId] = useState(bookmark.collectionId?.toString() || "");
  const [selectedTags, setSelectedTags] = useState<number[]>(bookmark.tags?.map((t: any) => t.tag.id) || []);
  const [notes, setNotes] = useState(bookmark.notes || "");
  const [readStatus, setReadStatus] = useState(bookmark.readStatus);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.bookmarks.update(bookmark.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark updated");
      onClose();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      title,
      description,
      imageUrl,
      collectionId: collectionId ? Number(collectionId) : null,
      tagIds: selectedTags,
      notes,
      readStatus,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <Edit2 className="h-4 w-4 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Edit Bookmark</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-2 rounded-xl transition-colors truncate"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{bookmark.url}</span>
          </a>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="input-field resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="input-field"
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Collection</label>
              <select
                value={collectionId}
                onChange={(e) => setCollectionId(e.target.value)}
                className="input-field"
              >
                <option value="">None</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
              <select
                value={readStatus}
                onChange={(e) => setReadStatus(e.target.value)}
                className="input-field"
              >
                <option value="UNREAD">Unread</option>
                <option value="READING">Reading</option>
                <option value="READ">Read</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Tags</label>
            <div className="flex flex-wrap gap-1.5 p-2.5 border border-slate-200 rounded-xl min-h-[42px] bg-slate-50/80">
              {tags.map((tag: any) => {
                const isActive = selectedTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() =>
                      setSelectedTags(
                        isActive
                          ? selectedTags.filter((id) => id !== tag.id)
                          : [...selectedTags, tag.id]
                      )
                    }
                    className={`tag-pill transition-all duration-200 ${isActive ? "shadow-sm" : "opacity-60 hover:opacity-100"}`}
                    style={{
                      backgroundColor: isActive ? tag.color : tag.color + "15",
                      color: isActive ? "white" : tag.color,
                    }}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="input-field resize-none"
              placeholder="Personal notes..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={updateMutation.isPending} className="btn-primary">
              {updateMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
