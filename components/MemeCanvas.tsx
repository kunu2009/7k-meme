import React, { useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { TextStyle } from '../types';

interface MemeCanvasProps {
  imageSrc: string | null;
  topText: string;
  bottomText: string;
  topTextStyle: TextStyle;
  bottomTextStyle: TextStyle;
}

export interface MemeCanvasHandles {
  download: () => void;
}

export const MemeCanvas = forwardRef<MemeCanvasHandles, MemeCanvasProps>(({ imageSrc, topText, bottomText, topTextStyle, bottomTextStyle }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !image.complete || image.naturalWidth === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const aspectRatio = image.naturalWidth / image.naturalHeight;
    const canvasWidth = Math.min(image.naturalWidth, 600);
    const canvasHeight = canvasWidth / aspectRatio;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const scale = canvas.width / 600;

    // Draw top text
    const topFontSize = topTextStyle.fontSize * scale;
    ctx.font = `bold ${topFontSize}px "${topTextStyle.fontFamily}", sans-serif`;
    ctx.fillStyle = topTextStyle.color;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = topFontSize / 20;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    const topY = canvas.height * 0.05;
    ctx.strokeText(topText.toUpperCase(), canvas.width / 2, topY);
    ctx.fillText(topText.toUpperCase(), canvas.width / 2, topY);

    // Draw bottom text
    const bottomFontSize = bottomTextStyle.fontSize * scale;
    ctx.font = `bold ${bottomFontSize}px "${bottomTextStyle.fontFamily}", sans-serif`;
    ctx.fillStyle = bottomTextStyle.color;
    ctx.lineWidth = bottomFontSize / 20;
    ctx.textBaseline = 'bottom';
    const bottomY = canvas.height * 0.95;
    ctx.strokeText(bottomText.toUpperCase(), canvas.width / 2, bottomY);
    ctx.fillText(bottomText.toUpperCase(), canvas.width / 2, bottomY);
  }, [topText, bottomText, topTextStyle, bottomTextStyle]);

  const handleDownload = useCallback(() => {
    drawCanvas();
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'meme.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  }, [drawCanvas]);

  useImperativeHandle(ref, () => ({
    download: handleDownload
  }));

  return (
    <div className="w-full flex flex-col items-center gap-4">
      <div id="meme-preview" className="relative w-full max-w-[600px] bg-gray-800 rounded-lg overflow-hidden shadow-lg border-2 border-gray-700">
        {imageSrc ? (
          <>
            <img 
                ref={imageRef} 
                src={imageSrc} 
                alt="Meme template" 
                className="w-full h-auto object-contain"
                crossOrigin="anonymous"
                onLoad={drawCanvas}
            />
            <div className="absolute top-0 left-0 right-0 p-2 sm:p-4 text-center break-words" style={{ textShadow: '2px 2px 4px #000' }}>
              <span 
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase" 
                style={{ fontFamily: `'${topTextStyle.fontFamily}', sans-serif`, color: topTextStyle.color }}
              >
                {topText}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4 text-center break-words" style={{ textShadow: '2px 2px 4px #000' }}>
              <span 
                className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase" 
                style={{ fontFamily: `'${bottomTextStyle.fontFamily}', sans-serif`, color: bottomTextStyle.color }}
              >
                {bottomText}
              </span>
            </div>
          </>
        ) : (
          <div className="aspect-square w-full flex items-center justify-center bg-gray-700">
            <p className="text-gray-400">Upload an image to start</p>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
});