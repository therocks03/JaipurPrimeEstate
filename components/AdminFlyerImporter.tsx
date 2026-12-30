'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  ImageIcon,
  Loader2,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';

interface HeroCrop {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

interface ParseResponse {
  fields: {
    name: string;
    slug: string;
    location: string;
    price: string;
    plot_size: string;
    tag: string;
    rera_number: string;
    road_width: string;
    possession: string;
    type: string;
    map_url: string;
    amenities: string[];
    description: string;
  };
  hero_crop: HeroCrop | null;
  filled_fields: string[];
  missing_fields: string[];
  warnings: string[];
  source_type: 'image' | 'pdf';
}

export interface AppliedFlyerData {
  name: string;
  slug: string;
  location: string;
  price: string;
  plot_size: string;
  tag: string;
  rera_number: string;
  road_width: string;
  possession: string;
  type: string;
  map_url: string;
  amenities: string[];
  description: string;
  image_url: string;
  extra_images: string[];
  filled_fields: string[];
  missing_fields: string[];
  warnings: string[];
  source_type: 'image' | 'pdf';
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

function canvasToFile(canvas: HTMLCanvasElement, name: string, quality = 0.88): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export processed image.'));
          return;
        }
        resolve(new File([blob], name, { type: 'image/jpeg' }));
      },
      'image/jpeg',
      quality
    );
  });
}

