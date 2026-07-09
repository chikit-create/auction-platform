import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionApi, apiError } from '../api/client';
import { ErrorNote, Spinner } from '../components/ui';
import { GuidedCapture } from '../components/capture/GuidedCapture';
import { CAPTURE_CATEGORIES, getCategory } from '../lib/captureConfig';
import { formatDate, formatPrice } from '../lib/format';

type Duration = '1d' | '3d' | '5d' | '7d' | '14d' | 'custom';

const DAY_MS = 24 * 60 * 60 * 1000;
const DURATION_DAYS: Record<Exclude<Duration, 'custom'>, number> = {
  '1d': 1, '3d': 3, '5d': 5, '7d': 7, '14d': 14,
};

const DURATION_OPTIONS: { value: Duration; label: string }[] = [
  { value: '1d', label: '1 day' },
  { value: '3d', label: '3 days' },
  { value: '5d', label: '5 days' },
  { value: '7d', label: '7 days' },
  { value: '14d', label: '14 days' },
  { value: 'custom', label: 'Custom' },
];

const CONDITION_OPTIONS = ['Brand new', 'Like new', 'Excellent', 'Very good', 'Good', 'Fair'];

const STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Settings' },
  { id: 3, label: 'Photos' },
  { id: 4, label: 'Details' },
  { id: 5, label: 'Review' },
] as const;

