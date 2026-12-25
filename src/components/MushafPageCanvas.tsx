import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { ReadingFilter } from '../lib/storage';

interface MushafPageCanvasProps {
  doc: PDFDocumentProxy;
  pageIndex: number; // 0-based internally
  paperFilter: ReadingFilter;
  maxWidth: number;
  maxHeight: number;
}

export function MushafPageCanvas({
  doc,
  pageIndex,
  paperFilter,
  maxWidth,
  maxHeight,
}: MushafPageCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    async function render() {
      const pageNum = pageIndex + 1;
      if (pageNum < 1 || pageNum > doc.numPages) {
        setError('یہ صفحہ دستیاب نہیں ہے۔');
        setRendering(false);
        return;
      }

      setRendering(true);
      setError(null);

      try {
        const page = await doc.getPage(pageNum);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const widthScale = Math.max(240, maxWidth) / baseViewport.width;
        const heightScale = Math.max(320, maxHeight) / baseViewport.height;
        const scale = Math.min(widthScale, heightScale);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: scale * dpr });

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

        renderTask = page.render({
          canvas,
          canvasContext: ctx,
          viewport,
        });

        await renderTask.promise;
        if (!cancelled) {
          setRendering(false);
        }
      } catch (err: unknown) {
        const name = err instanceof Error ? err.name : '';
        if (name === 'RenderingCancelledException' || cancelled) return;
        setError('صفحہ کھلنے میں مسئلہ آیا۔ براہ کرم دوبارہ کوشش کریں۔');
        setRendering(false);
      }
    }

    render();

    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [doc, pageIndex, maxWidth, maxHeight]);

  const filterClass =
    paperFilter === 'sepia'
      ? 'mushaf-filter-sepia'
      : paperFilter === 'night'
        ? 'mushaf-filter-night'
        : 'mushaf-filter-normal';

  const frameBg =
    paperFilter === 'night'
      ? 'bg-[#121614] border-[#26312B]'
      : paperFilter === 'sepia'
        ? 'bg-[#F4ECD8] border-[#D7C9AB]'
        : 'bg-white border-[#E4DDD0] dark:border-[#243029]';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-sm border shadow-sm ${frameBg}`}
    >
      <canvas
        ref={canvasRef}
        className={`block max-w-full transition-opacity duration-150 ${filterClass} ${
          rendering ? 'opacity-50' : 'opacity-100'
        }`}
      />

      {rendering && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="font-urdu rounded-md bg-[#0D3F1E]/85 px-4 py-1.5 text-xs font-medium text-[#FBF9F5]">
            صفحہ {pageIndex + 1} کھل رہا ہے…
          </span>
        </div>
      )}

      {error && (
        <div className="flex min-h-[340px] min-w-[260px] items-center justify-center p-6 text-center">
          <p className="font-urdu text-sm text-[#9A3412] dark:text-[#FDBA74]">{error}</p>
        </div>
      )}
    </div>
  );
}