async function prepareImageForUpload(file: File, maxDim = 1600): Promise<File> {
  if (file.type === 'application/pdf') return file;
  if (file.size <= 1.8 * 1024 * 1024) return file;

  const url = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(url);
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'flyer';
    return await canvasToFile(canvas, `${baseName}.jpg`, 0.84);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function cropHeroFromFlyer(file: File, crop: HeroCrop): Promise<File | null> {
  if (file.type === 'application/pdf') return null;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(url);
    const sx = Math.round((crop.xmin / 1000) * img.naturalWidth);
    const sy = Math.round((crop.ymin / 1000) * img.naturalHeight);
    const sw = Math.max(1, Math.round(((crop.xmax - crop.xmin) / 1000) * img.naturalWidth));
    const sh = Math.max(1, Math.round(((crop.ymax - crop.ymin) / 1000) * img.naturalHeight));

    const maxOut = 1400;
    const scale = Math.min(1, maxOut / Math.max(sw, sh));
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = dh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, dw, dh);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'flyer';
    return await canvasToFile(canvas, `${baseName}-cover.jpg`, 0.9);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function AdminFlyerImporter({
  onApply,
  uploadFile,
}: {
  onApply: (data: AppliedFlyerData) => void;
  uploadFile: (file: File) => Promise<string>;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [fullPreviewUrl, setFullPreviewUrl] = useState('');
  const [cropPreviewUrl, setCropPreviewUrl] = useState('');
  const [coverChoice, setCoverChoice] = useState<'crop' | 'full'>('full');

  const [parsing, setParsing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ParseResponse | null>(null);
  const [appliedBanner, setAppliedBanner] = useState<{
    filled: string[];
    missing: string[];
    warnings: string[];
  } | null>(null);

  useEffect(() => {
    return () => {
      if (fullPreviewUrl) URL.revokeObjectURL(fullPreviewUrl);
    };
  }, [fullPreviewUrl]);

  useEffect(() => {
    return () => {
      if (cropPreviewUrl) URL.revokeObjectURL(cropPreviewUrl);
    };
  }, [cropPreviewUrl]);

  const resetAll = () => {
    setSourceFile(null);
    setCroppedFile(null);
    setFullPreviewUrl('');
    setCropPreviewUrl('');
    setCoverChoice('full');
    setResult(null);
    setError('');
    setAppliedBanner(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleFilePicked = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Please select a JPG, PNG, WebP image, or a PDF pamphlet.');
      return;
    }

    setError('');
    setAppliedBanner(null);
    setResult(null);
    setCroppedFile(null);
    setCropPreviewUrl('');
    setParsing(true);

    try {
      const prepared = await prepareImageForUpload(file);
      if (prepared.size > 4 * 1024 * 1024) {
        throw new Error(
          'This file is still over 4 MB. Please compress the PDF or upload a screenshot/photo of the flyer.'
        );
      }

      setSourceFile(prepared);
      setFullPreviewUrl(file.type === 'application/pdf' ? '' : URL.createObjectURL(prepared));

      const body = new FormData();
      body.append('file', prepared);

      const res = await fetch('/api/admin/parse-flyer', {
        method: 'POST',
        body,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `Parser failed with HTTP ${res.status}.`);
      }

      const parsed = json as ParseResponse;
      setResult(parsed);

      if (parsed.source_type === 'image' && parsed.hero_crop) {
        const crop = await cropHeroFromFlyer(prepared, parsed.hero_crop);
        if (crop) {
          setCroppedFile(crop);
          setCropPreviewUrl(URL.createObjectURL(crop));
          setCoverChoice('crop');
        } else {
          setCoverChoice('full');
        }
      } else {
        setCoverChoice('full');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read this flyer.');
    } finally {
      setParsing(false);
    }
  };

  const handleApply = async (skipImageUpload = false) => {
    if (!result) return;
    setError('');
    setApplying(true);

    try {
      let imageUrl = '';
      const extraImages: string[] = [];

      if (!skipImageUpload && result.source_type === 'image' && sourceFile) {
        if (coverChoice === 'crop' && croppedFile) {
          const [uploadedCrop, uploadedFull] = await Promise.all([
            uploadFile(croppedFile),
            uploadFile(sourceFile),
          ]);
          imageUrl = uploadedCrop;
          if (uploadedFull) extraImages.push(uploadedFull);
        } else {
          imageUrl = await uploadFile(sourceFile);
        }
      }

      const missingWithCover = [...result.missing_fields];
      if (!imageUrl) {
        missingWithCover.unshift(
          result.source_type === 'pdf'
            ? 'Cover Image (upload a JPG/PNG photo)'
            : 'Cover Image'
        );
      }
      const filledWithCover = imageUrl
        ? ['Cover Image', ...result.filled_fields]
        : [...result.filled_fields];

      onApply({
        ...result.fields,
        image_url: imageUrl,
        extra_images: extraImages,
        filled_fields: filledWithCover,
        missing_fields: missingWithCover,
        warnings: result.warnings,
        source_type: result.source_type,
      });

      setAppliedBanner({
        filled: filledWithCover,
        missing: missingWithCover,
        warnings: result.warnings,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? `Image upload failed: ${err.message}. You can retry or click "Fill Text Only".`
          : 'Image upload failed. You can retry or click "Fill Text Only".'
      );
    } finally {
      setApplying(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#D4AF37]/50 bg-[#FAF8F4] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7418]">
            <Sparkles className="w-3.5 h-3.5" />
            AI Flyer Auto-Fill
          </p>
          <p className="text-xs text-slate-600">
            Upload a project pamphlet or flyer (JPG, PNG, WebP, or PDF up to 4 MB). AI extracts
            name, area, size, price, amenities &amp; cover photo, fills the form below, and lists
            what still needs your review before publishing.
          </p>
        </div>

        {(sourceFile || result || appliedBanner) && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Upload Drop Button */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          onChange={(e) => void handleFilePicked(e.target.files?.[0])}
        />
        <button
          type="button"
          disabled={parsing || applying}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#D4AF37]/70 text-xs font-semibold text-slate-900 hover:bg-[#D4AF37]/15 transition disabled:opacity-60"
        >
          {parsing ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#9A7418]" />
          ) : (
            <Upload className="w-4 h-4 text-[#9A7418]" />
          )}
          {parsing ? 'Reading flyer with AI...' : 'Upload Pamphlet / Flyer'}
        </button>

        {sourceFile && !parsing && (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            {sourceFile.type === 'application/pdf' ? (
              <FileText className="w-3.5 h-3.5 text-[#9A7418]" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#9A7418]" />
            )}
            {sourceFile.name} ({Math.round(sourceFile.size / 1024)} KB)
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 space-y-2">
          <p>{error}</p>
          {result && !applying && (
            <button
              type="button"
              onClick={() => void handleApply(true)}
              className="font-semibold underline hover:text-rose-950"
            >
              Fill Text Only (upload cover image manually)
            </button>
          )}
        </div>
      )}

      {/* Preview & Selection Before Applying */}
      {result && !appliedBanner && (
        <div className="rounded-xl border border-stone-200 bg-white p-4 space-y-4">
          {/* Image Choice (Crop vs Full Flyer) */}
          {result.source_type === 'image' && fullPreviewUrl && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Choose cover image for the listing card:
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {cropPreviewUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverChoice('crop')}
                    className={`rounded-xl border p-2 text-left transition ${
                      coverChoice === 'crop'
                        ? 'border-[#D4AF37] bg-[#D4AF37]/10 ring-1 ring-[#D4AF37]'
                        : 'border-stone-200 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <img
                      src={cropPreviewUrl}
                      alt="Cropped project photo preview"
                      className="w-full h-36 object-cover rounded-lg border border-stone-200"
                    />
                    <p className="text-[11px] font-semibold text-slate-900 mt-1.5">
                      Use Cropped Photo (recommended)
                    </p>
                    <p className="text-[10px] text-slate-600">
                      Full pamphlet will also be saved in extra gallery photos.
                    </p>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setCoverChoice('full')}
                  className={`rounded-xl border p-2 text-left transition ${
                    coverChoice === 'full'
                      ? 'border-[#D4AF37] bg-[#D4AF37]/10 ring-1 ring-[#D4AF37]'
                      : 'border-stone-200 hover:border-[#D4AF37]/50'
                  }`}
                >
                  <img
                    src={fullPreviewUrl}
                    alt="Full flyer preview"
                    className="w-full h-36 object-contain bg-stone-50 rounded-lg border border-stone-200"
                  />
                  <p className="text-[11px] font-semibold text-slate-900 mt-1.5">
                    Use Full Flyer as Cover
                  </p>
                  <p className="text-[10px] text-slate-600">
                    Uploads the entire pamphlet directly to Supabase Storage.
                  </p>
                </button>
              </div>
            </div>
          )}

          {result.source_type === 'pdf' && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              PDF text extracted. No cover image is pulled from PDFs automatically—please upload a
              JPG/PNG cover photo in the Image field below before publishing.
            </div>
          )}

          {/* Extracted Summary Preview */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            {[
              ['Name', result.fields.name],
              ['Area', result.fields.location],
              ['Price', result.fields.price],
              ['Size', result.fields.plot_size],
            ].map(([label, val]) => (
              <div key={label} className="rounded-lg border border-stone-200 bg-[#FAF8F4] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  {label}
                </p>
                <p className="text-slate-900 font-medium truncate mt-0.5">
                  {val || 'Not detected'}
                </p>
              </div>
            ))}
          </div>

          {/* Filled vs Missing Chips */}
          <div className="space-y-2">
            {result.filled_fields.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 mr-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Grabbed:
                </span>
                {result.filled_fields.map((f) => (
                  <span
                    key={f}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}

            {result.missing_fields.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 mr-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Fill after applying:
                </span>
                {result.missing_fields.map((f) => (
                  <span
                    key={f}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900"
                  >
                    {f}
                  </span>
                ))}
              </div>
            )}

            {result.warnings.length > 0 && (
              <ul className="text-[11px] text-amber-900 bg-amber-50/70 border border-amber-200 rounded-lg px-3 py-2 space-y-0.5 list-disc list-inside">
                {result.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={applying}
              onClick={() => void handleApply(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-xs font-semibold hover:brightness-105 transition disabled:opacity-60"
            >
              {applying ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {applying ? 'Uploading image & filling form...' : 'Fill Property Form & Review'}
            </button>
            <p className="text-[11px] text-slate-500">
              Double-check price digits and JDA/RERA numbers before clicking Publish.
            </p>
          </div>
        </div>
      )}

      {/* Post-Apply Checklist Asking Admin to Fill Remaining Details & Publish */}
      {appliedBanner && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-3.5 space-y-2">
          <p className="text-xs font-semibold text-emerald-900">
            Form auto-filled! Please verify the numbers below
            {appliedBanner.missing.length > 0
              ? ', complete the remaining blank fields'
              : ''}
            , then click your Publish / Save Property button.
          </p>
          {appliedBanner.missing.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {appliedBanner.missing.map((m) => (
                <span
                  key={m}
                  className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-medium"
                >
                  Needs input: {m}
                </span>
              ))}
            </div>
          )}
          {appliedBanner.warnings.length > 0 && (
            <ul className="text-[11px] text-amber-900 list-disc list-inside space-y-0.5">
              {appliedBanner.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}