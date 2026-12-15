/*
  A session's exercises on the dark session cards (Today and Train). Each row is a button that opens how to do
  the exercise: the drawing, the muscles it works and three cues.
*/
import { useState, type ReactNode } from 'react';
import { Icon } from '../ui';
import { ExThumb } from '../ExerciseDemo';
import { ExerciseSheet } from './ExerciseInfo';
import { exName } from './util';
import { EX } from '../../data/exercises';

export interface ExRow { ex: string; end: ReactNode; endClass?: string }

export function ExRows({ rows }: { rows: ExRow[] }) {
  const [view, setView] = useState({ id: '', open: false });
  return (
    <>
      <ol className="ex-list">
        {rows.map((r, i) => (
          <li key={`${r.ex}-${i}`}>
            <button type="button" className="ex-list__row" onClick={() => setView({ id: r.ex, open: true })}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <ExThumb id={r.ex} />
              <span className="ex-list__name">{exName(r.ex)}<small>{EX[r.ex]?.muscles}</small></span>
              <span className={`sr${r.endClass ? ` ${r.endClass}` : ''}`}>{r.end}</span>
              <Icon name="right" size="sm" className="ex-list__go" />
              <span className="sr-only">, how to do it</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ex-list__hint"><Icon name="book" size="sm" />Tap an exercise to see how to do it.</p>
      <ExerciseSheet id={view.id} open={view.open} onClose={() => setView((v) => ({ ...v, open: false }))} />
    </>
  );
}
