'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Bookmark, Download, FilePlus2, Search, Trash2, Upload, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useSoundStore } from '@/store/useSoundStore';
import { useStatsStore } from '@/store/useStatsStore';

interface LibraryProps {
  open: boolean;
  onClose: () => void;
  onComposeNew: () => void;
}

export function Library({ open, onClose, onComposeNew }: LibraryProps) {
  const documents = useLibraryStore((s) => s.documents);
  const activeDocId = useLibraryStore((s) => s.activeDocId);
  const deleteDocument = useLibraryStore((s) => s.deleteDocument);
  const removeBookmark = useLibraryStore((s) => s.removeBookmark);
  const setDocumentFolder = useLibraryStore((s) => s.setDocumentFolder);
  const importDocuments = useLibraryStore((s) => s.importDocuments);

  const loadDocument = useReaderStore((s) => s.loadDocument);
  const clearDocument = useReaderStore((s) => s.clearDocument);
  const seekTo = useReaderStore((s) => s.seekTo);

  const [query, setQuery] = useState('');
  const [folderFilter, setFolderFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'recent' | 'progress'>('recent');
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const folders = useMemo(() => {
    const set = new Set<string>(['All', 'General']);
    documents.forEach((d) => set.add(d.folder || 'General'));
    return Array.from(set);
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = documents.filter((d) => {
      if (folderFilter !== 'All' && (d.folder || 'General') !== folderFilter) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.text.slice(0, 300).toLowerCase().includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'progress') {
        const pctA = a.totalWords > 0 ? a.currentIndex / a.totalWords : 0;
        const pctB = b.totalWords > 0 ? b.currentIndex / b.totalWords : 0;
        return pctB - pctA;
      }
      return b.lastReadAt - a.lastReadAt;
    });
  }, [documents, folderFilter, query, sortBy]);

  const activeDoc = documents.find((d) => d.id === activeDocId);

  const handleOpenDoc = (docId: string) => {
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;
    loadDocument({
      docId: doc.id,
      title: doc.title,
      text: doc.text,
      startIndex: doc.currentIndex,
      autoPlay: false,
    });
    onClose();
  };

  const handleDelete = (docId: string) => {
    if (activeDocId === docId) {
      clearDocument();
    }
    deleteDocument(docId);
  };

  const handleExportBackup = () => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      library: {
        documents: useLibraryStore.getState().documents,
        activeDocId: useLibraryStore.getState().activeDocId,
      },
      settings: useSettingsStore.getState(),
      stats: {
        dailyStats: useStatsStore.getState().dailyStats,
        bestSessionWpm: useStatsStore.getState().bestSessionWpm,
        calibrationHistory: useStatsStore.getState().calibrationHistory,
        unlockedMilestoneIds: useStatsStore.getState().unlockedMilestoneIds,
      },
      sound: {
        layers: useSoundStore.getState().layers,
        masterVolume: useSoundStore.getState().masterVolume,
        customPresets: useSoundStore.getState().customPresets,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flash-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Backup exported.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.library?.documents) {
        importDocuments(parsed.library.documents, parsed.library.activeDocId ?? null);
      }
      if (parsed?.settings) {
        useSettingsStore.getState().importSettings(parsed.settings);
      }
      if (parsed?.stats) {
        useStatsStore.getState().importStats(parsed.stats);
      }
      if (parsed?.sound) {
        useSoundStore.getState().importSoundData(parsed.sound);
      }
      setBackupMessage('Backup imported successfully.');
    } catch {
      setBackupMessage('Invalid JSON backup file.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Saved documents library"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85dvh] flex flex-col rounded-[24px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between gap-3 px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Library
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {documents.length} saved locally
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImportBackup(f);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={handleExportBackup}
                  title="Export JSON backup"
                  aria-label="Export JSON backup"
                  className="min-h-[36px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => importRef.current?.click()}
                  title="Import JSON backup"
                  aria-label="Import JSON backup"
                  className="min-h-[36px] px-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Import</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onComposeNew();
                  }}
                  className="min-h-[36px] px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
                  style={{ color: 'var(--accent)' }}
                >
                  <FilePlus2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>New</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close library"
                  className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search, Folder tabs, Sort */}
            <div className="px-5 pt-4 pb-2 space-y-3">
              <div className="flex items-center gap-2">
                <div
                  className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl"
                  style={{ backgroundColor: 'var(--bg-canvas)' }}
                >
                  <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search documents..."
                    aria-label="Search library"
                    className="w-full bg-transparent text-xs outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'recent' | 'progress')}
                  aria-label="Sort documents"
                  className="min-h-[34px] px-2.5 rounded-xl text-xs outline-none"
                  style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-secondary)' }}
                >
                  <option value="recent">Recent</option>
                  <option value="progress">Progress</option>
                </select>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {folders.map((folder) => {
                  const active = folderFilter === folder;
                  return (
                    <button
                      key={folder}
                      type="button"
                      onClick={() => setFolderFilter(folder)}
                      className="min-h-[30px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
                      style={
                        active
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }
                          : { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-muted)' }
                      }
                    >
                      {folder}
                    </button>
                  );
                })}
              </div>

              {backupMessage && (
                <p className="text-xs" style={{ color: 'var(--accent)' }}>
                  {backupMessage}
                </p>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-2.5">
              {filteredDocs.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                    No documents found
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Paste text, upload a file, or try a sample passage to start building your library.
                  </p>
                </div>
              ) : (
                filteredDocs.map((doc) => {
                  const pct =
                    doc.totalWords > 1
                      ? Math.round((doc.currentIndex / (doc.totalWords - 1)) * 100)
                      : doc.totalWords === 1
                      ? 100
                      : 0;
                  const isActive = doc.id === activeDocId;
                  const dateStr = new Date(doc.lastReadAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-colors hover:bg-[var(--bg-subtle)]"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        outline: isActive ? '1.5px solid var(--accent)' : 'none',
                      }}
                    >
                      {/* Progress Ring */}
                      <svg width="28" height="28" viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
                        <circle cx="12" cy="12" r="9" fill="none" stroke="var(--bg-subtle)" strokeWidth="2.5" />
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          fill="none"
                          stroke="var(--accent)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeDasharray={`${(pct / 100) * 56.5} 56.5`}
                          transform="rotate(-90 12 12)"
                        />
                      </svg>

                      <button
                        type="button"
                        onClick={() => handleOpenDoc(doc.id)}
                        className="flex-1 min-w-0 text-left space-y-1 rounded-lg"
                      >
                        <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                          {doc.title}
                        </div>
                        <div className="flex items-center gap-2 text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          <span>{pct}%</span>
                          <span aria-hidden="true">·</span>
                          <span>{doc.totalWords.toLocaleString()} words</span>
                          <span aria-hidden="true">·</span>
                          <span>{dateStr}</span>
                        </div>
                      </button>

                      <select
                        value={doc.folder || 'General'}
                        onChange={(e) => setDocumentFolder(doc.id, e.target.value)}
                        aria-label={`Folder for ${doc.title}`}
                        className="hidden sm:block text-[11px] rounded-lg px-2 py-1 outline-none"
                        style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-muted)' }}
                      >
                        <option value="General">General</option>
                        <option value="Articles">Articles</option>
                        <option value="Books">Books</option>
                        <option value="Study">Study</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDelete(doc.id)}
                        aria-label={`Delete '${doc.title}'`}
                        className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0 hover:bg-[var(--bg-hover)]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })
              )}

              {/* Active Document Bookmarks */}
              {activeDoc && activeDoc.bookmarks.length > 0 && (
                <div className="pt-4 mt-4 border-t space-y-2" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                    <Bookmark className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Bookmarks in {activeDoc.title}</span>
                  </div>
                  {activeDoc.bookmarks.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs"
                      style={{ backgroundColor: 'var(--bg-canvas)' }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          seekTo(b.tokenIndex);
                          onClose();
                        }}
                        className="flex-1 text-left truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        <span className="tabular-nums mr-2" style={{ color: 'var(--accent)' }}>
                          #{b.tokenIndex + 1}
                        </span>
                        {b.snippet}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBookmark(activeDoc.id, b.id)}
                        aria-label="Remove bookmark"
                        className="p-1 rounded-lg hover:bg-[var(--bg-subtle)]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
