import { useState, type ChangeEvent } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Film,
  ImagePlus,
  Link2,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { DEMO_MODE } from '@/config/demoMode';
import type { PropertyListingFormValues } from '@/features/listing-wizard/listingFormTypes';
import {
  getFallbackCategoryGallery,
  parseVideoUrl,
} from '@/features/listing-wizard/listingValidation';
import {
  extractApiErrorMessage,
  mediaLiveApi,
} from '@/services/dashboardApiService';
import type { MediaImageItem, MediaVideoItem } from '@/types/property';
import { cn } from '@/utils/cn';

interface PropertyMediaUploaderProps {
  values: PropertyListingFormValues;
  errors: Record<string, string>;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

const ACCEPTED_IMG_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_IMG_BYTES = 8 * 1024 * 1024;
const MAX_VID_BYTES = 50 * 1024 * 1024;

export function PropertyMediaUploader({
  values,
  errors,
  onChange,
}: PropertyMediaUploaderProps) {
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [videoTitleInput, setVideoTitleInput] = useState('');
  const [videoError, setVideoError] = useState<string | null>(null);

  const readFileAsUrl = (file: File): Promise<string> =>
    new Promise((resolve) => {
      if (file.size <= 220_000) {
        const reader = new FileReader();
        reader.onload = () => {
          resolve(
            typeof reader.result === 'string'
              ? reader.result
              : URL.createObjectURL(file),
          );
        };
        reader.readAsDataURL(file);
      } else {
        resolve(URL.createObjectURL(file));
      }
    });

  const handleImageFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    setMediaError(null);
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const validFiles: File[] = [];
    for (const file of files) {
      const extOk = /\.(jpe?g|png|webp)$/i.test(file.name);
      if (!ACCEPTED_IMG_TYPES.includes(file.type) && !extOk) {
        setMediaError('Only JPG, PNG, and WEBP images are supported.');
        continue;
      }
      if (file.size > MAX_IMG_BYTES) {
        setMediaError('Each photo must be 8 MB or smaller.');
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    if (!DEMO_MODE) {
      try {
        const uploadedAssets = await Promise.all(
          validFiles.map((file) => mediaLiveApi.uploadFile(file, 'property', 'plots')),
        );
        const hasCoverAlready = values.mediaImages.some((m) => m.isCover);
        const added: MediaImageItem[] = uploadedAssets.map((asset, idx) => ({
          id: asset._id ?? asset.id ?? `img-${Date.now()}-${idx}`,
          url: asset.publicUrl ?? '',
          name: validFiles[idx].name,
          isCover: !hasCoverAlready && idx === 0,
          progress: 100,
        }));
        onChange('mediaImages', [...values.mediaImages, ...added]);
      } catch (err) {
        setMediaError(extractApiErrorMessage(err, 'Unable to upload photos to server.'));
      }
      return;
    }

    const urls = await Promise.all(validFiles.map((file) => readFileAsUrl(file)));
    const hasCoverAlready = values.mediaImages.some((m) => m.isCover);

    const added: MediaImageItem[] = validFiles.map((file, idx) => ({
      id: `img-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      url: urls[idx],
      name: file.name,
      isCover: !hasCoverAlready && idx === 0,
      progress: 65,
    }));

    const combined = [...values.mediaImages, ...added];
    onChange('mediaImages', combined);

    window.setTimeout(() => {
      onChange(
        'mediaImages',
        combined.map((img) => ({ ...img, progress: 100 })),
      );
    }, 350);
  };

  const handleReplaceImage = async (id: string, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    let url: string;
    if (!DEMO_MODE) {
      try {
        const asset = await mediaLiveApi.uploadFile(file, 'property', 'plots');
        url = asset.publicUrl ?? '';
      } catch (err) {
        setMediaError(extractApiErrorMessage(err, 'Unable to replace image.'));
        return;
      }
    } else {
      url = await readFileAsUrl(file);
    }

    onChange(
      'mediaImages',
      values.mediaImages.map((img) =>
        img.id === id ? { ...img, url, name: file.name, progress: 100 } : img,
      ),
    );
  };

  const handleLoadSampleGallery = () => {
    setMediaError(null);
    const gallery = getFallbackCategoryGallery(values.plotCategory);
    const sampleItems: MediaImageItem[] = gallery.slice(0, 3).map((url, idx) => ({
      id: `sample-img-${Date.now()}-${idx}`,
      url,
      name: `${values.plotCategory} Sample Plot ${idx + 1}.jpg`,
      isCover: values.mediaImages.length === 0 && idx === 0,
      progress: 100,
    }));
    onChange('mediaImages', [...values.mediaImages, ...sampleItems]);
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= values.mediaImages.length) return;
    const next = [...values.mediaImages];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    onChange('mediaImages', next);
  };

  const setCoverImage = (id: string) => {
    const chosen = values.mediaImages.find((m) => m.id === id);
    if (!chosen) return;
    const rest = values.mediaImages.filter((m) => m.id !== id).map((m) => ({ ...m, isCover: false }));
    onChange('mediaImages', [{ ...chosen, isCover: true }, ...rest]);
  };

  const deleteImage = (id: string) => {
    const remaining = values.mediaImages.filter((m) => m.id !== id);
    if (remaining.length > 0 && !remaining.some((m) => m.isCover)) {
      remaining[0] = { ...remaining[0], isCover: true };
    }
    onChange('mediaImages', remaining);
  };

  const handleVideoFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setVideoError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const extOk = /\.(mp4|webm|mov)$/i.test(file.name);
    if (!ACCEPTED_VIDEO_TYPES.includes(file.type) && !extOk) {
      setVideoError('Only MP4, WEBM, or MOV video files are supported.');
      return;
    }
    if (file.size > MAX_VID_BYTES) {
      setVideoError('Video file must be 50 MB or smaller.');
      return;
    }

    let url = URL.createObjectURL(file);
    let itemId = `vid-up-${Date.now()}`;

    if (!DEMO_MODE) {
      try {
        const asset = await mediaLiveApi.uploadFile(file, 'property', 'videos');
        url = asset.publicUrl ?? url;
        itemId = asset._id ?? asset.id ?? itemId;
      } catch (err) {
        setVideoError(extractApiErrorMessage(err, 'Unable to upload video file.'));
        return;
      }
    }

    const nextItem: MediaVideoItem = {
      id: itemId,
      source: 'upload',
      url,
      title: file.name,
      progress: 100,
    };
    onChange('mediaVideos', [...values.mediaVideos, nextItem]);
  };

  const handleAddExternalVideo = () => {
    setVideoError(null);
    const parsed = parseVideoUrl(videoUrlInput);
    if (!parsed.source || !parsed.embedUrl) {
      setVideoError(parsed.error ?? 'Invalid video link.');
      return;
    }

    const nextItem: MediaVideoItem = {
      id: `vid-link-${Date.now()}`,
      source: parsed.source,
      url: videoUrlInput.trim(),
      title:
        videoTitleInput.trim() ||
        (parsed.source === 'youtube' ? 'YouTube Plot Walkthrough' : 'Instagram Reel Tour'),
      embedUrl: parsed.embedUrl,
      progress: 100,
    };
    onChange('mediaVideos', [...values.mediaVideos, nextItem]);
    setVideoUrlInput('');
    setVideoTitleInput('');
  };

  const moveVideo = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= values.mediaVideos.length) return;
    const next = [...values.mediaVideos];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    onChange('mediaVideos', next);
  };

  return (
    <div className="space-y-6">
      {/* Property Images Section */}
      <div className="rounded-lg border border-[#E5EAE7] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#18231F]">
              <ImagePlus className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
              <span>
                Plot &amp; Township Photos ({values.mediaImages.length}){' '}
                <span className="text-rose-600">*</span>
              </span>
            </h3>
            <p className="text-xs text-[#6B7771]">
              Upload site photos, road frontage views, or layout plans (JPG/PNG/WEBP, max 8 MB).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadSampleGallery}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-2 text-xs font-semibold text-[#18231F] hover:border-[#08745B]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
              <span>Add Demo Plot Photos</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123C32]">
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload Images</span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(e) => void handleImageFiles(e)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {mediaError && <p className="mt-2 text-xs font-medium text-rose-600">{mediaError}</p>}
        {errors.mediaImages && (
          <p className="mt-2 text-xs font-medium text-rose-600">{errors.mediaImages}</p>
        )}

        {values.mediaImages.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.mediaImages.map((img, idx) => (
              <div
                key={img.id}
                className={cn(
                  'overflow-hidden rounded-lg border bg-[#F5F7F6]',
                  img.isCover ? 'border-[#08745B] ring-1 ring-[#08745B]' : 'border-[#E5EAE7]',
                )}
              >
                <div className="relative aspect-[16/10] bg-slate-100">
                  <ImageWithFallback src={img.url} alt={img.name} />
                  {img.isCover && (
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded bg-[#08745B] px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Star className="h-3 w-3" aria-hidden="true" />
                      Cover Photo
                    </span>
                  )}
                  <span className="absolute top-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                    #{idx + 1}
                  </span>
                </div>

                {img.progress < 100 && (
                  <div className="h-1.5 w-full bg-[#E5EAE7]">
                    <div
                      className="h-full bg-[#08745B] transition-all"
                      style={{ width: `${img.progress}%` }}
                    />
                  </div>
                )}

                <div className="space-y-2 p-2.5 text-xs">
                  <p className="truncate font-medium text-[#18231F]">{img.name}</p>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move photo left"
                        className="cursor-pointer rounded border border-[#E5EAE7] bg-white p-1 text-[#18231F] disabled:opacity-40"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === values.mediaImages.length - 1}
                        aria-label="Move photo right"
                        className="cursor-pointer rounded border border-[#E5EAE7] bg-white p-1 text-[#18231F] disabled:opacity-40"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {!img.isCover && (
                        <button
                          type="button"
                          onClick={() => setCoverImage(img.id)}
                          className="cursor-pointer rounded border border-[#08745B]/40 bg-white px-2 py-1 text-[11px] font-semibold text-[#08745B] hover:bg-[#EBF5F2]"
                        >
                          Set Cover
                        </button>
                      )}
                      <label className="cursor-pointer rounded border border-[#E5EAE7] bg-white px-2 py-1 text-[11px] font-semibold text-[#18231F] hover:border-[#08745B]">
                        Replace
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp"
                          onChange={(e) => void handleReplaceImage(img.id, e)}
                          className="sr-only"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => deleteImage(img.id)}
                        aria-label={`Delete ${img.name}`}
                        className="cursor-pointer rounded border border-rose-200 bg-white p-1 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-md border border-dashed border-[#E5EAE7] bg-[#F5F7F6] px-4 py-8 text-center text-xs text-[#6B7771]">
            Upload plot photos or click &quot;Add Demo Plot Photos&quot; to preview the gallery
            carousel.
          </div>
        )}
      </div>

      {/* Video Upload + YouTube / Instagram URL Embeds */}
      <div className="rounded-lg border border-[#E5EAE7] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#18231F]">
              <Film className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
              <span>Property Video &amp; Social Reels ({values.mediaVideos.length})</span>
            </h3>
            <p className="text-xs text-[#6B7771]">
              Upload an MP4/WEBM walkthrough (demo preview) or embed official YouTube &amp; Instagram
              videos.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-2 text-xs font-semibold text-[#18231F] hover:border-[#08745B]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Upload Video File</span>
            <input
              type="file"
              accept=".mp4,.webm,.mov"
              onChange={handleVideoFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        {/* YouTube / Instagram URL Input */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <div className="relative">
              <Link2
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7771]"
                aria-hidden="true"
              />
              <input
                type="url"
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="Paste YouTube or Instagram Reel URL (https://...)"
                className="w-full rounded-md border border-[#E5EAE7] py-2 pr-3 pl-9 text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm"
              />
            </div>
          </div>
          <div className="sm:col-span-4">
            <input
              type="text"
              value={videoTitleInput}
              onChange={(e) => setVideoTitleInput(e.target.value)}
              placeholder="Video caption (optional)"
              className="w-full rounded-md border border-[#E5EAE7] px-3 py-2 text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleAddExternalVideo}
              className="w-full cursor-pointer rounded-md bg-[#08745B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#123C32]"
            >
              Add Embed
            </button>
          </div>
        </div>

        {videoError && <p className="mt-2 text-xs font-medium text-rose-600">{videoError}</p>}

        {values.mediaVideos.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {values.mediaVideos.map((vid, idx) => (
              <div
                key={vid.id}
                className="overflow-hidden rounded-lg border border-[#E5EAE7] bg-[#F5F7F6]"
              >
                <div className="aspect-video w-full bg-black/90">
                  {vid.source === 'upload' ? (
                    <video src={vid.url} controls className="h-full w-full object-contain" />
                  ) : vid.embedUrl ? (
                    <iframe
                      src={vid.embedUrl}
                      title={vid.title}
                      className="h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-white">
                      {vid.url}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#18231F]">{vid.title}</p>
                    <p className="text-[11px] uppercase text-[#6B7771]">{vid.source}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveVideo(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move video up"
                      className="cursor-pointer rounded border border-[#E5EAE7] bg-white p-1 disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveVideo(idx, 1)}
                      disabled={idx === values.mediaVideos.length - 1}
                      aria-label="Move video down"
                      className="cursor-pointer rounded border border-[#E5EAE7] bg-white p-1 disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange(
                          'mediaVideos',
                          values.mediaVideos.filter((v) => v.id !== vid.id),
                        )
                      }
                      aria-label={`Delete ${vid.title}`}
                      className="cursor-pointer rounded border border-rose-200 bg-white p-1 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