export function CreateAuctionPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  // Step 1 — category
  const [categoryId, setCategoryId] = useState<string | null>(null);
  // Step 2 — auction settings
  const [auctionType] = useState<'public'>('public'); // sealed mode reserved for later
  const [duration, setDuration] = useState<Duration>('3d');
  const [customEnd, setCustomEnd] = useState('');
  // Step 3 — photos
  const [files, setFiles] = useState<File[]>([]);
  const [captureOpen, setCaptureOpen] = useState(false);
  // Step 4 — product information
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  // Publish
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const category = categoryId ? getCategory(categoryId) : undefined;
  const previews = files.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }));

  // ---- validation gates ----
  const canLeave = (s: number): boolean => {
    if (s === 1) return !!categoryId;
    if (s === 2) return duration !== 'custom' || !!customEnd;
    if (s === 4) return title.trim().length > 0 && Number(startingPrice) > 0;
    return true; // step 3 (photos optional), step 5
  };

  const goNext = () => {
    if (step < 5 && canLeave(step)) setStep(step + 1);
  };
  const goBack = () => step > 1 && setStep(step - 1);

  // ---- images ----
  const onFiles = (list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => [...prev, ...Array.from(list)].slice(0, 8));
  };
  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));
  const onCaptureComplete = (captured: File[]) => {
    setFiles((prev) => [...prev, ...captured].slice(0, 8));
    setCaptureOpen(false);
  };

  // ---- end-time preview ----
  const endsPreview = (): number | null => {
    if (duration === 'custom') {
      const t = new Date(customEnd).getTime();
      return Number.isNaN(t) ? null : t;
    }
    return Date.now() + DURATION_DAYS[duration] * DAY_MS;
  };

  const durationLabel = DURATION_OPTIONS.find((d) => d.value === duration)?.label ?? '';

  // ---- publish ----
  const publish = async () => {
    setError('');
    setBusy(true);
    try {
      const form = new FormData();
      form.append('title', title);
      form.append('description', description);
      if (condition) form.append('condition', condition);
      form.append('startingPrice', startingPrice);
      form.append('duration', duration);
      if (duration === 'custom') {
        form.append('endsAt', String(new Date(customEnd).getTime()));
      }
      files.forEach((f) => form.append('images', f));
      const auction = await auctionApi.create(form);
      navigate(`/auctions/${auction.id}`);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page max-w-2xl py-8 sm:py-12">
      <p className="eyebrow">Sell an item · Step {step} of 5</p>
      <h1 className="mt-2 font-display text-3xl text-ink">List a new lot</h1>

      {/* Stepper */}
      <ol className="mt-6 flex items-center">
        {STEPS.map((s, i) => {
          const done = s.id < step;
          const current = s.id === step;
          const clickable = s.id <= step;
          return (
            <li key={s.id} className="flex flex-1 items-center last:flex-none">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && setStep(s.id)}
                className={`flex items-center gap-2 ${clickable ? '' : 'cursor-default'}`}
              >
                <span
                  className={`tnum flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm ${
                    done
                      ? 'border-accent bg-accent text-bone'
                      : current
                        ? 'border-ink text-ink'
                        : 'border-line text-muted'
                  }`}
                >
                  {done ? '✓' : s.id}
                </span>
                <span className={`hidden text-sm sm:inline ${current ? 'text-ink' : 'text-muted'}`}>
                  {s.label}
                </span>
              </button>
              {i < STEPS.length - 1 && <span className="mx-2 h-px flex-1 bg-line" />}
            </li>
          );
        })}
      </ol>

      <div className="mt-8">
        {error && step === 5 && <div className="mb-4"><ErrorNote message={error} /></div>}

        {/* STEP 1 — CATEGORY */}
        {step === 1 && (
          <section>
            <h2 className="font-display text-xl text-ink">Choose a product category</h2>
            <p className="mt-1 text-sm text-muted">
              This sets the guided photo sequence you'll use in step 3.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {CAPTURE_CATEGORIES.map((cat) => {
                const selected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    aria-pressed={selected}
                    className={`rounded-lg border p-4 text-left transition-colors ${
                      selected ? 'border-ink bg-ink text-bone' : 'border-line bg-surface hover:border-ink'
                    }`}
                  >
                    <span className="block font-display text-lg">{cat.name}</span>
                    <span className={`mt-1 block text-xs ${selected ? 'text-bone/70' : 'text-muted'}`}>
                      {cat.steps.length} guided shots
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 2 — AUCTION SETTINGS */}
        {step === 2 && (
          <section className="space-y-6">
            <h2 className="font-display text-xl text-ink">Auction settings</h2>

            <div>
              <span className="label">Auction type</span>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded border border-ink bg-ink px-4 py-3 text-sm text-bone">
                  <span className="block font-medium">Public</span>
                  <span className="block text-xs text-bone/70">Bids are visible to everyone</span>
                </div>
                <div className="rounded border border-line bg-surface px-4 py-3 text-sm text-muted">
                  <span className="block font-medium">Sealed</span>
                  <span className="block text-xs">Coming soon</span>
                </div>
              </div>
            </div>

            <div>
              <span className="label">Duration</span>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setDuration(opt.value)}
                    className={`rounded border px-3 py-2.5 text-sm transition-colors ${
                      duration === opt.value
                        ? 'border-ink bg-ink text-bone'
                        : 'border-line bg-surface text-ink hover:border-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {duration === 'custom' && (
                <input
                  className="input mt-3"
                  type="datetime-local"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  required
                />
              )}
              {endsPreview() && (
                <p className="mt-2 text-xs text-muted">Ends {formatDate(endsPreview()!)}</p>
              )}
            </div>
          </section>
        )}

        {/* STEP 3 — GUIDED CAPTURE */}
        {step === 3 && (
          <section>
            <h2 className="font-display text-xl text-ink">Guided photo capture</h2>
            <p className="mt-1 text-sm text-muted">
              Guided sequence for <span className="text-ink">{category?.name}</span>:{' '}
              {category?.steps.map((s) => s.title).join(' · ')}
            </p>

            <button
              type="button"
              onClick={() => setCaptureOpen(true)}
              className="mt-4 flex w-full items-center gap-3 rounded-lg border border-ink bg-ink px-4 py-3.5 text-left text-bone transition-colors hover:bg-ink/90"
            >
              <span className="text-xl">📷</span>
              <span className="flex-1">
                <span className="block text-sm font-medium">Start guided capture</span>
                <span className="block text-xs text-bone/70">Step-by-step angles · best on mobile</span>
              </span>
              <span className="text-bone/60">→</span>
            </button>

            <div className="my-3 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-line" />
              or upload manually
              <span className="h-px flex-1 bg-line" />
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface px-4 py-6 text-center hover:border-ink">
              <span className="text-sm text-ink">Click to upload images</span>
              <span className="mt-1 text-xs text-muted">JPEG, PNG, WEBP or GIF · up to 8</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
            </label>

            {previews.length > 0 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {previews.map((p, i) => (
                  <div key={p.url} className="group relative aspect-square overflow-hidden rounded border border-line">
                    <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label="Remove photo"
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-xs text-bone opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-2 text-xs text-muted">{previews.length} of 8 photos added</p>
          </section>
        )}

        {/* STEP 4 — PRODUCT INFORMATION */}
        {step === 4 && (
          <section className="space-y-6">
            <h2 className="font-display text-xl text-ink">Product information</h2>

            <div>
              <label className="label" htmlFor="title">Product title</label>
              <input id="title" className="input" value={title} maxLength={140}
                onChange={(e) => setTitle(e.target.value)} required
                placeholder="e.g. Rolex Submariner Date — 2021" />
            </div>

            <div>
              <label className="label" htmlFor="description">Description</label>
              <textarea id="description" className="input min-h-28 resize-y" value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provenance, what's included…" />
            </div>

            <div>
              <label className="label" htmlFor="condition">Condition</label>
              <select id="condition" className="input" value={condition}
                onChange={(e) => setCondition(e.target.value)}>
                <option value="">Select condition (optional)</option>
                {CONDITION_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="price">Starting price (USD)</label>
              <input id="price" className="input tnum font-mono" type="number" min="1" step="1"
                value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)}
                required placeholder="1000" />
            </div>
          </section>
        )}

        {/* STEP 5 — REVIEW & PUBLISH */}
        {step === 5 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl text-ink">Review &amp; publish</h2>

            <ReviewRow title="Category" onEdit={() => setStep(1)}>
              {category?.name ?? '—'}
            </ReviewRow>

            <ReviewRow title="Auction settings" onEdit={() => setStep(2)}>
              <div className="space-y-0.5">
                <div>Type: <span className="capitalize">{auctionType}</span></div>
                <div>Duration: {durationLabel}</div>
                {endsPreview() && <div className="text-muted">Ends {formatDate(endsPreview()!)}</div>}
              </div>
            </ReviewRow>

            <ReviewRow title={`Photos (${files.length})`} onEdit={() => setStep(3)}>
              {files.length === 0 ? (
                <span className="text-muted">No photos added</span>
              ) : (
                <div className="grid grid-cols-5 gap-2">
                  {previews.map((p) => (
                    <div key={p.url} className="aspect-square overflow-hidden rounded border border-line">
                      <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </ReviewRow>

            <ReviewRow title="Product information" onEdit={() => setStep(4)}>
              <div className="space-y-0.5">
                <div className="font-medium text-ink">{title || '—'}</div>
                {condition && <div>Condition: {condition}</div>}
                <div>Starting price: <span className="tnum font-mono">{startingPrice ? formatPrice(Number(startingPrice)) : '—'}</span></div>
                {description && <div className="whitespace-pre-line text-muted">{description}</div>}
              </div>
            </ReviewRow>

            <button onClick={publish} disabled={busy} className="btn-primary w-full">
              {busy ? <Spinner /> : 'Publish auction'}
            </button>
          </section>
        )}
      </div>

      {/* Wizard navigation */}
      {step < 5 && (
        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <button type="button" onClick={goBack} disabled={step === 1} className="btn-outline disabled:opacity-40">
            Back
          </button>
          <button type="button" onClick={goNext} disabled={!canLeave(step)} className="btn-dark disabled:opacity-40">
            Continue
          </button>
        </div>
      )}
      {step === 5 && (
        <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
          <button type="button" onClick={goBack} className="btn-outline">Back</button>
        </div>
      )}

      {captureOpen && category && (
        <GuidedCapture
          categoryId={category.id}
          onComplete={onCaptureComplete}
          onCancel={() => setCaptureOpen(false)}
        />
      )}
    </div>
  );
}

function ReviewRow({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="eyebrow">{title}</span>
        <button type="button" onClick={onEdit} className="text-xs text-accent hover:underline">
          Edit
        </button>
      </div>
      <div className="text-sm text-ink">{children}</div>
    </div>
  );
}
