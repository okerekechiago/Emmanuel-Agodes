import React, { useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Download, Maximize2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ImageViewerProps {
  src: string;
  alt: string;
  className?: string;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({ src, alt, className }) => {
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.75));
  const handleReset = () => setScale(1);

  return (
    <div
      className={cn(
        'relative bg-slate-950/90 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-800 group select-none shadow-2xl',
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-black/95' : 'aspect-video w-full',
        className
      )}
    >
      <div className="overflow-auto w-full h-full flex items-center justify-center p-4">
        <img
          src={src}
          alt={alt}
          style={{ transform: `scale(${scale})` }}
          className="max-h-full max-w-full object-contain transition-transform duration-200 rounded-lg"
          loading="lazy"
        />
      </div>

      {/* Floating Control Toolbar */}
      <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-slate-900/80 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/80 shadow-xl z-20">
        <button
          type="button"
          onClick={handleZoomOut}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        <span className="text-[11px] font-mono text-slate-400 px-1 select-none">
          {Math.round(scale * 100)}%
        </span>

        <button
          type="button"
          onClick={handleZoomIn}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Reset Zoom"
          aria-label="Reset Zoom"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-slate-700 mx-1" />

        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          download
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Download original"
          aria-label="Download original"
        >
          <Download className="w-4 h-4" />
        </a>

        <button
          type="button"
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
          aria-label={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
