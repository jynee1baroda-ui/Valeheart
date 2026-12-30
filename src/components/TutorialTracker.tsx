import React from 'react';
import { BookOpen, Compass, X } from 'lucide-react';
import { TUTORIAL_STEPS } from '../game/data/tutorial';

interface TutorialTrackerProps {
  stepIndex: number;
  guideBeaconOn: boolean;
  onToggleBeacon: () => void;
  onOpenGuide: () => void;
  onDismiss: () => void;
}

export const TutorialTracker: React.FC<TutorialTrackerProps> = ({
  stepIndex,
  guideBeaconOn,
  onToggleBeacon,
  onOpenGuide,
  onDismiss,
}) => {
  const step = TUTORIAL_STEPS[stepIndex];
  if (!step) return null;

  const total = TUTORIAL_STEPS.length;
  const pct = Math.round((stepIndex / total) * 100);

  return (
    <div className="rpg-panel pointer-events-auto w-[264px] rounded-md border border-[#b59457]/60 bg-[#1a1510]/92 px-3 py-2.5 text-[#f2e8d5] shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e3b95c]">
            New Player Guide · {stepIndex + 1}/{total}
          </div>
          <div className="font-display text-sm leading-tight text-[#fff5df] truncate">
            {step.title}
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          title="Hide guide checklist (restart anytime from Guide)"
          className="rounded p-0.5 text-[#b5a387] hover:bg-[#33291f] hover:text-[#fff5df]"
          aria-label="Hide new player guide"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-1.5 text-[11px] leading-snug text-[#dfd2bc]">{step.instruction}</p>
      <p className="mt-1 text-[10px] leading-snug text-[#ad9b7e]">{step.tip}</p>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#2e241b]">
        <div
          className="h-full bg-gradient-to-r from-[#c8963e] to-[#f5d06c] transition-all duration-300"
          style={{ width: `${Math.max(8, pct)}%` }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between gap-1.5">
        <span className="text-[10px] font-medium text-[#e9cb7d] truncate">
          Reward: {step.rewardText}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {step.targetHint && (
            <button
              type="button"
              onClick={onToggleBeacon}
              title={guideBeaconOn ? 'Hide world beacon' : 'Show world beacon'}
              className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium transition ${
                guideBeaconOn
                  ? 'border-[#e3b95c]/70 bg-[#3a2d17] text-[#ffe190]'
                  : 'border-[#5e4d37] bg-[#241d16] text-[#a9987e] hover:text-[#f2e8d5]'
              }`}
            >
              <Compass className="h-3 w-3" />
              <span>{guideBeaconOn ? 'Beacon' : 'Off'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenGuide}
            className="flex items-center gap-1 rounded border border-[#7c6443] bg-[#2c2218] px-1.5 py-0.5 text-[10px] font-medium text-[#f2e8d5] hover:border-[#e3b95c] hover:bg-[#3a2d1d]"
          >
            <BookOpen className="h-3 w-3" />
            <span>Guide</span>
          </button>
        </div>
      </div>
    </div>
  );
};
