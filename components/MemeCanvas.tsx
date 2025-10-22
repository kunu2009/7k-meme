
import React, { useRef, useCallback } from 'react';

interface MemeCanvasProps {
  imageSrc: string | null;
  topText: string;
  bottomText: string;
}

export const MemeCanvas: React.FC<MemeCanvasProps> = ({ imageSrc, topText, bottomText }) => {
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

    // Style the text
    const fontSize = Math.floor(canvas.width / 10);
    ctx.font = `bold ${fontSize}px Impact, sans-serif`;
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = fontSize / 20;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Draw top text
    const topY = canvas.height * 0.05;
    ctx.strokeText(topText.toUpperCase(), canvas.width / 2, topY);
    ctx.fillText(topText.toUpperCase(), canvas.width / 2, topY);

    // Draw bottom text
    ctx.textBaseline = 'bottom';
    const bottomY = canvas.height * 0.95;
    ctx.strokeText(bottomText.toUpperCase(), canvas.width / 2, bottomY);
    ctx.fillText(bottomText.toUpperCase(), canvas.width / 2, bottomY);
  }, [topText, bottomText]);

  const handleDownload = () => {
    drawCanvas();
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'meme.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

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
              <span className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
                {topText}
              </span>
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-4 text-center break-words" style={{ textShadow: '2px 2px 4px #000' }}>
              <span className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase" style={{ fontFamily: 'Impact, sans-serif' }}>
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
      <button
        onClick={handleDownload}
        disabled={!imageSrc}
        className="w-full max-w-[600px] bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 shadow-md flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
        Download Meme
      </button>
    </div>
  );
};
