import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  Palette,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import {
  downloadSvgFile,
  inspectSvg,
  moveSvgLayer,
  recolorSvgToken,
  sanitizeSvg,
  toggleSvgLayer,
  updateSvgText,
} from '../../lib/svgLayers';
import { MediaAsset } from '../../types/cms';
import { ResilientImage } from '../ResilientImage';

interface LayeredSvgStudioProps {
  media: MediaAsset[];
  isAuthorizedAdmin: boolean;
  onSaveMedia: (asset: MediaAsset) => Promise<void>;
  onDeleteMedia: (id: string) => Promise<void>;
  onSetAsSiteLogo: (svgContent: string) => void;
}

export const LayeredSvgStudio: React.FC<LayeredSvgStudioProps> = ({
  media,
  isAuthorizedAdmin,
  onSaveMedia,
  onDeleteMedia,
  onSetAsSiteLogo,
}) => {
  const svgAssets = useMemo(() => media.filter((m) => m.type === 'svg'), [media]);
  const imageAssets = useMemo(() => media.filter((m) => m.type === 'image'), [media]);

  const [selectedSvgId, setSelectedSvgId] = useState<string>(svgAssets[0]?.id || '');
  const activeAsset = useMemo(
    () => svgAssets.find((m) => m.id === selectedSvgId) || svgAssets[0] || null,
    [svgAssets, selectedSvgId]
  );

  const [workingSvg, setWorkingSvg] = useState<string>(
    activeAsset?.svgContent ? sanitizeSvg(activeAsset.svgContent) : ''
  );
  const [svgTitle, setSvgTitle] = useState<string>(activeAsset?.title || 'Custom Layered Graphic');

  // Nano Banana 3 generation controls
  const [aiPrompt, setAiPrompt] = useState(
    'Architectural structural cross-section diagram for a commercial building in deep navy, charcoal, and construction gold'
  );
  const [aiRatio, setAiRatio] = useState<'16:9' | '4:3' | '1:1'>('16:9');
  const [aiMode, setAiMode] = useState<'svg' | 'image'>('svg');
  const [aiLoading, setAiLoading] = useState(false);
  const [studioNotice, setStudioNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const selectAssetForEdit = (asset: MediaAsset) => {
    setSelectedSvgId(asset.id);
    setWorkingSvg(sanitizeSvg(asset.svgContent));
    setSvgTitle(asset.title);
    setStudioNotice(null);
  };

  const inspected = useMemo(() => inspectSvg(workingSvg), [workingSvg]);

  const handleUploadImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStudioNotice(null);

    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = async () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        const clean = sanitizeSvg(raw);
        if (!clean) {
          setStudioNotice({ type: 'err', text: 'Uploaded SVG could not be parsed.' });
          return;
        }
        const newAsset: MediaAsset = {
          id: `svg-${Date.now()}`,
          title: file.name.replace(/\.svg$/i, ''),
          type: 'svg',
          url: '',
          svgContent: clean,
          altText: file.name.replace(/\.svg$/i, ''),
          category: 'Uploaded SVG',
        };
        await onSaveMedia(newAsset);
        selectAssetForEdit(newAsset);
        setStudioNotice({ type: 'ok', text: 'SVG uploaded, sanitized, and added to library.' });
      };
      reader.readAsText(file);
      e.target.value = '';
      return;
    }

    // Resize raster image via canvas so it stays lightweight & under Firestore size limits
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.76);
        if (compressedUrl.length > 240000) {
          setStudioNotice({
            type: 'err',
            text: 'Compressed image still exceeds 240KB. Please choose a smaller image.',
          });
          return;
        }
        const newAsset: MediaAsset = {
          id: `img-${Date.now()}`,
          title: file.name.replace(/\.[^.]+$/, ''),
          type: 'image',
          url: compressedUrl,
          svgContent: '',
          altText: file.name.replace(/\.[^.]+$/, ''),
          category: 'Uploaded Photo',
        };
        await onSaveMedia(newAsset);
        setStudioNotice({ type: 'ok', text: 'Image optimized and saved to Media Library.' });
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleGenerateWithNanoBanana = async () => {
    setStudioNotice(null);
    if (!auth.currentUser) {
      setStudioNotice({
        type: 'err',
        text: 'Sign in with Google above to call server-side Nano Banana 3 generation.',
      });
      return;
    }

    setAiLoading(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const endpoint =
        aiMode === 'svg' ? '/api/media/generate-layered-svg' : '/api/media/generate-image';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          prompt: aiPrompt,
          aspectRatio: aiRatio,
          transparent: false,
        }),
      });

      const rawText = await res.text();
      let data: { error?: string; svg?: string; imageDataUrl?: string } = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }
      if (!res.ok) {
        setStudioNotice({
          type: 'err',
          text:
            data.error ||
            (res.status === 404
              ? 'Server-side AI generation requires the Node.js server; SVG layer editing and uploads still work on static hosting.'
              : 'Nano Banana 3 generation failed.'),
        });
        return;
      }

      if (aiMode === 'svg' && data.svg) {
        const cleanSvg = sanitizeSvg(data.svg);
        const newAsset: MediaAsset = {
          id: `svg-nb3-${Date.now()}`,
          title: aiPrompt.slice(0, 60),
          type: 'svg',
          url: '',
          svgContent: cleanSvg,
          altText: aiPrompt.slice(0, 120),
          category: 'Nano Banana 3 SVG',
        };
        await onSaveMedia(newAsset);
        selectAssetForEdit(newAsset);
        setStudioNotice({
          type: 'ok',
          text: 'Layered SVG generated with Nano Banana 3 and sanitized for layer editing.',
        });
      } else if (aiMode === 'image' && data.imageDataUrl) {
        const newAsset: MediaAsset = {
          id: `img-nb3-${Date.now()}`,
          title: aiPrompt.slice(0, 60),
          type: 'image',
          url: data.imageDataUrl,
          svgContent: '',
          altText: aiPrompt.slice(0, 120),
          category: 'Nano Banana 3 Image',
        };
        await onSaveMedia(newAsset);
        setStudioNotice({
          type: 'ok',
          text: 'Image generated with Nano Banana 3 and saved to Media Library.',
        });
      }
    } catch (err) {
      setStudioNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Network error during generation.',
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveEditedSvg = async () => {
    const clean = sanitizeSvg(workingSvg);
    const id = activeAsset?.id || `svg-${Date.now()}`;
    await onSaveMedia({
      id,
      title: svgTitle.trim() || 'Layered SVG Graphic',
      type: 'svg',
      url: '',
      svgContent: clean,
      altText: svgTitle.trim() || 'Editable layered SVG graphic',
      category: activeAsset?.category || 'Layered SVG',
    });
    setStudioNotice({
      type: 'ok',
      text: isAuthorizedAdmin
        ? 'Layered SVG saved persistently to Firestore.'
        : 'Layered SVG updated in local preview session.',
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Action Bar: Upload & Nano Banana 3 Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0F223D]">
            <Upload className="w-4 h-4 text-[#D99B1E]" />
            <h3 className="text-base font-bold">Upload Media or SVG</h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Upload JPG/PNG photos (auto-compressed for fast loading) or `.svg` vector schematics with layer groups.
          </p>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F223D] text-white text-xs font-semibold cursor-pointer hover:opacity-90">
            <ImagePlus className="w-4 h-4" />
            Choose Image or SVG File
            <input
              type="file"
              accept="image/*,.svg"
              onChange={handleUploadImageFile}
              className="sr-only"
            />
          </label>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#0F223D]">
              <Sparkles className="w-4 h-4 text-[#D99B1E]" />
              <h3 className="text-base font-bold">Nano Banana 3 Asset & Layer Generator</h3>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setAiMode('svg')}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  aiMode === 'svg' ? 'bg-white text-[#0F223D] shadow-sm' : 'text-slate-600'
                }`}
              >
                Layered SVG
              </button>
              <button
                type="button"
                onClick={() => setAiMode('image')}
                className={`px-3 py-1 text-xs font-medium rounded-md ${
                  aiMode === 'image' ? 'bg-white text-[#0F223D] shadow-sm' : 'text-slate-600'
                }`}
              >
                Photo Render
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Describe an architectural diagram, logo crest, or building render..."
              className="flex-1 px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
            />
            <select
              value={aiRatio}
              onChange={(e) => setAiRatio(e.target.value as '16:9' | '4:3' | '1:1')}
              aria-label="Aspect ratio"
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="16:9">16:9</option>
              <option value="4:3">4:3</option>
              <option value="1:1">1:1</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateWithNanoBanana}
              disabled={aiLoading}
              className="px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
              style={{ backgroundColor: '#D99B1E', color: '#0F223D' }}
            >
              {aiLoading ? 'Generating...' : 'Generate'}
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Requires a billing-enabled Gemini API key in Settings &gt; Secrets and Google Sign-In. Built-in layered SVGs below work immediately offline or online.
          </p>
        </div>
      </div>

      {studioNotice && (
        <div
          role="status"
          className={`p-3.5 rounded-lg border text-xs font-medium ${
            studioNotice.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {studioNotice.text}
        </div>
      )}

      {/* Interactive Layered SVG Editor */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-[#0F223D] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#D99B1E]" />
              Interactive Layered SVG Editor
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Toggle and reorder &lt;g&gt; layers, edit &lt;text&gt; copy live, restyle palette colors, and export `.svg`.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeAsset?.id || ''}
              onChange={(e) => {
                const found = svgAssets.find((a) => a.id === e.target.value);
                if (found) selectAssetForEdit(found);
              }}
              aria-label="Select layered SVG asset"
              className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-lg bg-white"
            >
              {svgAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSaveEditedSvg}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#0F223D] text-white hover:opacity-90"
            >
              <Save className="w-3.5 h-3.5" />
              Save SVG
            </button>

            <button
              type="button"
              onClick={() => downloadSvgFile(inspected.sanitizedSvg, svgTitle)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-slate-200 text-[#0F223D] hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export .svg
            </button>

            <button
              type="button"
              onClick={() => {
                onSetAsSiteLogo(inspected.sanitizedSvg);
                setStudioNotice({
                  type: 'ok',
                  text: 'Applied current SVG to Draft Site Header Logo. Click Publish Changes to save live.',
                });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold"
              style={{ backgroundColor: '#D99B1E', color: '#0F223D' }}
            >
              Use as Header Logo
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Sanitized SVG Canvas */}
          <div className="lg:col-span-7 space-y-3">
            <input
              type="text"
              value={svgTitle}
              onChange={(e) => setSvgTitle(e.target.value)}
              aria-label="Graphic Title"
              className="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-lg"
            />
            <div className="border border-slate-200 rounded-xl bg-slate-100 p-4 flex items-center justify-center min-h-[280px] overflow-hidden">
              {inspected.sanitizedSvg ? (
                <div
                  className="w-full max-w-full [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[360px]"
                  dangerouslySetInnerHTML={{ __html: inspected.sanitizedSvg }}
                />
              ) : (
                <p className="text-xs text-slate-500">Select or generate a layered SVG to edit.</p>
              )}
            </div>
          </div>

          {/* Layer Stack, Text Editor, & Color Restyler */}
          <div className="lg:col-span-5 space-y-5">
            {/* <g> Layers */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-[#0F223D] uppercase tracking-wider">
                SVG &lt;g&gt; Layers ({inspected.layers.length})
              </h4>
              {inspected.layers.length === 0 ? (
                <p className="text-xs text-slate-500">No top-level &lt;g&gt; groups found.</p>
              ) : (
                <div className="space-y-2">
                  {inspected.layers.map((layer) => (
                    <div
                      key={`${layer.id}-${layer.index}`}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={() => setWorkingSvg((prev) => toggleSvgLayer(prev, layer.index))}
                          aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                          className="p-1 rounded hover:bg-slate-200 text-[#0F223D]"
                        >
                          {layer.visible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                        <span
                          className={`truncate font-medium ${
                            layer.visible ? 'text-[#0F223D]' : 'text-slate-400 line-through'
                          }`}
                        >
                          {layer.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={layer.index === 0}
                          onClick={() =>
                            setWorkingSvg((prev) => moveSvgLayer(prev, layer.index, 'up'))
                          }
                          aria-label={`Move ${layer.name} down in stack`}
                          className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={layer.index === inspected.layers.length - 1}
                          onClick={() =>
                            setWorkingSvg((prev) => moveSvgLayer(prev, layer.index, 'down'))
                          }
                          aria-label={`Move ${layer.name} up in stack`}
                          className="p-1 rounded hover:bg-slate-200 disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live <text> Editor */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-[#0F223D] flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-[#D99B1E]" />
                Editable &lt;text&gt; Copy ({inspected.texts.length})
              </h4>
              {inspected.texts.length === 0 ? (
                <p className="text-xs text-slate-500">No &lt;text&gt; nodes in this SVG.</p>
              ) : (
                <div className="space-y-2">
                  {inspected.texts.map((t) => (
                    <input
                      key={t.index}
                      type="text"
                      value={t.text}
                      onChange={(e) =>
                        setWorkingSvg((prev) => updateSvgText(prev, t.index, e.target.value))
                      }
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-[#0F223D]"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Palette Restyler */}
            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-[#0F223D] flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#D99B1E]" />
                Color Token Restyler
              </h4>
              <div className="flex flex-wrap gap-2">
                {inspected.palette.map((hex) => (
                  <label
                    key={hex}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-mono-tabular cursor-pointer"
                  >
                    <input
                      type="color"
                      value={hex.length === 7 ? hex : '#0F223D'}
                      onChange={(e) =>
                        setWorkingSvg((prev) => recolorSvgToken(prev, hex, e.target.value))
                      }
                      className="w-5 h-5 border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span>{hex}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Media Library Grid */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-base font-bold text-[#0F223D]">
          Media Library ({imageAssets.length} Photos · {svgAssets.length} Layered SVGs)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {media.map((asset) => (
            <div
              key={asset.id}
              className="border border-slate-200 rounded-lg overflow-hidden flex flex-col bg-white"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden flex items-center justify-center p-2">
                {asset.type === 'svg' ? (
                  <div
                    className="w-full h-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:max-h-full"
                    dangerouslySetInnerHTML={{ __html: sanitizeSvg(asset.svgContent) }}
                  />
                ) : (
                  <ResilientImage
                    src={asset.url}
                    alt={asset.altText}
                    className="w-full h-full object-cover rounded"
                    fallbackTitle={asset.title}
                  />
                )}
              </div>
              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#0F223D] truncate">{asset.title}</p>
                  <p className="text-[11px] text-slate-500">
                    {asset.type.toUpperCase()} · {asset.category}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  {asset.type === 'svg' ? (
                    <button
                      type="button"
                      onClick={() => selectAssetForEdit(asset)}
                      className="text-xs font-semibold text-[#0F223D] hover:underline"
                    >
                      Edit Layers
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(asset.url);
                        setStudioNotice({
                          type: 'ok',
                          text: `Copied media URL for "${asset.title}" to clipboard.`,
                        });
                      }}
                      className="text-xs font-semibold text-[#0F223D] hover:underline"
                    >
                      Copy URL
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteMedia(asset.id)}
                    aria-label={`Delete ${asset.title}`}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
