'use client';

import JSZip from 'jszip';

export interface ParsedFileResult {
  title: string;
  text: string;
}

function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTextFromHtml(html: string): string {
  if (typeof DOMParser === 'undefined') {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script, style, noscript, nav, footer').forEach((el) => el.remove());

  const blocks = doc.querySelectorAll('h1, h2, h3, h4, p, li, blockquote');
  if (blocks.length > 0) {
    const lines: string[] = [];
    blocks.forEach((b) => {
      const txt = b.textContent?.replace(/\s+/g, ' ').trim();
      if (txt) lines.push(txt);
    });
    if (lines.length > 0) return lines.join('\n\n');
  }

  return (doc.body?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

async function parsePdfFile(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const pages: string[] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const strings = textContent.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    if (strings.length > 0) {
      pages.push(strings.join(' ').replace(/\s+/g, ' ').trim());
    }
  }
  return pages.join('\n\n');
}

async function parseEpubFile(file: File): Promise<{ title?: string; text: string }> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const containerXml = await zip.file('META-INF/container.xml')?.async('text');
  if (!containerXml) {
    throw new Error('Invalid EPUB: missing container.xml');
  }

  const parser = new DOMParser();
  const containerDoc = parser.parseFromString(containerXml, 'application/xml');
  const opfPath = containerDoc.querySelector('rootfile')?.getAttribute('full-path');
  if (!opfPath) {
    throw new Error('Invalid EPUB: missing OPF rootfile');
  }

  const opfText = await zip.file(opfPath)?.async('text');
  if (!opfText) {
    throw new Error('Invalid EPUB: cannot read OPF');
  }

  const opfDoc = parser.parseFromString(opfText, 'application/xml');
  const bookTitle = opfDoc.querySelector('metadata > title, dc\\:title')?.textContent?.trim();
  const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';

  const manifestMap = new Map<string, string>();
  opfDoc.querySelectorAll('manifest > item').forEach((item) => {
    const id = item.getAttribute('id');
    const href = item.getAttribute('href');
    if (id && href) {
      manifestMap.set(id, decodeURIComponent(href));
    }
  });

  const spineIds: string[] = [];
  opfDoc.querySelectorAll('spine > itemref').forEach((ref) => {
    const idref = ref.getAttribute('idref');
    if (idref) spineIds.push(idref);
  });

  const chapters: string[] = [];
  for (const id of spineIds) {
    const relHref = manifestMap.get(id);
    if (!relHref) continue;
    const fullPath = `${baseDir}${relHref}`.replace(/^\//, '');
    const html = await zip.file(fullPath)?.async('text');
    if (!html) continue;
    const extracted = extractTextFromHtml(html);
    if (extracted) chapters.push(extracted);
  }

  return { title: bookTitle, text: chapters.join('\n\n') };
}

export async function parseUploadedFile(file: File): Promise<ParsedFileResult> {
  const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';

  if (ext === 'pdf' || file.type === 'application/pdf') {
    const text = await parsePdfFile(file);
    return { title: cleanTitle, text };
  }

  if (ext === 'epub' || file.type === 'application/epub+zip') {
    const res = await parseEpubFile(file);
    return { title: res.title || cleanTitle, text: res.text };
  }

  if (ext === 'html' || ext === 'htm' || file.type === 'text/html') {
    const raw = await file.text();
    return { title: cleanTitle, text: extractTextFromHtml(raw) };
  }

  if (ext === 'md' || ext === 'markdown') {
    const raw = await file.text();
    return { title: cleanTitle, text: stripMarkdown(raw) };
  }

  if (ext === 'txt' || file.type === 'text/plain' || !ext) {
    const raw = await file.text();
    return { title: cleanTitle, text: raw };
  }

  throw new Error('Unsupported file type. Try .txt, .md, .html, .pdf, or .epub.');
}
