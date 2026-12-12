/*
  The form drawing for an exercise: two line drawings that swap back and forth, the muscle stretched and then
  squeezed (the bottom and top of a squat, the hang and the top of a pull-up).
  All drawings come from one set (Everkinetic, CC BY-SA 4.0), so every exercise looks the same.
  Reduced motion, or the side-by-side button, shows the two positions next to each other instead.
*/
import { useState } from 'react';
import { EX } from '../data/exercises';
import { Icon } from './ui';
import '../styles/demo.css';

export const DEMO_CREDIT = {
  by: 'Everkinetic',
  lic: 'CC BY-SA 4.0',
  url: 'https://github.com/everkinetic/data',
  licUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
};

/** True when the exercise has a form drawing. */
export const hasDemo = (id: string) => !!EX[id]?.demo;

/** A small drawing for a list row, or a plain tile with an icon when the exercise has no drawing. */
export function ExThumb({ id }: { id: string }) {
  if (hasDemo(id)) return <ExerciseDemo id={id} variant="thumb" />;
  return <span className="demo demo--thumb demo--none" aria-hidden="true"><Icon name="train" size="sm" /></span>;
}

export function ExerciseDemo({ id, variant = 'full' }: { id: string; variant?: 'full' | 'thumb' }) {
  const [still, setStill] = useState(false);
  const ex = EX[id];
  if (!ex?.demo) return null;
  const a = `/img/ex/${ex.demo}-a.svg`;
  const b = `/img/ex/${ex.demo}-b.svg`;

  if (variant === 'thumb') {
    return (
      <span className="demo demo--thumb" aria-hidden="true">
        <img className="demo__f demo__a" src={a} alt="" loading="lazy" decoding="async" />
        <img className="demo__f demo__b" src={b} alt="" loading="lazy" decoding="async" />
      </span>
    );
  }

  return (
    <figure className={`demo demo--full${still ? ' is-still' : ''}`}>
      <div className="demo__stage" role="img" aria-label={`${ex.name}: the stretched and squeezed positions`}>
        <span className="demo__frame demo__frame--a">
          <img className="demo__f" src={a} alt="" loading="lazy" decoding="async" />
          <span className="demo__tag">Stretch</span>
        </span>
        <span className="demo__frame demo__frame--b">
          <img className="demo__f" src={b} alt="" loading="lazy" decoding="async" />
          <span className="demo__tag">Squeeze</span>
        </span>
      </div>
      <figcaption className="demo__cap">
        <span className="demo__phase" aria-hidden="true">
          <span className="demo__phase-a">Stretch</span>
          <span className="demo__phase-b">Squeeze</span>
        </span>
        <button type="button" className="demo__toggle" onClick={() => setStill((v) => !v)} aria-pressed={still}>
          <Icon name={still ? 'play' : 'pause'} size="sm" />
          {still ? 'Play' : 'Side by side'}
        </button>
        <span className="demo__credit">
          Drawing:{' '}
          <a href={DEMO_CREDIT.url} target="_blank" rel="noreferrer">{DEMO_CREDIT.by}</a>,{' '}
          <a href={DEMO_CREDIT.licUrl} target="_blank" rel="noreferrer">{DEMO_CREDIT.lic}</a>
        </span>
      </figcaption>
    </figure>
  );
}
