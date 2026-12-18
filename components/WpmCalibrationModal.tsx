'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Check, Gauge, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useReaderStore } from '@/store/useReaderStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useStatsStore } from '@/store/useStatsStore';

interface WpmCalibrationModalProps {
  open: boolean;
  onClose: () => void;
}

const CALIBRATION_PASSAGE = `Deep reading relies on two quiet partnerships: steady visual fixation and active working memory. When your eyes stop scanning back and forth across margins, visual fatigue drops noticeably within minutes. Instead of forcing maximum speed from the first sentence, skilled rapid readers settle into a rhythmic baseline where phrases register effortlessly.

Research on reading fluency shows that comprehension peaks when the presentation tempo matches conceptual density. Simple narrative passages allow brisker pacing above four hundred words per minute, whereas dense technical prose benefits from gentle pauses at commas, numbers, and paragraph transitions.`;

const QUESTIONS = [
  {
    q: 'What drops noticeably within minutes when eyes stop scanning back and forth?',
    options: ['Vocabulary recall', 'Visual fatigue', 'Sentence length'],
    correct: 1,
  },
  {
    q: 'When does comprehension peak according to the passage?',
    options: [
      'When tempo matches conceptual density',
      'At maximum constant speed',
      'Without any punctuation pauses',
    ],
    correct: 0,
  },
  {
    q: 'What pace range does the passage note for simple narrative prose?',
    options: ['Under 150 WPM', 'Above 400 WPM', 'Exactly 250 WPM'],
    correct: 1,
  },
];

export function WpmCalibrationModal({ open, onClose }: WpmCalibrationModalProps) {
  const [step, setStep] = useState<'read' | 'quiz' | 'result'>('read');
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);
  const [rawWpm, setRawWpm] = useState(300);
  const [comprehensionPct, setComprehensionPct] = useState(100);
  const [recommendedWpm, setRecommendedWpm] = useState(300);
  const startTimeRef = useRef<number>(0);

  const setWpm = useSettingsStore((s) => s.setWpm);
  const syncTimingChanges = useReaderStore((s) => s.syncTimingChanges);
  const recordCalibration = useStatsStore((s) => s.recordCalibration);

  const wordCount = useMemo(() => CALIBRATION_PASSAGE.trim().split(/\s+/).length, []);

  const resetAndClose = () => {
    setStep('read');
    setAnswers([null, null, null]);
    startTimeRef.current = 0;
    onClose();
  };

  const handleStartReading = () => {
    startTimeRef.current = performance.now();
  };

  const handleFinishReading = () => {
    const start = startTimeRef.current || performance.now() - 18000;
    const elapsedSec = Math.max(4, (performance.now() - start) / 1000);
    const measuredWpm = Math.max(120, Math.min(1000, Math.round((wordCount / elapsedSec) * 60)));
    setRawWpm(measuredWpm);
    setStep('quiz');
  };

  const handleSubmitQuiz = () => {
    let correct = 0;
    QUESTIONS.forEach((q, idx) => {
      if (answers[idx] === q.correct) correct += 1;
    });
    const pct = Math.round((correct / QUESTIONS.length) * 100);
    const factor = pct === 100 ? 1.1 : pct >= 66 ? 0.95 : 0.78;
    const rec = Math.max(150, Math.min(1000, Math.round((rawWpm * factor) / 10) * 10));

    setComprehensionPct(pct);
    setRecommendedWpm(rec);
    recordCalibration({ rawWpm, comprehensionPct: pct, recommendedWpm: rec });
    setStep('result');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="WPM Calibration Test"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[24px] overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-surface)',
              boxShadow: 'var(--stage-shadow)',
            }}
          >
            <div
              className="flex items-center justify-between px-6 py-4 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                  WPM Calibration Test
                </h2>
              </div>
              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Close calibration test"
                className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-[var(--bg-subtle)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {step === 'read' && (
                <>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Read this {wordCount}-word passage at your comfortable pace, then click Done.
                  </p>
                  <div
                    onMouseEnter={handleStartReading}
                    onTouchStart={handleStartReading}
                    className="rounded-2xl p-5 text-sm sm:text-base leading-relaxed space-y-3"
                    style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
                  >
                    {CALIBRATION_PASSAGE.split('\n\n').map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleFinishReading}
                      className="min-h-[42px] px-5 rounded-xl text-sm font-semibold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                    >
                      Done reading
                    </button>
                  </div>
                </>
              )}

              {step === 'quiz' && (
                <>
                  <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    Measured reading pace: {rawWpm} WPM · Answer 3 quick questions
                  </p>
                  <div className="space-y-4">
                    {QUESTIONS.map((item, qIdx) => (
                      <div key={qIdx} className="space-y-2">
                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                          {qIdx + 1}. {item.q}
                        </p>
                        <div className="grid grid-cols-1 gap-1.5">
                          {item.options.map((opt, oIdx) => {
                            const selected = answers[qIdx] === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => {
                                  const next = [...answers];
                                  next[qIdx] = oIdx;
                                  setAnswers(next);
                                }}
                                className="text-left px-3.5 py-2 rounded-xl text-xs sm:text-sm transition-colors"
                                style={{
                                  backgroundColor: selected ? 'var(--accent)' : 'var(--bg-canvas)',
                                  color: selected ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                                }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={answers.some((a) => a === null)}
                      onClick={handleSubmitQuiz}
                      className="min-h-[42px] px-5 rounded-xl text-sm font-semibold disabled:opacity-40"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                    >
                      Calculate recommended WPM
                    </button>
                  </div>
                </>
              )}

              {step === 'result' && (
                <div className="text-center space-y-5 py-2">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Raw pace</div>
                      <div className="text-lg font-semibold tabular-nums">{rawWpm} WPM</div>
                    </div>
                    <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Comprehension</div>
                      <div className="text-lg font-semibold tabular-nums">{comprehensionPct}%</div>
                    </div>
                    <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-canvas)' }}>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Recommended</div>
                      <div className="text-lg font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
                        {recommendedWpm} WPM
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setWpm(recommendedWpm);
                      syncTimingChanges();
                      resetAndClose();
                    }}
                    className="min-h-[44px] px-6 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                  >
                    <Check className="w-4 h-4" />
                    <span>Apply {recommendedWpm} WPM</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
