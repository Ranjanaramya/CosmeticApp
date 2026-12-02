'use client';

import React, { useState } from 'react';
import { X, Sparkles, Camera, Upload, Loader2, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { Product } from '@/types/product';

interface SkinScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export function SkinScanModal({ isOpen, onClose, products, onSelectProduct }: SkinScanModalProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    skinType: string;
    hydrationScore: number;
    textureScore: number;
    glowScore: number;
    primaryConcerns: string[];
    summary: string;
    recommendedProductIds: string[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMimeType(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // remove data url prefix (e.g. data:image/jpeg;base64,)
      const base64 = result.split(',')[1];
      setSelectedImage(base64);
      setAnalysisResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleRunScan = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: selectedImage, mimeType }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze skin image');
      }

      setAnalysisResult(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Skin scan failed. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const recommendedProducts = products.filter((p) =>
    analysisResult?.recommendedProductIds?.includes(p.id)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative z-10 w-full max-w-xl bg-[#1A1318] border border-pink-500/40 rounded-3xl overflow-hidden p-6 sm:p-8 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-white/50 hover:text-white rounded-full hover:bg-white/10 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif-luxury text-2xl font-medium text-white">AI Skin Analysis</h2>
            <p className="text-xs text-pink-300">Powered by Skinora Gemini Vision</p>
          </div>
        </div>

        {!analysisResult ? (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-white/20 rounded-2xl p-8 text-center bg-white/5 hover:border-pink-500/50 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="skin-upload"
              />
              <label
                htmlFor="skin-upload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-3"
              >
                <div className="w-14 h-14 rounded-full bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400">
                  <Camera className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Upload or Capture a Selfie</p>
                  <p className="text-xs text-white/50 mt-1">PNG, JPG or WEBP up to 10MB</p>
                </div>
              </label>
            </div>

            {selectedImage && (
              <div className="space-y-4">
                <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/20 bg-black/40">
                  <img
                    src={`data:${mimeType};base64,${selectedImage}`}
                    alt="Uploaded Skin"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => void handleRunScan()}
                  className="w-full py-4 rounded-full bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-semibold uppercase tracking-wider hover:opacity-95 disabled:opacity-50 transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Analyzing Skin Biometrics...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Run AI Skin Scan Now</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {error && <p className="text-xs text-red-400 text-center">{error}</p>}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 rounded-2xl bg-pink-500/10 border border-pink-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-pink-300 font-semibold">
                  Detected Skin Type:
                </span>
                <span className="text-xs font-bold text-white px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/30">
                  {analysisResult.skinType}
                </span>
              </div>
              <p className="text-xs text-white/80 leading-relaxed">{analysisResult.summary}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-lg font-bold text-pink-400 tabular-nums">
                  {analysisResult.hydrationScore}%
                </div>
                <div className="text-[10px] text-white/50 uppercase mt-0.5">Hydration</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-lg font-bold text-pink-400 tabular-nums">
                  {analysisResult.textureScore}%
                </div>
                <div className="text-[10px] text-white/50 uppercase mt-0.5">Texture</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                <div className="text-lg font-bold text-pink-400 tabular-nums">
                  {analysisResult.glowScore}%
                </div>
                <div className="text-[10px] text-white/50 uppercase mt-0.5">Glow Index</div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">
                Bespoke Recommendations
              </h3>
              <div className="space-y-3">
                {recommendedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:border-pink-500/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-12 rounded-lg object-cover bg-white/10"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="font-serif-luxury text-sm font-medium text-white">{p.name}</h4>
                        <span className="text-xs font-semibold text-pink-400">${p.price}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(p);
                      }}
                      className="px-4 py-2 rounded-full bg-pink-600 text-white text-xs font-semibold uppercase tracking-wider hover:bg-pink-500 transition-colors shadow-sm flex items-center gap-1.5"
                    >
                      <span>View</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAnalysisResult(null)}
              className="w-full py-3 rounded-full bg-white/10 text-white text-xs font-semibold uppercase tracking-wider hover:bg-white/15 transition-colors"
            >
              Scan Another Photo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
