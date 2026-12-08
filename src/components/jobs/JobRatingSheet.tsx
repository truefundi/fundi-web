'use client';

import { useEffect, useMemo, useState } from 'react';
import { Star, X } from 'lucide-react';
import type { RatingCriterionItem } from '@/lib/api/endpoints/ratings';
import { cn } from '@/lib/utils';

export type RatingCriterionKey =
  | 'quality'
  | 'professionalism'
  | 'arrival'
  | 'communication'
  | 'value';

export type RatingTargetRole = 'technician' | 'customer';

export interface JobRatingSubmission {
  overall: number;
  quality: number;
  professionalism: number;
  arrival: number;
  communication: number;
  value: number;
  comment: string;
  targetRole: RatingTargetRole;
}

const FALLBACK_ITEMS: RatingCriterionItem[] = [
  { id: 'quality', key: 'quality', name: 'Quality of work' },
  { id: 'professionalism', key: 'professionalism', name: 'Professionalism' },
  { id: 'arrival', key: 'arrival', name: 'Punctuality' },
  { id: 'communication', key: 'communication', name: 'Communication' },
  { id: 'value', key: 'value', name: 'Value for money' },
];

function clampScore(value: number): number {
  return Math.min(5, Math.max(1, Math.round(value)));
}

function resolveCriterionKey(item: RatingCriterionItem): RatingCriterionKey {
  if (item.key) return item.key;
  const label = `${item.id} ${item.name}`.toLowerCase();
  if (label.includes('quality')) return 'quality';
  if (label.includes('prof')) return 'professionalism';
  if (label.includes('punct') || label.includes('arriv')) return 'arrival';
  if (label.includes('comm')) return 'communication';
  return 'value';
}

function StarRow({
  value,
  onChange,
  size = 'sm',
  ariaLabelPrefix,
}: {
  value: number;
  onChange: (rating: number) => void;
  size?: 'sm' | 'lg';
  ariaLabelPrefix: string;
}) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const activeValue = hoverValue ?? value;

  return (
    <div
      className={cn(
        'inline-flex items-center',
        size === 'lg' ? 'gap-2.5' : 'gap-1.5',
      )}
      onMouseLeave={() => setHoverValue(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= activeValue;
        return (
          <button
            key={star}
            type="button"
            aria-label={`${ariaLabelPrefix}: ${star} of 5 stars`}
            aria-pressed={value === star}
            onMouseEnter={() => setHoverValue(star)}
            onFocus={() => setHoverValue(star)}
            onClick={() => onChange(star)}
            className={cn(
              'rounded-md transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500',
              size === 'lg' ? 'p-1' : 'p-0.5',
            )}
          >
            <Star
              className={cn(
                size === 'lg' ? 'h-8 w-8' : 'h-4 w-4',
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-transparent text-slate-400 hover:text-amber-400',
              )}
              strokeWidth={1.75}
              aria-hidden
            />
          </button>
        );
      })}
    </div>
  );
}

interface JobRatingSheetProps {
  open: boolean;
  targetName: string;
  technicianName?: string | null;
  customerName?: string | null;
  defaultTargetRole?: RatingTargetRole;
  items?: RatingCriterionItem[];
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: JobRatingSubmission) => Promise<void> | void;
}

