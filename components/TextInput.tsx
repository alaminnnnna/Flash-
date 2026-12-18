'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, Gauge, Globe, Upload } from 'lucide-react';
import { SAMPLE_TEXTS } from '@/data/samples';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { parseUploadedFile } from '@/utils/fileParser';

interface TextInputProps {
  onLoaded?: () => void;
  showCancel?: boolean;
  onCancel?: () => void;
  onOpenCalibration?: () => void;
}

export function TextInput({
  onLoaded,
  showCancel,
  onCancel,
  onOpenCalibration,
}: TextInputProps) {
  const loadDocument = useReaderStore((s) => s.loadDocument);
  const enableUrlImport = useSettingsStore((s) => s.enableUrlImport);
  const uiLanguage = useSettingsStore((s) => s.uiLanguage);

  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStartReading = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) {
      setError('Paste some text or choose a sample below to begin.');
      return;
    }
    const ok = loadDocument({
      text,
      title: title.trim() || undefined,
      autoPlay: false,
    });
    if (!ok) {
      setError('No readable words were found in this text.');
      return;
    }
    setError(null);
    onLoaded?.();
  };

  const handleSampleClick = (sampleId: string) => {
    const sample = SAMPLE_TEXTS.find((s) => s.id === sampleId);
    if (!sample) return;
    loadDocument({
      text: sample.text,
      title: sample.title,
      autoPlay: false,
    });
    setError(null);
    onLoaded?.();
  };

  const processFile = async (file: File) => {
    setError(null);
    setIsParsingFile(true);
    try {
      const parsed = await parseUploadedFile(file);
      if (!parsed.text.trim()) {
        setError('No readable text could be extracted from that file.');
        return;
      }
      loadDocument({
        text: parsed.text,
        title: parsed.title,
        autoPlay: false,
      });
      onLoaded?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read the selected file.');
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleUrlImport = async () => {
    if (!urlInput.trim()) return;
    setError(null);
    setIsFetchingUrl(true);
    try {
      const res = await fetch(urlInput.trim());
      if (!res.ok) throw new Error('Request failed');
      const raw = await res.text();
      const stripped = raw
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!stripped) {
        setError('No readable text could be extracted from that URL.');
        return;
      }
      loadDocument({
        text: stripped,
        title: urlInput.trim().replace(/^https?:\/\//, '').slice(0, 40),
      });
      onLoaded?.();
    } catch {
      setError('Could not fetch that URL directly due to browser CORS restrictions.');
    } finally {
      setIsFetchingUrl(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-4 sm:py-6">
      <div className="text-center mb-6 sm:mb-8">
        <h1
          className="text-2xl sm:text-4xl font-semibold tracking-tight mb-2"
          style={{ textWrap: 'balance', color: 'var(--text-primary)' }}
        >
          {uiLanguage === 'bn' ? 'পড়া শুরু করতে লেখা দিন' : 'Paste some text to begin'}
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
          {uiLanguage === 'bn'
            ? 'স্থির বিন্দুতে একের পর এক শব্দ পড়ুন—চোখের ক্লান্তি ছাড়াই গভীর মনোযোগ।'
            : 'Read one word at a time on a fixed focal point—calm focus with zero eye movement.'}
        </p>
      </div>

      <form onSubmit={handleStartReading} className="space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className="rounded-[24px] p-4 sm:p-5 theme-transition"
          style={{
            backgroundColor: 'var(--bg-surface)',
            boxShadow: 'var(--stage-shadow)',
            outline: isDragging ? '2px dashed var(--accent)' : 'none',
          }}
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title..."
            aria-label="Document title"
            className="w-full bg-transparent text-sm font-medium pb-3 mb-3 outline-none border-b placeholder:opacity-50"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />

          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste an article, essay, notes, or drop .txt / .md / .html / .pdf / .epub here..."
            aria-label="Text to read"
            rows={6}
            className="w-full bg-transparent text-sm sm:text-base leading-relaxed resize-y outline-none placeholder:opacity-50"
            style={{ color: 'var(--text-primary)' }}
          />

          <div
            className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-3 border-t"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.html,.htm,.pdf,.epub,text/plain,text/html,application/pdf,application/epub+zip"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void processFile(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                disabled={isParsingFile}
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
                style={{ color: 'var(--text-secondary)' }}
              >
                <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{isParsingFile ? 'Extracting...' : 'Upload .txt / .pdf / .epub'}</span>
              </button>

              {onOpenCalibration && (
                <button
                  type="button"
                  onClick={onOpenCalibration}
                  className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Gauge className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>WPM Test</span>
                </button>
              )}

              {text.trim().length > 0 && (
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {text.trim().split(/\s+/).length.toLocaleString()} words
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {showCancel && onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-medium hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 active:scale-[0.96] hover:opacity-95 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <span>Start reading</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {enableUrlImport && (
          <div
            className="rounded-2xl p-3 flex items-center gap-2"
            style={{ backgroundColor: 'var(--bg-surface)', boxShadow: 'var(--card-shadow)' }}
          >
            <Globe className="w-4 h-4 ml-1 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="CORS-enabled URL to import..."
              aria-label="URL to import"
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: 'var(--text-primary)' }}
            />
            <button
              type="button"
              onClick={handleUrlImport}
              disabled={isFetchingUrl}
              className="min-h-[36px] px-3 rounded-xl text-xs font-medium hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0"
              style={{ color: 'var(--text-primary)' }}
            >
              {isFetchingUrl ? 'Importing...' : 'Import'}
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs sm:text-sm text-center font-medium" style={{ color: 'var(--accent)' }}>
            {error}
          </p>
        )}
      </form>

      <div className="mt-8">
        <p className="text-xs font-medium text-center mb-3" style={{ color: 'var(--text-muted)' }}>
          Or try a sample passage
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_TEXTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSampleClick(sample.id)}
              className="text-left rounded-[20px] p-4 theme-transition hover:bg-[var(--bg-hover)] active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  {sample.language}
                </span>
                {sample.id === 'sample-classic' ? (
                  <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} strokeWidth={1.5} />
                ) : (
                  <FileText className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} strokeWidth={1.5} />
                )}
              </div>
              <div className="text-sm font-semibold leading-snug mb-1" style={{ color: 'var(--text-primary)' }}>
                {sample.title}
              </div>
              <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                {sample.summary}
              </p>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          Flash RSVP Speed Reader · Built by{' '}
          <Link
            href="/"
            className="font-medium underline-offset-4 hover:underline"
            style={{ color: 'var(--text-secondary)' }}
          >
            Al A Min (Alaminnna)
          </Link>
        </p>
      </div>
    </div>
  );
}
