import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import toast from "react-hot-toast";
import { X, Upload, Download, FileJson, FileText, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";

interface Props {
  onClose: () => void;
}

export default function ImportExportModal({ onClose }: Props) {
  const [tab, setTab] = useState<"import" | "export">("export");
  const queryClient = useQueryClient();

  const handleExportJSON = async () => {
    try {
      const data = await api.bookmarks.export();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "linkvault-bookmarks.json";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported as JSON");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleExportCSV = async () => {
    try {
      const data = await api.bookmarks.export();
      const headers = ["url", "title", "description", "domain", "readStatus", "isFavorite", "savedAt"];
      const rows = data.map((b: any) => headers.map((h) => `"${String(b[h] || "").replace(/"/g, '""')}"`).join(","));
      const csv = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "linkvault-bookmarks.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported as CSV");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        const bookmarks = Array.isArray(data) ? data : [data];
        const result = await api.bookmarks.import(bookmarks);
        queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
        toast.success(`Imported ${result.imported} bookmarks`);
        onClose();
      } catch (err: any) {
        toast.error("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  const handleImportHTML = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const html = event.target?.result as string;
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        const links = doc.querySelectorAll("a");
        const bookmarks = Array.from(links).map((a) => ({
          url: a.href,
          title: a.textContent || a.href,
        })).filter((b) => b.url.startsWith("http"));
        const result = await api.bookmarks.import(bookmarks);
        queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
        toast.success(`Imported ${result.imported} bookmarks`);
        onClose();
      } catch (err: any) {
        toast.error("Failed to parse HTML file");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">Import / Export</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-100">
          <button
            onClick={() => setTab("export")}
            className={`flex-1 py-3 text-sm font-medium text-center transition-all flex items-center justify-center gap-2 ${
              tab === "export"
                ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <ArrowDownToLine className="h-4 w-4" /> Export
          </button>
          <button
            onClick={() => setTab("import")}
            className={`flex-1 py-3 text-sm font-medium text-center transition-all flex items-center justify-center gap-2 ${
              tab === "import"
                ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <ArrowUpFromLine className="h-4 w-4" /> Import
          </button>
        </div>

        <div className="p-5 space-y-3">
          {tab === "export" ? (
            <>
              <button
                onClick={handleExportJSON}
                className="w-full flex items-center gap-4 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all group"
              >
                <div className="p-2.5 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
                  <FileJson className="h-6 w-6 text-indigo-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Export as JSON</p>
                  <p className="text-xs text-slate-500 mt-0.5">Full data with tags and collections</p>
                </div>
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center gap-4 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all group"
              >
                <div className="p-2.5 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                  <FileText className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Export as CSV</p>
                  <p className="text-xs text-slate-500 mt-0.5">Spreadsheet-compatible format</p>
                </div>
              </button>
            </>
          ) : (
            <>
              <label className="w-full flex items-center gap-4 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer group">
                <div className="p-2.5 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
                  <FileJson className="h-6 w-6 text-indigo-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Import JSON</p>
                  <p className="text-xs text-slate-500 mt-0.5">LinkVault or similar bookmark JSON</p>
                </div>
                <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
              </label>
              <label className="w-full flex items-center gap-4 p-4 border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all cursor-pointer group">
                <div className="p-2.5 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                  <Upload className="h-6 w-6 text-orange-600" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900">Import Browser Bookmarks</p>
                  <p className="text-xs text-slate-500 mt-0.5">Chrome/Firefox HTML export file</p>
                </div>
                <input type="file" accept=".html,.htm" onChange={handleImportHTML} className="hidden" />
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
