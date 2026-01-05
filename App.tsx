import React, { useState, useRef, useEffect } from 'react';
import { Upload, Wand2, Download, Share2, Image as ImageIcon, Sparkles, RefreshCcw } from 'lucide-react';
import { Button } from './components/Button';
import { Spinner } from './components/Spinner';
import { Gallery } from './components/Gallery';
import { generateMemeCaption } from './services/geminiService';
import { ToneType } from './types';
import { readFileAsBase64, downloadMeme } from './utils/imageUtils';

function App() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState<ToneType>(ToneType.FUNNY);
  const [context, setContext] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert URL to base64 if selected from gallery (Gemini prefers base64 or storage URI)
  const handleUrlSelection = async (url: string) => {
    try {
      setLoading(true);
      const response = await fetch(url);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setCaption('');
        setError(null);
        setLoading(false);
      };
      reader.readAsDataURL(blob);
    } catch (err) {
      setError("فشل تحميل الصورة من المصدر.");
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      try {
        const base64 = await readFileAsBase64(file);
        setImageSrc(base64);
        setCaption('');
        setError(null);
      } catch (e) {
        setError("حدث خطأ أثناء قراءة الملف");
      }
    }
  };

  const handleGenerate = async () => {
    if (!imageSrc) return;
    
    setLoading(true);
    setError(null);
    try {
      const generatedCaption = await generateMemeCaption(imageSrc, tone, context);
      setCaption(generatedCaption);
    } catch (e: any) {
      setError(e.message || "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (imageSrc) {
      downloadMeme('meme-canvas', `meme-${Date.now()}`);
    }
  };

  const handleShare = async () => {
    if (navigator.share && caption) {
      try {
         await navigator.share({
           title: 'MemeGen AI',
           text: caption,
           url: window.location.href
         });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      alert("المشاركة غير مدعومة في هذا المتصفح أو لا يوجد تعليق.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-primary selection:text-white pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-primary to-secondary rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              صانع الميمات الذكي
            </h1>
          </div>
          <a 
            href="https://github.com" 
            target="_blank" 
            className="hidden sm:block text-slate-400 hover:text-white text-sm"
            rel="noreferrer"
          >
            v1.0.0
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Upload Section */}
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                اختر الصورة
              </h2>
              
              <div 
                className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-primary hover:bg-slate-800 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleFileUpload}
                />
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-300">اضغط لرفع صورة</p>
                <p className="text-xs text-slate-500 mt-1">PNG, JPG (Max 5MB)</p>
              </div>

              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">أو اختر من القوالب الجاهزة:</p>
                <Gallery onSelect={handleUrlSelection} />
              </div>
            </div>

            {/* AI Controls */}
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-secondary" />
                إعدادات الذكاء الاصطناعي
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">نوع الكوميديا</label>
                  <select 
                    value={tone}
                    onChange={(e) => setTone(e.target.value as ToneType)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 focus:ring-2 focus:ring-primary outline-none"
                  >
                    {Object.values(ToneType).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-slate-400 mb-1">سياق إضافي (اختياري)</label>
                  <textarea 
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="مثال: عن الامتحانات، الشغل، الزواج..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 h-24 resize-none focus:ring-2 focus:ring-primary outline-none text-sm"
                  />
                </div>

                <Button 
                  onClick={handleGenerate} 
                  className="w-full"
                  disabled={!imageSrc}
                  isLoading={loading}
                >
                  <Sparkles className="w-5 h-5" />
                  توليد التعليق
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-8">
            <div className="bg-slate-800/50 rounded-2xl border border-slate-700 p-1 lg:p-6 min-h-[500px] flex flex-col">
              
              {/* Toolbar */}
              <div className="flex justify-between items-center mb-4 px-2">
                <h2 className="text-lg font-bold">المعاينة</h2>
                <div className="flex gap-2">
                  <Button variant="ghost" className="p-2" onClick={() => {setImageSrc(null); setCaption('')}} disabled={!imageSrc}>
                    <RefreshCcw className="w-5 h-5" />
                  </Button>
                  <Button variant="secondary" className="px-4 py-2 text-sm" onClick={handleShare} disabled={!imageSrc}>
                    <Share2 className="w-4 h-4 ml-2" />
                    مشاركة
                  </Button>
                  <Button variant="primary" className="px-4 py-2 text-sm" onClick={handleDownload} disabled={!imageSrc}>
                    <Download className="w-4 h-4 ml-2" />
                    حفظ الصورة
                  </Button>
                </div>
              </div>

              {/* Canvas Area */}
              <div className="flex-1 bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center relative border border-slate-800 shadow-inner p-4">
                {!imageSrc ? (
                  <div className="text-center text-slate-500">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>قم برفع صورة للبدء</p>
                  </div>
                ) : (
                  <div id="meme-canvas" className="relative max-w-full inline-block shadow-2xl">
                    <img 
                      src={imageSrc} 
                      alt="Meme Source" 
                      className="max-h-[600px] max-w-full rounded-sm object-contain" 
                    />
                    
                    {loading && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-10">
                        <Spinner />
                      </div>
                    )}

                    {/* Caption Overlay */}
                    {caption && !loading && (
                      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-8 text-center w-full bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-12 pb-6">
                        <p 
                          data-caption
                          className="text-white font-extrabold text-2xl sm:text-3xl md:text-4xl leading-tight drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] stroke-black"
                          style={{ 
                            textShadow: '2px 2px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000'
                          }}
                        >
                          {caption}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
                  {error}
                </div>
              )}

              {/* Instructions if empty */}
              {caption && !loading && (
                <div className="mt-4 text-center text-slate-400 text-sm animate-fade-in">
                  ✨ تم توليد التعليق بنجاح! يمكنك الآن حفظ الصورة أو مشاركتها.
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
