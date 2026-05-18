import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";
import {
  Link2, BookOpen, Star, Clock, Archive, Tag,
  ChevronDown, ChevronRight, Plus, X, Trash2, Check,
  Globe, LogOut, Inbox, PanelLeftClose
} from "lucide-react";

interface SidebarProps {
  collections: any[];
  tags: any[];
  filters: Record<string, string>;
  setFilters: (f: Record<string, string>) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collections, tags, filters, setFilters, isOpen, onToggle }: SidebarProps) {
  const { user, logout } = useAuth();
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState("#6366f1");
  const [collectionsOpen, setCollectionsOpen] = useState(true);
  const [tagsOpen, setTagsOpen] = useState(true);
  const queryClient = useQueryClient();

  const createCollection = useMutation({
    mutationFn: (data: any) => api.collections.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      setShowNewCollection(false);
      setNewName("");
      toast.success("Collection created");
    },
  });

  const deleteCollection = useMutation({
    mutationFn: (id: number) => api.collections.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Collection deleted");
    },
  });

  const togglePublic = useMutation({
    mutationFn: ({ id, isPublic }: { id: number; isPublic: boolean }) =>
      api.collections.update(id, { isPublic }),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      if (data.isPublic && data.shareToken) {
        const shareUrl = `${window.location.origin}/shared/${data.shareToken}`;
        navigator.clipboard.writeText(shareUrl).then(() => {
          toast.success("Share link copied to clipboard!");
        }).catch(() => {
          toast.success("Collection is now public");
        });
      } else {
        toast.success("Collection is now private");
      }
    },
  });

  const createTag = useMutation({
    mutationFn: (data: any) => api.tags.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      setShowNewTag(false);
      setNewName("");
      toast.success("Tag created");
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteTag = useMutation({
    mutationFn: (id: number) => api.tags.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tags"] });
      queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
      toast.success("Tag deleted");
    },
  });

  if (!isOpen) return null;

  const smartFilters = [
    { label: "All Bookmarks", icon: Inbox, filter: {} },
    { label: "Unread", icon: BookOpen, filter: { status: "UNREAD" } },
    { label: "Favorites", icon: Star, filter: { isFavorite: "true" } },
    { label: "Recent", icon: Clock, filter: { recent: "true" } },
    { label: "Archived", icon: Archive, filter: { isArchived: "true" } },
  ];

  const activeFilter = JSON.stringify(filters);

  const initials = user?.name
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <aside className="w-72 bg-white/95 backdrop-blur-sm border-r border-slate-200/60 flex flex-col h-screen sticky top-0 shrink-0">
      <div className="px-5 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl shadow-sm shadow-indigo-600/25">
            <Link2 className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-slate-900">LinkVault</span>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all duration-200"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {smartFilters.map((item) => {
          const isActive = activeFilter === JSON.stringify(item.filter);
          return (
            <button
              key={item.label}
              onClick={() => setFilters(item.filter)}
              className={`sidebar-item ${isActive ? "sidebar-item-active" : "sidebar-item-inactive"}`}
            >
              <item.icon className={`h-4 w-4 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
              <span className="flex-1 text-left">{item.label}</span>
            </button>
          );
        })}

        <div className="pt-6">
          <button
            onClick={() => setCollectionsOpen(!collectionsOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
          >
            Collections
            {collectionsOpen
              ? <ChevronDown className="h-3.5 w-3.5" />
              : <ChevronRight className="h-3.5 w-3.5" />
            }
          </button>
          {collectionsOpen && (
            <div className="space-y-0.5 mt-1">
              {collections.filter(c => !c.parentId).map((col) => (
                <div key={col.id} className="group">
                  <button
                    onClick={() => setFilters({ collectionId: String(col.id) })}
                    className={`sidebar-item ${
                      filters.collectionId === String(col.id) ? "sidebar-item-active" : "sidebar-item-inactive"
                    }`}
                  >
                    <div
                      className="h-3 w-3 rounded-md shrink-0 ring-1 ring-black/5"
                      style={{ backgroundColor: col.color }}
                    />
                    <span className="truncate flex-1 text-left">{col.name}</span>
                    <span className="text-xs text-slate-400 tabular-nums">{col._count?.bookmarks || 0}</span>
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); togglePublic.mutate({ id: col.id, isPublic: !col.isPublic }); }}
                        className={`p-0.5 rounded transition-colors ${col.isPublic ? "text-emerald-500" : "text-slate-400 hover:text-emerald-500"}`}
                        title={col.isPublic ? "Make private" : "Share publicly"}
                      >
                        <Globe className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteCollection.mutate(col.id); }}
                        className="p-0.5 rounded text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </button>
                  {col.children?.map((child: any) => (
                    <button
                      key={child.id}
                      onClick={() => setFilters({ collectionId: String(child.id) })}
                      className={`sidebar-item pl-9 ${
                        filters.collectionId === String(child.id) ? "sidebar-item-active" : "sidebar-item-inactive"
                      }`}
                    >
                      <div
                        className="h-2.5 w-2.5 rounded shrink-0 ring-1 ring-black/5"
                        style={{ backgroundColor: child.color }}
                      />
                      <span className="truncate flex-1 text-left">{child.name}</span>
                    </button>
                  ))}
                </div>
              ))}
              {showNewCollection ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); if (newName.trim()) createCollection.mutate({ name: newName, color: newColor }); }}
                  className="flex items-center gap-2 px-3 py-1.5"
                >
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="h-6 w-6 rounded-md cursor-pointer border-0 p-0"
                  />
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Collection name..."
                    className="flex-1 text-sm px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                    autoFocus
                  />
                  <button type="submit" className="p-1 text-indigo-600 hover:text-indigo-700 transition-colors"><Check className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { setShowNewCollection(false); setNewName(""); }} className="p-1 text-slate-400 hover:text-slate-600 transition-colors"><X className="h-4 w-4" /></button>
                </form>
              ) : (
                <button
                  onClick={() => setShowNewCollection(true)}
                  className="sidebar-item sidebar-item-inactive text-slate-400 hover:text-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New collection</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            onClick={() => setTagsOpen(!tagsOpen)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
          >
            Tags
            {tagsOpen
              ? <ChevronDown className="h-3.5 w-3.5" />
              : <ChevronRight className="h-3.5 w-3.5" />
            }
          </button>
          {tagsOpen && (
            <div className="space-y-0.5 mt-1">
              {tags.map((tag: any) => (
                <div key={tag.id} className="group">
                  <button
                    onClick={() => setFilters({ tagId: String(tag.id) })}
                    className={`sidebar-item ${
                      filters.tagId === String(tag.id) ? "sidebar-item-active" : "sidebar-item-inactive"
                    }`}
                  >
                    <div
                      className="h-2.5 w-2.5 rounded-full shrink-0 ring-2 ring-offset-1"
                      style={{ backgroundColor: tag.color, borderColor: tag.color + "40" }}
                    />
                    <span className="truncate flex-1 text-left">{tag.name}</span>
                    <span className="text-xs text-slate-400 tabular-nums">{tag._count?.bookmarks || 0}</span>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteTag.mutate(tag.id); }}
                      className="p-0.5 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </button>
                </div>
              ))}
              {showNewTag ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); if (newName.trim()) createTag.mutate({ name: newName, color: newColor }); }}
                  className="flex items-center gap-2 px-3 py-1.5"
                >
                  <input
                    type="color"
                    value={newColor}
                    onChange={(e) => setNewColor(e.target.value)}
                    className="h-6 w-6 rounded-md cursor-pointer border-0 p-0"
                  />
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Tag name..."
                    className="flex-1 text-sm px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
                    autoFocus
                  />
                  <button type="submit" className="p-1 text-indigo-600 hover:text-indigo-700 transition-colors"><Check className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { setShowNewTag(false); setNewName(""); }} className="p-1 text-slate-400 hover:text-slate-600 transition-colors"><X className="h-4 w-4" /></button>
                </form>
              ) : (
                <button
                  onClick={() => setShowNewTag(true)}
                  className="sidebar-item sidebar-item-inactive text-slate-400 hover:text-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New tag</span>
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-xs font-semibold shrink-0 shadow-sm">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={logout} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
