import React, { useState, useRef } from 'react';
import { TRENDING_TEMPLATES } from '../constants';
import { MemeTemplate, TextStyle } from '../types';
import { Spinner } from './Spinner';

interface ControlPanelProps {
  onImageUpload: (file: File) => void;
  onTemplateSelect: (template: MemeTemplate) => void;
  topText: string;
  onTopTextChange: (text: string) => void;
  bottomText: string;
  onBottomTextChange: (text: string) => void;
  topTextStyle: TextStyle;
  onTopTextStyleChange: (style: TextStyle) => void;
  bottomTextStyle: TextStyle;
  onBottomTextStyleChange: (style: TextStyle) => void;
  onGenerateCaptions: () => void;
  isGeneratingCaptions: boolean;
  suggestedCaptions: string[];
  onEditImage: (prompt: string) => void;
  isEditingImage: boolean;
  onDownload: () => void;
  imageSrc: string | null;
}

const TEMPLATES_PER_PAGE = 4;
const FONT_FACES = ['Impact', 'Arial', 'Comic Sans MS', 'Helvetica', 'Times New Roman', 'Verdana'];

const presetPrompts = [
    { label: 'Enhance Colors ✨', prompt: 'Enhance the colors to make them more vibrant and vivid.' },
    { label: 'Cartoonify 🎨', prompt: 'Turn the image into a cartoon or comic book style.' },
    { label: 'Retro Filter 🎞️', prompt: 'Apply a retro, vintage-style filter to the image.' },
    { label: 'Remove Background ✂️', prompt: 'Remove the background, leaving only the main subject.' },
];


