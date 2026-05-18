import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import toast from "react-hot-toast";
import { X, Loader2, Globe, Link2, Sparkles } from "lucide-react";

interface Props {
  collections: any[];
  tags: any[];
  onClose: () => void;
}

export default function AddBookmarkModal({ collections, tags, onClose }: Props) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [domain, setDomain] = useState("");
  const [collectionId, setCollectionId] = useState("");
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [fetching, setFetching] = useState(false);
  const [fetched, setFetched] = useState(false);
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: any) => api.bookmarks.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Bookmark saved!");
      onClose();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const fetchMetadata = async () => {
    if (!url) return;
    setFetching(true);
    try {
      const data = await api.bookmarks.preview(url);
      setTitle(data.title || "");
      setDescription(data.description || "");
      setImageUrl(data.imageUrl || "");
      setFaviconUrl(data.faviconUrl || "");
      setDomain(data.domain || "");
      setFetched(true);
    } catch {
      toast.error("Could not fetch metadata");
      try {
        const d = new URL(url).hostname.replace("www.", "");
        setDomain(d);
        setTitle(d);
      } catch {}
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      url,
      title: title || url,
      description,
      imageUrl,
      faviconUrl,
      domain,
      collectionId: collectionId ? Number(collectionId) : null,
      tagIds: selectedTags,
      notes,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <Link2 className="h-4 w-4 text-indigo-600" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">Add Bookmark</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <X className="h-5 w-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">URL</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="input-field flex-1"
                required
                autoFocus
              />
              <button
                type="button"
                onClick={fetchMetadata}
                disabled={!url || fetching}
                className="btn-secondary shrink-0"
              >
                {fetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Fetch
              </button>
            </div>
          </div>

          {fetched && imageUrl && (
            <div className="rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-50">
              <img src={imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              placeholder="Page title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="input-field resize-none"
              placeholder="Brief description..."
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
                {tags.length === 0 && <span className="text-xs text-slate-400 self-center">No tags yet</span>}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="input-field resize-none"
              placeholder="Personal notes..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isPending} className="btn-primary">
              {createMutation.isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
              ) : (
                "Save Bookmark"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
