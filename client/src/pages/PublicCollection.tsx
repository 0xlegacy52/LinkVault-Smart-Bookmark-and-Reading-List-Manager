import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Link2, ExternalLink, Share2, Globe } from "lucide-react";
import { formatDate } from "../lib/utils";

export default function PublicCollection({ token }: { token: string }) {
  const { data: collection, isLoading, error } = useQuery({
    queryKey: ["public-collection", token],
    queryFn: () => api.collections.public(token),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading collection...</p>
        </div>
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="p-4 bg-slate-100 rounded-2xl inline-block mb-4">
            <Globe className="h-8 w-8 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Collection Not Found</h1>
          <p className="text-slate-500">This collection doesn't exist or isn't public.</p>
        </div>
      </div>
    );
  }

  const shareUrl = window.location.href;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <div className="p-1.5 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl">
              <Link2 className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-medium text-slate-700">LinkVault</span>
            <span className="text-slate-300 mx-1">/</span>
            <span>Shared by {collection.user.name}</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">{collection.name}</h1>
          {collection.description && (
            <p className="text-slate-600 text-lg mb-5 leading-relaxed">{collection.description}</p>
          )}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-slate-500 font-medium tabular-nums">
              {collection.bookmarks.length} bookmark{collection.bookmarks.length !== 1 ? "s" : ""}
            </span>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(collection.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs"
              >
                Twitter
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs"
              >
                Facebook
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {collection.bookmarks.map((b: any) => (
            <a
              key={b.id}
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card overflow-hidden group"
            >
              <div className="h-36 bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
                {b.imageUrl ? (
                  <img
                    src={b.imageUrl}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {b.faviconUrl ? (
                      <img src={b.faviconUrl} alt="" className="h-12 w-12 opacity-20" />
                    ) : (
                      <div className="h-12 w-12 rounded-2xl bg-slate-200/50 flex items-center justify-center">
                        <span className="text-xl font-bold text-slate-300">{b.domain?.[0]?.toUpperCase()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 mb-1.5 group-hover:text-indigo-600 transition-colors leading-snug">
                  {b.title}
                </h3>
                {b.description && (
                  <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed">{b.description}</p>
                )}
                <div className="flex items-center gap-2">
                  {b.faviconUrl && <img src={b.faviconUrl} alt="" className="h-4 w-4 rounded" />}
                  <span className="text-xs text-slate-400">{b.domain}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-300 ml-auto opacity-0 group-hover:opacity-100 transition-all duration-200" />
                </div>
                {b.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {b.tags.map((bt: any) => (
                      <span
                        key={bt.tag.id}
                        className="tag-pill"
                        style={{ backgroundColor: bt.tag.color + "15", color: bt.tag.color }}
                      >
                        {bt.tag.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </a>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200/60 py-6 text-center">
        <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
          <Link2 className="h-4 w-4" />
          <span>Powered by LinkVault</span>
        </div>
      </footer>
    </div>
  );
}
