import React, { useState, useCallback, useRef } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { MemeCanvas, MemeCanvasHandles } from './components/MemeCanvas';
import { generateCaptions, editImage } from './services/geminiService';
import { MemeTemplate, TextStyle } from './types';
import { TRENDING_TEMPLATES } from './constants';

const App: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(TRENDING_TEMPLATES[0].url);
  const [topText, setTopText] = useState<string>('Top Text');
  const [bottomText, setBottomText] = useState<string>('Bottom Text');
  const [topTextStyle, setTopTextStyle] = useState<TextStyle>({
    fontSize: 50,
    fontFamily: 'Impact',
    color: '#FFFFFF',
  });
  const [bottomTextStyle, setBottomTextStyle] = useState<TextStyle>({
    fontSize: 50,
    fontFamily: 'Impact',
    color: '#FFFFFF',
  });
  const [suggestedCaptions, setSuggestedCaptions] = useState<string[]>([]);
  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState<boolean>(false);
  const [isEditingImage, setIsEditingImage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const memeCanvasRef = useRef<MemeCanvasHandles>(null);

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageSrc(e.target?.result as string);
      setSuggestedCaptions([]);
    };
    reader.readAsDataURL(file);
  };

  const handleTemplateSelect = (template: MemeTemplate) => {
    setImageSrc(template.url);
    setSuggestedCaptions([]);
  };

  const handleGenerateCaptions = useCallback(async () => {
    if (!imageSrc) {
      setError('Please select an image first.');
      return;
    }

    setIsGeneratingCaptions(true);
    setError(null);
    setSuggestedCaptions([]);

    try {
      const captions = await generateCaptions(imageSrc);
      setSuggestedCaptions(captions);
    } catch (e) {
      console.error(e);
      setError('Failed to generate captions. Please try again.');
    } finally {
      setIsGeneratingCaptions(false);
    }
  }, [imageSrc]);

  const handleEditImage = useCallback(async (prompt: string) => {
    if (!imageSrc) {
      setError('Please select an image first.');
      return;
    }
    if (!prompt) {
      setError('Please enter an editing prompt.');
      return;
    }

    setIsEditingImage(true);
    setError(null);
    try {
      const newImageSrc = await editImage(imageSrc, prompt);
      setImageSrc(`data:image/png;base64,${newImageSrc}`);
    } catch (e) {
      console.error(e);
      setError('Failed to edit the image. Please try again.');
    } finally {
      setIsEditingImage(false);
    }
  }, [imageSrc]);

  const handleDownload = () => {
    memeCanvasRef.current?.download();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
          AI Meme Generator
        </h1>
        <p className="text-gray-400 mt-2">Create viral memes with the power of Gemini AI</p>
      </header>
      
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg relative max-w-4xl mx-auto mb-6" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
          <button onClick={() => setError(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3">
            <svg className="fill-current h-6 w-6 text-red-400" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>
          </button>
        </div>
      )}

      <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        <div className="lg:order-2 flex justify-center items-start">
           <MemeCanvas 
            ref={memeCanvasRef}
            imageSrc={imageSrc} 
            topText={topText} 
            bottomText={bottomText}
            topTextStyle={topTextStyle}
            bottomTextStyle={bottomTextStyle}
          />
        </div>
        <div className="lg:order-1">
          <ControlPanel
            onImageUpload={handleImageUpload}
            onTemplateSelect={handleTemplateSelect}
            topText={topText}
            onTopTextChange={setTopText}
            bottomText={bottomText}
            onBottomTextChange={setBottomText}
            topTextStyle={topTextStyle}
            onTopTextStyleChange={setTopTextStyle}
            bottomTextStyle={bottomTextStyle}
            onBottomTextStyleChange={setBottomTextStyle}
            onGenerateCaptions={handleGenerateCaptions}
            isGeneratingCaptions={isGeneratingCaptions}
            suggestedCaptions={suggestedCaptions}
            onEditImage={handleEditImage}
            isEditingImage={isEditingImage}
            onDownload={handleDownload}
            imageSrc={imageSrc}
          />
        </div>
      </main>
    </div>
  );
};

export default App;