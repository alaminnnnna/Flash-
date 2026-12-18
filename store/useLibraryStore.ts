'use client';

import { create } from 'zustand';
import { readStorage, removeStorage, writeStorage } from '@/utils/storage';

export interface BookmarkEntry {
  id: string;
  tokenIndex: number;
  snippet: string;
  note: string;
  createdAt: number;
}

export interface LibraryDocument {
  id: string;
  title: string;
  text: string;
  currentIndex: number;
  totalWords: number;
  lastReadAt: number;
  createdAt: number;
  folder: string;
  tags: string[];
  bookmarks: BookmarkEntry[];
  wpmOverride?: number;
  soundPresetId?: string;
}

interface PersistedLibrary {
  documents: LibraryDocument[];
  activeDocId: string | null;
}

export interface LibraryState {
  documents: LibraryDocument[];
  activeDocId: string | null;
  hydrated: boolean;

  hydrate: () => PersistedLibrary;
  upsertDocument: (params: {
    id?: string;
    title?: string;
    text: string;
    currentIndex: number;
    totalWords: number;
    folder?: string;
    tags?: string[];
  }) => LibraryDocument;
  updateProgress: (docId: string, currentIndex: number) => void;
  deleteDocument: (docId: string) => void;
  setActiveDocId: (docId: string | null) => void;
  addBookmark: (docId: string, bookmark: Omit<BookmarkEntry, 'id' | 'createdAt'>) => void;
  removeBookmark: (docId: string, bookmarkId: string) => void;
  setDocumentFolder: (docId: string, folder: string) => void;
  setDocumentWpmOverride: (docId: string, wpm: number | undefined) => void;
  setDocumentSoundPreset: (docId: string, presetId: string | undefined) => void;
  importDocuments: (docs: LibraryDocument[], activeDocId: string | null) => void;
  resetAllLibraryData: () => void;
}

const STORAGE_KEY = 'flash_reader_library_v2';

function deriveTitle(text: string, providedTitle?: string): string {
  if (providedTitle && providedTitle.trim().length > 0) {
    return providedTitle.trim().slice(0, 64);
  }
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Untitled Document';
  return clean.length > 40 ? `${clean.slice(0, 40)}...` : clean;
}

function normalizeDoc(doc: Partial<LibraryDocument> & Pick<LibraryDocument, 'id' | 'title' | 'text' | 'currentIndex' | 'totalWords'>): LibraryDocument {
  return {
    id: doc.id,
    title: doc.title,
    text: doc.text,
    currentIndex: doc.currentIndex ?? 0,
    totalWords: doc.totalWords ?? 0,
    lastReadAt: doc.lastReadAt ?? Date.now(),
    createdAt: doc.createdAt ?? Date.now(),
    folder: doc.folder ?? 'General',
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    bookmarks: Array.isArray(doc.bookmarks) ? doc.bookmarks : [],
    wpmOverride: doc.wpmOverride,
    soundPresetId: doc.soundPresetId,
  };
}

