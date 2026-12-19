import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { ICONS, type IconName } from './icons';
import { parseNum } from '../lib/format';

export function Icon({ name, size, label, className = '' }: { name: IconName; size?: 'sm' | 'lg'; label?: string; className?: string }) {
  return (
    <svg
      className={`icon${size ? ` icon--${size}` : ''} ${className}`}
      viewBox="0 0 24 24"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="row row--wrap">{children}</div>}
    </header>
  );
}

export function Card({ title, sub, action, children, className = '' }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <div className="card__head">
          <div className="grow">
            {title && <h2>{title}</h2>}
            {sub && <div className="label">{sub}</div>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Meter({ value, max, tone, label }: { value: number; max: number; tone?: 'good' | 'over'; label: string }) {
  const k = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <div className={`meter${tone ? ` meter--${tone}` : ''}`} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={Math.round(max)} aria-valuenow={Math.round(value)}>
      <i style={{ ['--k' as string]: k }} />
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label, block }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string; block?: boolean }) {
  return (
    <div className={`seg${block ? ' seg--block' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Choice({ checked, onClick, title, note, end, disabled }: { checked: boolean; onClick: () => void; title: ReactNode; note?: ReactNode; end?: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" role="radio" aria-checked={checked} className="choice" onClick={onClick} disabled={disabled} style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}>
      <span className="choice__dot" />
      <span className="grow">
        <b>{title}</b>
        {note && <small>{note}</small>}
      </span>
      {end}
    </button>
  );
}

export function Tick({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" className="tick" role="checkbox" aria-checked={checked} aria-label={label} onClick={onChange}>
      <Icon name="check" />
    </button>
  );
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <h3>{title}</h3>
      {children && <p className="small">{children}</p>}
      {action}
    </div>
  );
}

/** A number field that keeps what the user typed while it is being typed ("62." or ""). */
export function NumField({
  label, value, onChange, unit, placeholder, decimals = true, hint, autoFocus,
}: {
  label: string; value: number | null; onChange: (v: number | null) => void; unit?: string; placeholder?: string;
  decimals?: boolean; hint?: ReactNode; autoFocus?: boolean;
}) {
  const [text, setText] = useState(value == null ? '' : String(value));
  useEffect(() => {
    if (parseNum(text) !== value) setText(value == null ? '' : String(value));
    // only follow outside changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id} className="small" style={{ fontWeight: 500, color: 'var(--ink-2)' }}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          className="input num"
          inputMode={decimals ? 'decimal' : 'numeric'}
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          autoFocus={autoFocus}
          onChange={(e) => {
            setText(e.target.value);
            onChange(parseNum(e.target.value));
          }}
        />
        {unit && <span className="unit">{unit}</span>}
      </div>
      {hint && <span className="tiny muted">{hint}</span>}
    </div>
  );
}

/* ---------- sheets ---------- */
export function Sheet({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(open);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      setShown(true);
      d.classList.remove('is-closing');
      if (!d.open) d.showModal();
      return;
    }
    if (d.open) {
      d.classList.add('is-closing');
      const t = window.setTimeout(() => {
        d.close();
        d.classList.remove('is-closing');
        setShown(false);
      }, 190);
      return () => window.clearTimeout(t);
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={wide ? 'sheet sheet--wide' : 'sheet'}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {(open || shown) && (
        <>
          <div className="sheet__head">
            <h2 id={titleId}>{title}</h2>
            <button type="button" className="btn btn--ghost btn--icon btn--sm" onClick={onClose} aria-label="Close">
              <Icon name="x" />
            </button>
          </div>
          <div className="sheet__body">{children}</div>
          {footer && <div className="sheet__foot">{footer}</div>}
        </>
      )}
    </dialog>
  );
}

/* ---------- toasts ---------- */
interface ToastState { id: number; msg: string | null; action?: { label: string; run: () => void }; show: (msg: string, action?: { label: string; run: () => void }) => void; hide: () => void }
const useToast = create<ToastState>((set) => ({
  id: 0,
  msg: null,
  show: (msg, action) => set((s) => ({ msg, action, id: s.id + 1 })),
  hide: () => set({ msg: null, action: undefined }),
}));

export const toast = (msg: string, action?: { label: string; run: () => void }) => useToast.getState().show(msg, action);

export function Toaster() {
  const { msg, action, id, hide } = useToast();
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(hide, action ? 6000 : 3200);
    return () => window.clearTimeout(t);
  }, [id, msg, action, hide]);
  if (!msg) return null;
  return (
    <div className="toast" role="status" key={id}>
      <span>{msg}</span>
      {action && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            action.run();
            hide();
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

/** The width of an element, kept up to date, for charts drawn at their real pixel size. */
export function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    setW(Math.round(el.getBoundingClientRect().width));
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** Re-render every `ms` while `on` is true (timers). */
export function useTick(on: boolean, ms = 1000) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => set((n) => n + 1), ms);
    return () => window.clearInterval(t);
  }, [on, ms]);
}

/**
 * A line of short facts joined by dots: "1.25 servings · 27 g protein · 15 min". Each short fact stays on one line,
 * so a wrap falls between facts and never splits "24 g" from "protein". A long fact may still wrap inside itself.
 */
export function Facts({ items, className }: { items: (string | false | null | undefined)[]; className?: string }) {
  const xs = items.filter((x): x is string => !!x);
  return (
    <span className={className ? `facts ${className}` : 'facts'}>
      <span className="facts__in">
        {xs.map((x, i) => <span key={i} className={x.length <= 28 ? 'facts__i' : 'facts__i facts__i--long'}>{x}</span>)}
      </span>
    </span>
  );
}
