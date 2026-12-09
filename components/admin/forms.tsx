'use client';
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import type { ActionState } from '@/app/admin/actions';
import { Icon } from '../ui/Icon';

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;
const Pending = createContext<boolean | null>(null);

/** Server-action form; the result appears as a toast (aria-live) so it is visible wherever the form sits. */
export function ActionForm({ action, children, className = '', resetOnOk = false, confirm }: { action: Action; children: ReactNode; className?: string; resetOnOk?: boolean; confirm?: string; inline?: boolean }) {
  const [state, run, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [shown, setShown] = useState<ActionState>(null);
  useEffect(() => {
    if (!state) return;
    setShown(state);
    if (state.ok && resetOnOk) ref.current?.reset();
    const t = setTimeout(() => setShown(null), state.ok ? 5000 : 12000);
    return () => clearTimeout(t);
  }, [state, resetOnOk]);
  return (
    <form
      ref={ref}
      className={className}
      // Submitted manually (not via `action`) so React does not wipe the fields when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        if (confirm && !window.confirm(confirm)) return;
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
        const fd = new FormData(e.currentTarget, submitter);
        startTransition(() => run(fd));
      }}
    >
      <Pending.Provider value={pending}>
      {children}
      </Pending.Provider>
      <p aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[80] flex max-w-[min(30rem,calc(100vw-2rem))] justify-end">
        {shown && (
          <span className={`pointer-events-auto flex items-start gap-2 rounded-[0.8rem] px-4 py-3 text-[0.98rem] font-semibold shadow-[0_18px_40px_-16px_rgba(28,31,30,.5)] ${shown.ok ? 'bg-graphite text-milk' : 'bg-clay-700 text-white'}`}>
            <Icon name={shown.ok ? 'check' : 'info'} size={18} className={`mt-0.5 flex-none ${shown.ok ? 'text-ball' : ''}`} />
            {shown.message}
          </span>
        )}
      </p>
    </form>
  );
}

export function Submit({ children, className = 'btn btn-dark', name, value }: { children: ReactNode; className?: string; name?: string; value?: string }) {
  const ctx = useContext(Pending);
  const { pending: native } = useFormStatus();
  const pending = ctx ?? native;
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending} name={name} value={value}>
      {pending ? <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden /> : null}
      {children}
    </button>
  );
}

/** Auto-submits its form when a select changes (status pickers in tables). */
export function AutoSelect({ name, defaultValue, options, label }: { name: string; defaultValue: string; options: { value: string; label: string }[]; label: string }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <select name={name} defaultValue={defaultValue} className="field h-10 min-h-0 py-0 pr-8 text-[0.95rem]" onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function AdminLogin() {
  const router = useRouter();
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="w-full max-w-sm space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErr('');
        try {
          const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) });
          const j = await r.json();
          if (!j.ok) setErr(j.error === 'rate_limited' ? 'Забагато спроб. Зачекайте хвилину.' : 'Невірний email або пароль');
          else if (!['admin', 'content', 'sales'].includes(j.user?.role)) setErr('Цей акаунт не має доступу до адмін-панелі');
          else router.refresh();
        } catch {
          setErr('Немає з’єднання');
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="block"><span className="label">Email</span><input name="email" type="email" required autoComplete="username" className="field" /></label>
      <label className="block"><span className="label">Пароль</span><input name="password" type="password" required autoComplete="current-password" className="field" /></label>
      {err && <p role="alert" className="rounded-[0.6rem] bg-clay-100 px-3 py-2 font-semibold text-clay-700">{err}</p>}
      <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>{busy ? 'Входимо…' : 'Увійти'}</button>
    </form>
  );
}

export function AdminLogout() {
  const router = useRouter();
  return (
    <button type="button" className="flex w-full items-center gap-2 rounded-[0.6rem] px-3 py-2 text-milk/80 hover:bg-white/8 hover:text-milk" onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); router.refresh(); }}>
      <Icon name="logout" size={18} /> Вийти
    </button>
  );
}
