import { useState } from 'react';
import {
  CAPTURE_CATEGORIES,
  getCategory,
  type CaptureCategory,
} from '../../lib/captureConfig';
import { OverlayShapeGuide } from './OverlayShapeGuide';
import { useCamera } from './useCamera';

interface Props {
  onComplete: (files: File[]) => void;
  onCancel: () => void;
  /**
   * When provided, capture starts directly on this category and the in-flow
   * category picker is skipped. Used by the creation wizard, where the category
   * was already chosen in an earlier step.
   */
  categoryId?: string;
}

/**
 * Full-screen, mobile-first guided capture. The sequence is read entirely from
 * the capture config, so this component never needs to change when categories
 * are added or reordered.
 */
export function GuidedCapture({ onComplete, onCancel, categoryId: preselected }: Props) {
  const [categoryId, setCategoryId] = useState<string | null>(preselected ?? null);
  const [stepIndex, setStepIndex] = useState(0);
  const [captured, setCaptured] = useState<File[]>([]);
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);

  const active = categoryId !== null;
  const { videoRef, status, capture, stop, retry } = useCamera(active);
  const category = categoryId ? getCategory(categoryId) : undefined;

  const startCategory = (cat: CaptureCategory) => {
    setCaptured([]);
    setStepIndex(0);
    setCategoryId(cat.id);
  };

  const takePhoto = async () => {
    if (!category) return;
    const step = category.steps[stepIndex];
    const file = await capture(`${category.id}-${step.id}.jpg`);
    if (file) setShot({ file, url: URL.createObjectURL(file) });
  };

  const retake = () => {
    if (shot) URL.revokeObjectURL(shot.url);
    setShot(null);
  };

  const usePhoto = () => {
    if (!shot || !category) return;
    const next = [...captured, shot.file];
    URL.revokeObjectURL(shot.url);
    setShot(null);
    if (stepIndex + 1 >= category.steps.length) {
      stop();
      onComplete(next); // return to the create page with photos attached
    } else {
      setCaptured(next);
      setStepIndex((i) => i + 1);
    }
  };

  const close = () => {
    stop();
    onCancel();
  };

  // ---- Category selection ----
  if (!category) {
    return (
      <Shell onClose={close} title="Guided photo capture">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-8">
          <h2 className="font-display text-2xl text-white">What are you selling?</h2>
          <p className="mt-1.5 text-sm text-white/60">
            Pick a category and we'll guide you through the right shots.
          </p>
          <div className="mt-6 space-y-3">
            {CAPTURE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => startCategory(cat)}
                className="flex w-full items-center justify-between rounded-lg border border-white/15 bg-white/5 px-4 py-4 text-left transition-colors hover:border-white/40 hover:bg-white/10"
              >
                <span>
                  <span className="block font-display text-lg text-white">{cat.name}</span>
                  <span className="mt-0.5 block text-xs text-white/50">{cat.tagline}</span>
                </span>
                <span className="text-white/40">→</span>
              </button>
            ))}
          </div>
          <button onClick={close} className="mt-6 text-sm text-white/60 underline underline-offset-4">
            Cancel and upload manually instead
          </button>
        </div>
      </Shell>
    );
  }

  const step = category.steps[stepIndex];
  const total = category.steps.length;

  // ---- Permission / capability problems ----
  if (status === 'denied' || status === 'unsupported' || status === 'error') {
    return (
      <Shell onClose={close} title={category.name}>
        <div className="mx-auto flex max-w-sm flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/20 text-2xl">
            📷
          </div>
          <h2 className="font-display text-xl text-white">
            {status === 'unsupported' ? 'Camera not available' : 'Camera access needed'}
          </h2>
          <p className="mt-2 text-sm text-white/60">
            {status === 'denied'
              ? 'Camera permission was blocked. Allow it in your browser settings, or upload photos manually instead.'
              : status === 'unsupported'
                ? "This browser doesn't support in-page camera capture. You can upload photos manually instead."
                : "We couldn't start the camera. You can retry or upload photos manually instead."}
          </p>
          <div className="mt-6 flex w-full flex-col gap-2">
            {status !== 'unsupported' && (
              <button onClick={retry} className="w-full rounded bg-white px-5 py-2.5 text-sm font-medium text-ink">
                Try again
              </button>
            )}
            <button onClick={close} className="w-full rounded border border-white/25 px-5 py-2.5 text-sm text-white">
              Upload manually instead
            </button>
          </div>
        </div>
      </Shell>
    );
  }

  // ---- Live capture ----
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-black text-white">
      {/* Camera / preview layer */}
      <div className="relative flex-1 overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 h-full w-full object-cover"
        />

        {shot ? (
          <img src={shot.url} alt="Captured preview" className="absolute inset-0 h-full w-full bg-black object-contain" />
        ) : (
          <>
            {/* Fixed guide overlay — stays put while the camera is live */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="aspect-square w-[74%] max-w-sm text-white/85 drop-shadow-[0_0_8px_rgba(0,0,0,0.5)]">
                <OverlayShapeGuide shape={step.overlay} flip={step.flip} />
              </div>
            </div>
            {status === 'requesting' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-sm text-white/80">
                Requesting camera…
              </div>
            )}
          </>
        )}

        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent p-4">
          <button onClick={close} aria-label="Close" className="text-2xl leading-none text-white/90">
            ✕
          </button>
          <span className="text-sm font-medium">{category.name}</span>
          <span className="tnum text-sm text-white/70">
            {stepIndex + 1} / {total}
          </span>
        </div>

        {/* Instruction pill */}
        <div className="absolute inset-x-0 top-16 flex justify-center px-4">
          <div className="rounded-full bg-black/55 px-4 py-2 text-center backdrop-blur">
            <span className="text-xs uppercase tracking-wide text-white/60">
              Step {stepIndex + 1} of {total} · {step.title}
            </span>
            <p className="mt-0.5 text-sm font-medium">
              {shot ? 'Looks good?' : step.instruction}
            </p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-black px-6 pb-8 pt-5">
        {/* Progress dots */}
        <div className="mb-5 flex items-center justify-center gap-1.5">
          {category.steps.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                i < stepIndex ? 'w-5 bg-white' : i === stepIndex ? 'w-5 bg-white/90' : 'w-1.5 bg-white/30'
              }`}
            />
          ))}
        </div>

        {shot ? (
          <div className="flex items-center justify-center gap-3">
            <button onClick={retake} className="flex-1 rounded-lg border border-white/25 py-3 text-sm font-medium text-white">
              Retake
            </button>
            <button onClick={usePhoto} className="flex-1 rounded-lg bg-white py-3 text-sm font-medium text-ink">
              {stepIndex + 1 >= total ? 'Use photo & finish' : 'Use photo'}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <button
              onClick={takePhoto}
              disabled={status !== 'ready'}
              aria-label="Take photo"
              className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/40 disabled:opacity-40"
            >
              <span className="h-14 w-14 rounded-full bg-white transition-transform active:scale-90" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Simple dark full-screen shell for non-camera phases. */
function Shell({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  title: string;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-ink text-white">
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <span className="text-sm font-medium">{title}</span>
        <button onClick={onClose} aria-label="Close" className="text-2xl leading-none text-white/90">
          ✕
        </button>
      </div>
      <div className="flex flex-1 flex-col overflow-y-auto">{children}</div>
    </div>
  );
}
