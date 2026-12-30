import React, { useState } from 'react';
import { BookOpen, Compass, RotateCcw, Swords, Wrench, Globe, X, Keyboard } from 'lucide-react';
import { GUIDE_TABS, GuideTabId, TUTORIAL_STEPS } from '../game/data/tutorial';

interface GuideModalProps {
  open: boolean;
  stepIndex: number;
  tutorialDismissed: boolean;
  guideBeaconOn: boolean;
  onClose: () => void;
  onRestartTutorial: () => void;
  onToggleBeacon: () => void;
}

const TAB_ICON: Record<GuideTabId, React.ReactNode> = {
  start: <BookOpen className="h-3.5 w-3.5" />,
  controls: <Keyboard className="h-3.5 w-3.5" />,
  combat: <Swords className="h-3.5 w-3.5" />,
  skilling: <Wrench className="h-3.5 w-3.5" />,
  world: <Globe className="h-3.5 w-3.5" />,
};

export const GuideModal: React.FC<GuideModalProps> = ({
  open,
  stepIndex,
  tutorialDismissed,
  guideBeaconOn,
  onClose,
  onRestartTutorial,
  onToggleBeacon,
}) => {
  const [tab, setTab] = useState<GuideTabId>('start');
  if (!open) return null;

  const active = GUIDE_TABS.find((t) => t.id === tab) ?? GUIDE_TABS[0];
  const isComplete = stepIndex >= TUTORIAL_STEPS.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Adventurer's Guide"
    >
      <div
        className="rpg-panel flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-[#b59457]/70 bg-[#1a1510] text-[#f2e8d5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#4a3b29] bg-[#241c14] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#e3b95c]" />
            <div>
              <h2 className="font-display text-lg leading-none text-[#fff2d4]">Adventurer&apos;s Guide</h2>
              <p className="mt-1 text-[11px] text-[#b8a587]">
                Field manual, controls, progression loops &amp; starter checklist
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-[#5a4731] p-1 text-[#c9b799] hover:border-[#e3b95c] hover:text-white"
            aria-label="Close guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[#3a2e20] bg-[#1e1812] px-4 py-2.5">
          {GUIDE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition ${
                tab === t.id
                  ? 'border-[#e3b95c] bg-[#3b2e19] text-[#ffe5a0]'
                  : 'border-[#4a3b29] bg-[#251d16] text-[#c7b699] hover:border-[#8a6d43] hover:text-[#fff2d4]'
              }`}
            >
              {TAB_ICON[t.id]}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          <p className="text-sm leading-relaxed text-[#e5d9c3]">{active.intro}</p>

          <div className="grid gap-3 sm:grid-cols-2">
            {active.cards.map((card) => (
              <div
                key={card.title}
                className="rounded-md border border-[#4a3b29] bg-[#231b14] p-3.5"
              >
                <h3 className="font-display text-sm text-[#f3ce74]">{card.title}</h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-snug text-[#d8cbb5]">
                  {card.items.map((line) => (
                    <li key={line} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c99b44]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {tab === 'start' && (
            <div className="rounded-md border border-[#5f4a2e] bg-[#211a13] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm text-[#f3ce74]">
                  Starter Checklist ({Math.min(stepIndex, TUTORIAL_STEPS.length)}/{TUTORIAL_STEPS.length})
                </h3>
                <div className="flex items-center gap-2">
                  {!isComplete && !tutorialDismissed && (
                    <button
                      type="button"
                      onClick={onToggleBeacon}
                      className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium ${
                        guideBeaconOn
                          ? 'border-[#e3b95c]/70 bg-[#3a2d17] text-[#ffe190]'
                          : 'border-[#5a4731] bg-[#271f17] text-[#b8a587]'
                      }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>{guideBeaconOn ? 'Beacon On' : 'Beacon Off'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onRestartTutorial();
                      onClose();
                    }}
                    className="flex items-center gap-1 rounded border border-[#96743d] bg-[#352715] px-2.5 py-1 text-[11px] font-medium text-[#ffe399] hover:border-[#f0c766]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{tutorialDismissed || isComplete ? 'Start Checklist' : 'Restart Tutorial'}</span>
                  </button>
                </div>
              </div>
              <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                {TUTORIAL_STEPS.map((st, idx) => {
                  const done = idx < stepIndex;
                  const curr = idx === stepIndex && !tutorialDismissed;
                  return (
                    <div
                      key={st.key}
                      className={`rounded border px-2.5 py-1.5 text-[11px] ${
                        done
                          ? 'border-[#3d6340] bg-[#1b291c] text-[#a9dfb0]'
                          : curr
                          ? 'border-[#d6ab4d] bg-[#312515] text-[#ffe5a3]'
                          : 'border-[#3d3124] bg-[#1b1510] text-[#9e8d74]'
                      }`}
                    >
                      <div className="font-medium">
                        {done ? '✓ ' : curr ? '→ ' : `${idx + 1}. `}
                        {st.title}
                      </div>
                      <div className="text-[10px] opacity-80">{st.rewardText}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
