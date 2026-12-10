import React, { useState } from "react";
import { Check, Copy, Download, FileCode2, FolderTree } from "lucide-react";
import { PYTHON_PROJECT_FILES } from "../game/pythonFiles";
import { createZipBlob } from "../game/zipExport";

export const PythonSourceExplorer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState(PYTHON_PROJECT_FILES[0].filename);
  const [copied, setCopied] = useState(false);

  const currentModule =
    PYTHON_PROJECT_FILES.find((f) => f.filename === selectedFile) ?? PYTHON_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentModule.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadZip = () => {
    const blob = createZipBlob(
      PYTHON_PROJECT_FILES.map((f) => ({
        path: f.zipPath,
        content: f.content,
      }))
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eldoria-pygame-rpg.zip";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Folder Structure & Quick Run */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-[#131D2B] border border-white/10 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold mb-3">
              <FolderTree className="w-4 h-4" />
              <span>Project Folder Structure</span>
            </div>
            <pre className="font-mono-num text-xs leading-6 text-slate-200 bg-[#0B111A] border border-white/5 rounded-lg p-4 overflow-x-auto">
{`pygame_rpg/
├── main.py           # Loop, HUD, WAV synth
├── player.py         # WASD, sprites, XP
├── enemy.py          # Chase AI, boss, drops
├── npc.py            # Dialogue & shopkeeper
├── inventory.py      # Items, gear, gold
├── quest.py          # Objectives & rewards
├── map.py            # 3 tile maps & portals
├── save_system.py    # JSON save/load
├── requirements.txt  # pygame>=2.5.0
└── README.md         # Setup instructions`}
            </pre>
          </div>
          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <code className="font-mono-num text-xs text-emerald-300 bg-[#0B111A] px-3 py-1.5 rounded-md border border-white/5">
              pip install -r requirements.txt && python main.py
            </code>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Download ZIP
            </button>
          </div>
        </div>

        {/* Module Summary Cards */}
        <div className="lg:col-span-7 bg-[#131D2B] border border-white/10 rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-slate-100 mb-1">
            8 Modular Python Files
          </h2>
          <p className="text-sm text-slate-400 mb-4">
            Every system is cleanly decoupled and generates pixel sprites and WAV audio procedurally on startup so the project runs with zero missing asset files.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PYTHON_PROJECT_FILES.slice(0, 8).map((mod) => {
              const active = mod.filename === selectedFile;
              return (
                <button
                  key={mod.filename}
                  type="button"
                  onClick={() => setSelectedFile(mod.filename)}
                  className={`text-left p-3.5 rounded-lg border transition-colors ${
                    active
                      ? "bg-[#1A2738] border-amber-500/60"
                      : "bg-[#0E1621] border-white/5 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono-num text-xs font-semibold text-amber-300">
                      {mod.filename}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500">
                      {mod.content.split("\n").length} lines
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {mod.role}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Code Viewer */}
      <div className="bg-[#131D2B] border border-white/10 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#0E1621] border-b border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <FileCode2 className="w-4 h-4 text-amber-400 shrink-0" />
            {PYTHON_PROJECT_FILES.map((file) => (
              <button
                key={file.filename}
                type="button"
                onClick={() => setSelectedFile(file.filename)}
                className={`px-3 py-1.5 rounded-md font-mono-num text-xs transition-colors whitespace-nowrap shrink-0 ${
                  selectedFile === file.filename
                    ? "bg-amber-500 text-slate-950 font-semibold"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {file.filename}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium border border-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy File
              </>
            )}
          </button>
        </div>

        <div className="px-5 py-3 bg-[#101824] border-b border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <span>{currentModule.role}</span>
          <span className="text-slate-400">
            {currentModule.highlights.join(" · ")}
          </span>
        </div>

        <pre className="p-5 overflow-x-auto font-mono-num text-xs leading-6 text-slate-200 max-h-[620px] bg-[#0B111A]">
          <code>{currentModule.content}</code>
        </pre>
      </div>
    </div>
  );
};