export const ControlPanel: React.FC<ControlPanelProps> = ({
  onImageUpload,
  onTemplateSelect,
  topText,
  onTopTextChange,
  bottomText,
  onBottomTextChange,
  topTextStyle,
  onTopTextStyleChange,
  bottomTextStyle,
  onBottomTextStyleChange,
  onGenerateCaptions,
  isGeneratingCaptions,
  suggestedCaptions,
  onEditImage,
  isEditingImage,
  onDownload,
  imageSrc,
}) => {
  const [editPrompt, setEditPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onEditImage(editPrompt);
  };
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to the first page on a new search
  };

  const handlePresetClick = (prompt: string) => {
    setEditPrompt(prompt);
    onEditImage(prompt);
  };

  const filteredTemplates = TRENDING_TEMPLATES.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredTemplates.length / TEMPLATES_PER_PAGE);
  const paginatedTemplates = filteredTemplates.slice(
    (currentPage - 1) * TEMPLATES_PER_PAGE,
    currentPage * TEMPLATES_PER_PAGE
  );

  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-2xl space-y-8 border border-gray-700">
      
      {/* Step 1: Choose Image */}
      <div>
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-purple-500 pb-2">1. Choose Your Image</h2>
        <div className="space-y-4">
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" ref={fileInputRef} />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200"
          >
            Upload Your Own Image
          </button>
          <div className="text-center text-gray-400">or select a template</div>
          
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search templates..."
              className="w-full p-3 pl-10 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {paginatedTemplates.map(template => (
              <button key={template.id} onClick={() => onTemplateSelect(template)} className="rounded-md overflow-hidden border-2 border-transparent hover:border-purple-400 focus:border-purple-400 transition-all duration-200 aspect-square">
                <img src={template.url} alt={template.name} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <p className="text-center text-gray-500 py-4">No templates found.</p>
          )}

          {totalPages > 1 && (
            <div className="flex justify-between items-center text-sm text-gray-400">
              <button
                onClick={() => setCurrentPage(p => p - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(p => p + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Step 2: Add Text */}
      <div>
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-purple-500 pb-2">2. Add Text</h2>
        <div className="space-y-6">
          {/* Top Text Controls */}
          <div className="p-4 bg-gray-700/50 rounded-lg">
            <h3 className="font-semibold text-md mb-3">Top Text</h3>
            <div className="space-y-4">
              <input type="text" value={topText} onChange={(e) => onTopTextChange(e.target.value)} placeholder="Top Text" className="w-full p-3 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="top-font-family" className="block text-sm font-medium text-gray-400 mb-1">Font</label>
                  <select id="top-font-family" value={topTextStyle.fontFamily} onChange={(e) => onTopTextStyleChange({...topTextStyle, fontFamily: e.target.value})} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm">
                    {FONT_FACES.map(font => <option key={font} value={font}>{font}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="top-font-size" className="block text-sm font-medium text-gray-400 mb-1">Size</label>
                  <input type="number" id="top-font-size" value={topTextStyle.fontSize} onChange={(e) => onTopTextStyleChange({...topTextStyle, fontSize: parseInt(e.target.value, 10) || 50})} min="10" max="150" className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                  <label htmlFor="top-font-color" className="block text-sm font-medium text-gray-400 mb-1">Color</label>
                  <input type="color" id="top-font-color" value={topTextStyle.color} onChange={(e) => onTopTextStyleChange({...topTextStyle, color: e.target.value})} className="w-full h-[42px] p-1 bg-gray-700 rounded-md border border-gray-600 cursor-pointer" />
                </div>
              </div>
            </div>
          </div>
           {/* Bottom Text Controls */}
          <div className="p-4 bg-gray-700/50 rounded-lg">
            <h3 className="font-semibold text-md mb-3">Bottom Text</h3>
            <div className="space-y-4">
              <input type="text" value={bottomText} onChange={(e) => onBottomTextChange(e.target.value)} placeholder="Bottom Text" className="w-full p-3 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="bottom-font-family" className="block text-sm font-medium text-gray-400 mb-1">Font</label>
                  <select id="bottom-font-family" value={bottomTextStyle.fontFamily} onChange={(e) => onBottomTextStyleChange({...bottomTextStyle, fontFamily: e.target.value})} className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm">
                    {FONT_FACES.map(font => <option key={font} value={font}>{font}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="bottom-font-size" className="block text-sm font-medium text-gray-400 mb-1">Size</label>
                  <input type="number" id="bottom-font-size" value={bottomTextStyle.fontSize} onChange={(e) => onBottomTextStyleChange({...bottomTextStyle, fontSize: parseInt(e.target.value, 10) || 50})} min="10" max="150" className="w-full p-2 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                  <label htmlFor="bottom-font-color" className="block text-sm font-medium text-gray-400 mb-1">Color</label>
                  <input type="color" id="bottom-font-color" value={bottomTextStyle.color} onChange={(e) => onBottomTextStyleChange({...bottomTextStyle, color: e.target.value})} className="w-full h-[42px] p-1 bg-gray-700 rounded-md border border-gray-600 cursor-pointer" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Step 3: AI Magic */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-pink-500 pb-2">3. AI Magic ✨</h2>
        
        {/* Magic Caption */}
        <div className="bg-gray-900/50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-3">Magic Caption</h3>
          <p className="text-gray-400 text-sm mb-4">Let AI suggest funny captions for your image.</p>
          <button
            onClick={onGenerateCaptions}
            disabled={isGeneratingCaptions}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-wait"
          >
            {isGeneratingCaptions ? <Spinner /> : 'Generate Captions'}
          </button>
          {suggestedCaptions.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="text-gray-300">Suggestions:</h4>
              {suggestedCaptions.map((caption, index) => (
                <button key={index} onClick={() => onTopTextChange(caption)} className="w-full text-left p-2 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors text-sm">
                  "{caption}"
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* AI Image Editor */}
        <div className="bg-gray-900/50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-3">AI Image Editor</h3>
          <p className="text-gray-400 text-sm mb-4">Describe the changes you want to make. Or try a preset:</p>
          <div className="overflow-x-auto pb-2 mb-2">
            <div className="flex flex-nowrap gap-2">
                {presetPrompts.map(({ label, prompt }) => (
                    <button
                    key={label}
                    onClick={() => handlePresetClick(prompt)}
                    disabled={isEditingImage}
                    className="flex-shrink-0 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold py-1 px-3 rounded-full transition-colors duration-200"
                    >
                    {label}
                    </button>
                ))}
            </div>
          </div>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <input
              type="text"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              placeholder="e.g., 'add a birthday hat' or 'make it black and white'"
              className="w-full p-3 bg-gray-700 rounded-md border border-gray-600 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button
              type="submit"
              disabled={isEditingImage}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-wait"
            >
              {isEditingImage ? <Spinner /> : 'Apply Edit'}
            </button>
          </form>
        </div>
      </div>

      {/* Step 4: Download Meme */}
      <div>
        <h2 className="text-xl font-semibold mb-4 border-b-2 border-green-500 pb-2">4. Download Meme</h2>
        <button
          onClick={onDownload}
          disabled={!imageSrc}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 shadow-md flex items-center justify-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Download Meme
        </button>
      </div>
    </div>
  );
};