function persistState(state: Pick<LibraryState, 'documents' | 'activeDocId'>) {
  writeStorage<PersistedLibrary>(STORAGE_KEY, {
    documents: state.documents,
    activeDocId: state.activeDocId,
  });
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  documents: [],
  activeDocId: null,
  hydrated: false,

  hydrate: () => {
    const saved = readStorage<PersistedLibrary | null>(STORAGE_KEY, null);
    const v1 = !saved
      ? readStorage<PersistedLibrary | null>('flash_reader_library_v1', null)
      : null;
    const src = saved ?? v1 ?? { documents: [], activeDocId: null };
    const normalized = (src.documents ?? []).map((d) => normalizeDoc(d));
    set({
      documents: normalized,
      activeDocId: src.activeDocId ?? null,
      hydrated: true,
    });
    return { documents: normalized, activeDocId: src.activeDocId ?? null };
  },

  upsertDocument: ({ id, title, text, currentIndex, totalWords, folder, tags }) => {
    const now = Date.now();
    const docs = get().documents;
    const existingById = id ? docs.find((d) => d.id === id) : undefined;
    const existingByText = !existingById ? docs.find((d) => d.text === text) : undefined;
    const existing = existingById ?? existingByText;

    let doc: LibraryDocument;
    let nextDocs: LibraryDocument[];

    if (existing) {
      doc = {
        ...existing,
        title: title ? deriveTitle(text, title) : existing.title,
        text,
        currentIndex,
        totalWords,
        folder: folder ?? existing.folder,
        tags: tags ?? existing.tags,
        lastReadAt: now,
      };
      nextDocs = [doc, ...docs.filter((d) => d.id !== existing.id)];
    } else {
      doc = {
        id: id ?? `doc_${now}_${Math.random().toString(36).slice(2, 7)}`,
        title: deriveTitle(text, title),
        text,
        currentIndex,
        totalWords,
        lastReadAt: now,
        createdAt: now,
        folder: folder ?? 'General',
        tags: tags ?? [],
        bookmarks: [],
      };
      nextDocs = [doc, ...docs].slice(0, 80);
    }

    set({ documents: nextDocs, activeDocId: doc.id });
    persistState({ documents: nextDocs, activeDocId: doc.id });
    return doc;
  },

  updateProgress: (docId, currentIndex) => {
    const docs = get().documents;
    const idx = docs.findIndex((d) => d.id === docId);
    if (idx === -1) return;

    const updated: LibraryDocument = {
      ...docs[idx],
      currentIndex,
      lastReadAt: Date.now(),
    };
    const nextDocs = [...docs];
    nextDocs[idx] = updated;
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  deleteDocument: (docId) => {
    const nextDocs = get().documents.filter((d) => d.id !== docId);
    const nextActive = get().activeDocId === docId ? null : get().activeDocId;
    set({ documents: nextDocs, activeDocId: nextActive });
    persistState({ documents: nextDocs, activeDocId: nextActive });
  },

  setActiveDocId: (docId) => {
    set({ activeDocId: docId });
    persistState({ documents: get().documents, activeDocId: docId });
  },

  addBookmark: (docId, bookmark) => {
    const docs = get().documents;
    const nextDocs = docs.map((doc) => {
      if (doc.id !== docId) return doc;
      const entry: BookmarkEntry = {
        ...bookmark,
        id: `bmk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
      };
      return {
        ...doc,
        bookmarks: [entry, ...doc.bookmarks],
      };
    });
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  removeBookmark: (docId, bookmarkId) => {
    const nextDocs = get().documents.map((doc) =>
      doc.id === docId
        ? { ...doc, bookmarks: doc.bookmarks.filter((b) => b.id !== bookmarkId) }
        : doc
    );
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  setDocumentFolder: (docId, folder) => {
    const nextDocs = get().documents.map((doc) =>
      doc.id === docId ? { ...doc, folder: folder.trim() || 'General' } : doc
    );
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  setDocumentWpmOverride: (docId, wpm) => {
    const nextDocs = get().documents.map((doc) =>
      doc.id === docId ? { ...doc, wpmOverride: wpm } : doc
    );
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  setDocumentSoundPreset: (docId, presetId) => {
    const nextDocs = get().documents.map((doc) =>
      doc.id === docId ? { ...doc, soundPresetId: presetId } : doc
    );
    set({ documents: nextDocs });
    persistState({ documents: nextDocs, activeDocId: get().activeDocId });
  },

  importDocuments: (docs, activeDocId) => {
    const normalized = docs.map((d) => normalizeDoc(d));
    set({ documents: normalized, activeDocId });
    persistState({ documents: normalized, activeDocId });
  },

  resetAllLibraryData: () => {
    removeStorage(STORAGE_KEY);
    removeStorage('flash_reader_library_v1');
    set({ documents: [], activeDocId: null, hydrated: true });
  },
}));
