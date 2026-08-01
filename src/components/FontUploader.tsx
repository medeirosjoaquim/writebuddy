'use client';

import { useCallback, useRef, useState } from 'react';
import { hasGlyph, loadFontFromFile, FontError, type Font } from '@/lib/font/loadFont';
import { renderGlyph } from '@/lib/font/glyphPath';
import { tracksFromGlyphOutline } from '@/lib/geometry/tracks';
import { saveUploadedFont } from '@/lib/storage/fonts';
import type { Pt } from '@/lib/types';

const COVERAGE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('');
const MAX_BYTES = 8 * 1024 * 1024;

type Preview = { char: string; glyphD: string; dots: Pt[] };

type Status = 'idle' | 'parsing' | 'ready' | 'error';

type Props = {
  onSaved: (name: string) => void;
};

/**
 * Drag-drop or pick a .ttf/.otf/.woff file, validate it, preview every covered
 * glyph with its generated outline dots, then store it and make it active.
 */
export function FontUploader({ onSaved }: Props) {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [font, setFont] = useState<Font | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [missing, setMissing] = useState<string[]>([]);
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    setStatus('parsing');
    setMessage(null);
    setFont(null);
    setPreviews([]);

    if (file.size > MAX_BYTES) {
      setStatus('error');
      setMessage(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 8 MB.`);
      return;
    }

    let parsed: Font;
    try {
      parsed = await loadFontFromFile(file);
    } catch (e) {
      setStatus('error');
      setMessage(
        e instanceof FontError
          ? e.message
          : 'This font file could not be read. Try a different .ttf or .otf file.',
      );
      return;
    }

    const miss = COVERAGE.filter((c) => !hasGlyph(parsed, c));
    const covered = COVERAGE.filter((c) => hasGlyph(parsed, c));
    const built: Preview[] = covered.map((c) => {
      const g = renderGlyph(parsed, c);
      const dots = tracksFromGlyphOutline(g.d).flatMap((t) => t.dots);
      return { char: c, glyphD: g.d, dots };
    });

    setFont(parsed);
    setFileName(file.name);
    setMissing(miss);
    setPreviews(built);
    setStatus('ready');
    if (miss.length > 5) {
      setMessage(
        `This font is missing ${miss.length} of the 62 traced characters: ${miss.join(' ')}. ` +
          'Tracing will skip them.',
      );
    }
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) void handleFile(file);
    },
    [handleFile],
  );

  const onConfirm = useCallback(async () => {
    if (!font) return;
    const name = fileName.replace(/\.(ttf|otf|woff)$/i, '') || 'my-font';
    // Re-read the file bytes for storage (the parsed Font doesn't keep them).
    // We stored nothing yet; re-parse from the input via a fresh read.
    const file = inputRef.current?.files?.[0];
    if (!file) return;
    await saveUploadedFont(name, await file.arrayBuffer());
    onSaved(name);
    setStatus('idle');
    setFont(null);
    setPreviews([]);
    setFileName('');
    if (inputRef.current) inputRef.current.value = '';
  }, [font, fileName, onSaved]);

  return (
    <section className="rounded-2xl bg-[var(--surface)] p-5 shadow">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`grid cursor-pointer place-items-center rounded-xl border-2 border-dashed p-8 text-center transition ${
          dragging ? 'border-[var(--ink)] bg-[#eaf6fd]' : 'border-[var(--rule)]'
        }`}
      >
        <p className="text-lg font-semibold">Drop a font here, or tap to choose</p>
        <p className="mt-1 text-sm text-[var(--rule-strong)]">.ttf, .otf, or .woff — .woff2 is not supported</p>
        <input
          ref={inputRef}
          type="file"
          accept=".ttf,.otf,.woff,application/font-woff,font/ttf,font/otf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
          }}
        />
      </div>

      {status === 'parsing' && <p className="mt-4 text-lg">Reading font…</p>}

      {status === 'error' && (
        <p className="mt-4 rounded-xl bg-[#fdecec] p-3 text-[#b91c1c]">{message}</p>
      )}

      {status === 'ready' && font && (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold">{fileName}</p>
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-xl bg-[var(--hit)] px-5 py-2 font-semibold text-white shadow hover:opacity-90"
            >
              Save &amp; use this font
            </button>
          </div>

          {message && (
            <p className="mb-3 rounded-xl bg-[#fff7e6] p-3 text-[#92400e]">{message}</p>
          )}

          <p className="mb-2 rounded-xl bg-[var(--ghost)] p-3 text-sm text-[var(--text)]">
            Uploaded fonts use <strong>outline tracing</strong>. Letters are traced around
            their edge, not along the writing stroke.
          </p>

          <p className="mb-2 text-sm font-semibold text-[var(--rule-strong)]">
            Preview ({previews.length}/62 covered{missing.length > 0 ? `, missing: ${missing.join(' ')}` : ''})
          </p>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-10 md:grid-cols-12">
            {previews.map((p) => (
              <PreviewCell key={p.char} preview={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function PreviewCell({ preview }: { preview: Preview }) {
  return (
    <div className="grid aspect-square place-items-center rounded-lg bg-[var(--bg)]">
      <svg viewBox="0 0 1000 1000" className="h-full w-full">
        <path d={preview.glyphD} fill="var(--ghost)" />
        {preview.dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={28} fill="var(--dot)" />
        ))}
      </svg>
      <span className="sr-only">{preview.char}</span>
    </div>
  );
}