export function JobRatingSheet({
  open,
  targetName,
  technicianName,
  customerName,
  defaultTargetRole = 'technician',
  items,
  submitting = false,
  onClose,
  onSubmit,
}: JobRatingSheetProps) {
  const criteriaList = useMemo(
    () => (items && items.length > 0 ? items : FALLBACK_ITEMS),
    [items],
  );

  const hasBothTargets = Boolean(technicianName && customerName);
  const [targetRole, setTargetRole] =
    useState<RatingTargetRole>(defaultTargetRole);
  const [overall, setOverall] = useState<number>(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [comment, setComment] = useState('');

  const activeTargetName = useMemo(() => {
    if (targetRole === 'customer' && customerName) return customerName;
    if (targetRole === 'technician' && technicianName) return technicianName;
    return targetName;
  }, [targetRole, customerName, technicianName, targetName]);

  useEffect(() => {
    if (!open) return;
    setTargetRole(defaultTargetRole);
    setOverall(0);
    setScores({});
    setComment('');
  }, [open, criteriaList, defaultTargetRole]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose, submitting]);

  if (!open) return null;

  const handleOverallSelect = (rating: number) => {
    setOverall(rating);
    const nextScores: Record<string, number> = {};
    for (const item of criteriaList) {
      nextScores[item.id] = rating;
    }
    setScores(nextScores);
  };

  const handleCriterionChange = (itemId: string, rating: number) => {
    setScores((prev) => {
      const next = { ...prev, [itemId]: rating };
      const values = criteriaList
        .map((item) => next[item.id])
        .filter((v): v is number => typeof v === 'number' && v > 0);
      if (values.length > 0) {
        const avg = Math.round(
          values.reduce((sum, v) => sum + v, 0) / values.length,
        );
        setOverall(avg);
      }
      return next;
    });
  };

  const allScored = criteriaList.every(
    (item) => typeof scores[item.id] === 'number' && scores[item.id] > 0,
  );
  const canSubmit = !submitting && (allScored || overall > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const fallbackScore = clampScore(overall || 5);
    const byKey: Record<RatingCriterionKey, number> = {
      quality: fallbackScore,
      professionalism: fallbackScore,
      arrival: fallbackScore,
      communication: fallbackScore,
      value: fallbackScore,
    };

    for (const item of criteriaList) {
      const raw = scores[item.id];
      const val =
        typeof raw === 'number' && raw > 0 ? clampScore(raw) : fallbackScore;
      byKey[resolveCriterionKey(item)] = val;
    }

    const computedOverall =
      overall > 0
        ? clampScore(overall)
        : clampScore(
            (byKey.quality +
              byKey.professionalism +
              byKey.arrival +
              byKey.communication +
              byKey.value) /
              5,
          );

    await onSubmit({
      overall: computedOverall,
      quality: byKey.quality,
      professionalism: byKey.professionalism,
      arrival: byKey.arrival,
      communication: byKey.communication,
      value: byKey.value,
      comment: comment.trim(),
      targetRole,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[1px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rate-modal-title"
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-2xl"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="rate-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Rate {activeTargetName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {targetRole === 'customer'
                ? 'Log feedback on the customer for this completed job.'
                : 'Your rating helps other clients choose well.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close rating dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {hasBothTargets && (
          <div className="mt-3 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setTargetRole('technician')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition',
                targetRole === 'technician'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              Technician ({technicianName})
            </button>
            <button
              type="button"
              onClick={() => setTargetRole('customer')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition',
                targetRole === 'customer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              Customer ({customerName})
            </button>
          </div>
        )}

        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-5">
          <StarRow
            value={overall}
            onChange={handleOverallSelect}
            size="lg"
            ariaLabelPrefix={`Overall rating for ${activeTargetName}`}
          />
          <span className="mt-2 text-xs font-medium text-slate-500">
            {overall > 0 ? `${overall} out of 5 stars` : 'Tap a star'}
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {criteriaList.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <span className="text-xs font-medium text-slate-700 sm:text-sm">
                {item.name}
              </span>
              <StarRow
                value={scores[item.id] ?? 0}
                onChange={(rating) => handleCriterionChange(item.id, rating)}
                size="sm"
                ariaLabelPrefix={item.name}
              />
            </div>
          ))}
        </div>

        <div className="mt-3">
          <label htmlFor="rating-comment" className="sr-only">
            Add a comment (optional)
          </label>
          <textarea
            id="rating-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment (optional)"
            className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-4 flex w-full items-center justify-center rounded-full bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : `Submit ${targetRole} rating`}
        </button>
      </form>
    </div>
  );
}