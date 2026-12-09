'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LLink, useI18n } from '../providers/I18n';
import { Icon } from '../ui/Icon';
import { Field, PhoneField, TextArea, emailValid, phoneValid, postJSON } from '../forms/fields';
import { QtyStepper } from '../cart/CartLineItem';
import { useUI } from '@/store/ui';
import { fmt, money } from '@/lib/i18n';
import { CONTACTS } from '@/lib/contacts';
import { DEFAULT_TENSION, STRINGING_EXPRESS, STRINGING_LABOR, coachPrice, kgToLb } from '@/lib/pricing';
import { track } from '@/lib/client/analytics';

export interface BookString { id: string; slug: string; name: string; material: string; gauge?: number; price: number; inStock: boolean; popular: boolean }
type Material = 'all' | 'poly' | 'multi' | 'synthetic' | 'gut';
type Done = { id: string; date: string; time: string; price: number; handover: 'dropoff' | 'novaposhta' };

export function BookingView({ strings, rackets }: { strings: BookString[]; rackets: string[] }) {
  const { d, locale } = useI18n();
  const f = d.stringing.form;
  const uk = locale === 'uk';
  const user = useUI((s) => s.user);
  const coach = user?.role === 'coach';

  const [model, setModel] = useState('');
  const [count, setCount] = useState(1);
  const [stringId, setStringId] = useState<string | null>(null);
  const [material, setMaterial] = useState<Material>('all');
  const [showAll, setShowAll] = useState(false);
  const [advise, setAdvise] = useState(false);
  const [mains, setMains] = useState(DEFAULT_TENSION);
  const [hybrid, setHybrid] = useState(false);
  const [crosses, setCrosses] = useState(DEFAULT_TENSION - 1);
  const [handover, setHandover] = useState<'dropoff' | 'novaposhta'>('dropoff');
  const [express, setExpress] = useState(false);
  const [dates, setDates] = useState<{ date: string; free: number }[] | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<{ time: string; free: number }[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // preselect from ?string= / ?racket=
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get('string');
    const hit = s && strings.find((x) => x.slug === s || x.id === s);
    if (hit) setStringId(hit.id);
    const r = sp.get('racket');
    if (r) setModel(r.slice(0, 120));
  }, [strings]);
  useEffect(() => {
    if (user) {
      setName((v) => v || user.name);
      setPhone((v) => v || user.phone);
      setEmail((v) => v || user.email);
    }
  }, [user]);

  const loadDates = () =>
    fetch('/api/slots')
      .then((r) => r.json())
      .then((j: { dates: { date: string; free: number }[] }) => {
        setDates(j.dates);
        setDate((cur) => cur ?? j.dates.find((x) => x.free > 0)?.date ?? null);
      })
      .catch(() => setDates([]));
  useEffect(() => {
    loadDates();
  }, []);
  useEffect(() => {
    if (!date) return;
    setSlots(null);
    const ctl = new AbortController();
    fetch(`/api/slots?date=${date}`, { signal: ctl.signal })
      .then((r) => r.json())
      .then((j) => setSlots(j.slots))
      .catch(() => {});
    return () => ctl.abort();
  }, [date]);

  const places = count * (express ? 2 : 1);
  useEffect(() => {
    // drop a chosen time that no longer fits the number of rackets
    if (time && slots && !slots.some((s) => s.time === time && s.free >= places)) setTime(null);
  }, [places, slots, time]);

  const selected = strings.find((s) => s.id === stringId) ?? null;
  const stringPrice = selected ? (coach ? coachPrice(selected.price) : selected.price) : 0;
  const isExpress = express && handover === 'dropoff';
  const labor = STRINGING_LABOR + (isExpress ? STRINGING_EXPRESS : 0);
  const total = count * (labor + stringPrice);

  const visible = useMemo(() => {
    const list = strings.filter((s) => material === 'all' || s.material === material);
    return showAll ? list : list.slice(0, 6);
  }, [strings, material, showAll]);
  const materials: Material[] = ['all', ...(['poly', 'multi', 'synthetic', 'gut'] as const).filter((m) => strings.some((s) => s.material === m))];

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = d.checkout.errors.name;
    if (!phoneValid(phone)) e.phone = d.checkout.errors.phone;
    if (email && !emailValid(email)) e.email = d.checkout.errors.email;
    if (handover === 'dropoff' && (!date || !time)) e.slot = uk ? 'Оберіть дату й час' : 'Choose a date and time';
    setErrors(e);
    if (Object.keys(e).length) {
      const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], #slot-error');
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (el instanceof HTMLInputElement) el.focus({ preventScroll: true });
    }
    return !Object.keys(e).length;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setSending(true);
    const r = await postJSON<{ ok: boolean; id: string; date: string; time: string; price: number; error?: string }>('/api/bookings', {
      handover,
      date: handover === 'dropoff' ? date : undefined,
      time: handover === 'dropoff' ? time : undefined,
      rackets: count,
      racketModel: model.trim() || undefined,
      stringId,
      tension: advise ? null : { mains, crosses: hybrid ? crosses : mains },
      express: isExpress,
      customer: { name, phone, email },
      comment: comment.trim() || undefined,
      locale,
    });
    setSending(false);
    if (!r.ok) {
      if (r.error === 'slot_taken') {
        setServerError(uk ? 'Цей час щойно зайняли. Оберіть, будь ласка, інший.' : 'That slot was just taken. Please pick another one.');
        setTime(null);
        loadDates();
        if (date) fetch(`/api/slots?date=${date}`).then((x) => x.json()).then((j) => setSlots(j.slots));
      } else setServerError(r.error === 'rate_limited' ? (uk ? 'Забагато спроб. Спробуйте за хвилину.' : 'Too many attempts. Try again in a minute.') : d.common.error);
      return;
    }
    track('booking', { value: r.price, currency: 'UAH', handover, express: isExpress });
    setDone({ id: r.id, date: r.date, time: r.time, price: r.price, handover });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (done) return <BookingDone done={done} />;

  const dayLabel = (iso: string) => {
    const dt = new Date(`${iso}T12:00:00Z`);
    return {
      wd: dt.toLocaleDateString(uk ? 'uk-UA' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }),
      day: dt.getUTCDate(),
      mon: dt.toLocaleDateString(uk ? 'uk-UA' : 'en-GB', { month: 'short', timeZone: 'UTC' }),
    };
  };

  return (
    <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <div className="space-y-12 lg:col-span-7">
        {/* 1 racket */}
        <Step n={1} title={f.racket}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <Field label={f.racketModel} value={model} onChange={(e) => setModel(e.target.value)} placeholder={f.racketModelPlaceholder} list="racket-models" optional={d.common.optional} maxLength={120} />
            <datalist id="racket-models">{rackets.map((r) => <option key={r} value={r} />)}</datalist>
            <div>
              <p className="label">{f.count}</p>
              <div className="flex h-[3.25rem] items-center"><QtyStepper value={count} max={6} onChange={(n) => setCount(Math.max(1, Math.min(6, n)))} label={f.count} /></div>
            </div>
          </div>
        </Step>

        {/* 2 string */}
        <Step n={2} title={f.string}>
          <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={d.product.specLabels.material ?? f.string}>
            {materials.map((m) => (
              <button key={m} type="button" className="chip flex-none" aria-pressed={material === m} onClick={() => { setMaterial(m); setShowAll(false); }}>
                {m === 'all' ? (uk ? 'Усі струни' : 'All strings') : (d.product.values as Record<string, string>)[m]}
              </button>
            ))}
          </div>
          <fieldset className="mt-4">
            <legend className="sr-only">{f.string}</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="opt-card">
                <input type="radio" name="string" className="sr-only" checked={stringId === null} onChange={() => setStringId(null)} />
                <span className="opt-dot" aria-hidden />
                <span className="flex-1">
                  <span className="block font-semibold">{f.ownString}</span>
                  <span className="mt-0.5 block text-[0.9rem] text-ink-soft">{uk ? 'Платите лише за роботу' : 'You pay for labour only'}</span>
                </span>
              </label>
              {visible.map((s) => (
                <label key={s.id} className="opt-card">
                  <input type="radio" name="string" className="sr-only" checked={stringId === s.id} onChange={() => setStringId(s.id)} disabled={!s.inStock} />
                  <span className="opt-dot" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-semibold">{s.name}</span>
                      <span className="font-semibold whitespace-nowrap tabular">{money(coach ? coachPrice(s.price) : s.price, locale)}</span>
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[0.9rem] text-ink-soft">
                      {(d.product.values as Record<string, string>)[s.material] ?? s.material}{s.gauge ? ` · ${s.gauge} mm` : ''}
                      {s.popular && <span className="badge badge-soft">{uk ? 'Хіт' : 'Popular'}</span>}
                      {!s.inStock && <span className="font-semibold text-clay-700">{d.product.outOfStock}</span>}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {strings.filter((s) => material === 'all' || s.material === material).length > 6 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 inline-flex items-center gap-1.5 font-semibold text-court">
              {showAll ? (uk ? 'Згорнути' : 'Show less') : uk ? 'Показати всі струни' : 'Show all strings'}
              <Icon name="chevronDown" size={18} className={showAll ? 'rotate-180' : ''} />
            </button>
          )}
        </Step>

        {/* 3 tension */}
        <Step n={3} title={f.tension} aside={<LLink href="/stringing#tension-title" className="text-[0.95rem] font-semibold text-court underline underline-offset-4">{d.stringing.guideTitle}</LLink>}>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" className="check" checked={advise} onChange={(e) => setAdvise(e.target.checked)} />
            <span className="font-semibold">{f.tensionAdvice}</span>
          </label>
          <div className={`mt-5 space-y-6 transition-opacity ${advise ? 'pointer-events-none opacity-40' : ''}`} aria-disabled={advise}>
            <TensionSlider id="t-mains" label={hybrid ? f.mains : f.tension} value={mains} onChange={setMains} disabled={advise} />
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" className="check" checked={hybrid} onChange={(e) => setHybrid(e.target.checked)} disabled={advise} />
              <span>{f.hybrid}</span>
            </label>
            {hybrid && <TensionSlider id="t-crosses" label={f.crosses} value={crosses} onChange={setCrosses} disabled={advise} />}
          </div>
        </Step>

        {/* 4 handover */}
        <Step n={4} title={f.delivery}>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(['dropoff', 'novaposhta'] as const).map((h) => (
              <label key={h} className="opt-card">
                <input type="radio" name="handover" className="sr-only" checked={handover === h} onChange={() => setHandover(h)} />
                <span className="opt-dot" aria-hidden />
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-2 font-semibold">{f[h]}<Icon name={h === 'dropoff' ? 'pin' : 'box'} size={18} className="text-ink-soft" /></span>
                  <span className="mt-0.5 block text-[0.9rem] text-ink-soft">{h === 'dropoff' ? d.footer.address : uk ? 'З будь-якого міста України' : 'From anywhere in Ukraine'}</span>
                </span>
              </label>
            ))}
          </div>

          {handover === 'dropoff' ? (
            <div className="mt-6">
              <p className="label">{f.date}</p>
              {!dates ? (
                <div className="flex gap-2">{Array.from({ length: 6 }, (_, i) => <span key={i} className="skeleton h-[4.75rem] w-[4.25rem] flex-none" />)}</div>
              ) : (
                <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="radiogroup" aria-label={f.date}>
                  {dates.map((x) => {
                    const l = dayLabel(x.date);
                    const active = x.date === date;
                    return (
                      <button
                        key={x.date}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={x.free === 0}
                        onClick={() => { setDate(x.date); setTime(null); }}
                        className={`flex w-[4.25rem] flex-none flex-col items-center rounded-[0.75rem] border-[1.5px] py-2.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${active ? 'border-graphite bg-graphite text-milk' : 'border-line bg-paper hover:border-graphite'}`}
                      >
                        <span className="text-[0.82rem] font-semibold uppercase opacity-80">{l.wd}</span>
                        <span className="font-display text-[1.5rem] leading-tight font-bold tabular">{l.day}</span>
                        <span className="text-[0.8rem] opacity-80">{l.mon}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="label mt-6">{f.time}</p>
              {date && !slots ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">{Array.from({ length: 10 }, (_, i) => <span key={i} className="skeleton h-12" />)}</div>
              ) : slots && slots.every((s) => s.free < places) ? (
                <p className="rounded-xl bg-milk-200 p-4">{f.noSlots}</p>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5" role="radiogroup" aria-label={f.time}>
                  {slots?.map((s) => {
                    const ok = s.free >= places;
                    const active = s.time === time;
                    return (
                      <button
                        key={s.time}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={!ok}
                        onClick={() => setTime(s.time)}
                        className={`flex h-12 flex-col items-center justify-center rounded-[0.625rem] border-[1.5px] font-semibold tabular transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-milk-200 disabled:text-ink-soft disabled:line-through ${active ? 'border-court bg-court text-milk' : 'border-line bg-paper hover:border-graphite'}`}
                        aria-label={ok ? s.time : `${s.time} — ${f.slotFull}`}
                      >
                        {s.time}
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.slot && <p id="slot-error" className="error-text" role="alert">{errors.slot}</p>}

              <label className="opt-card mt-6">
                <input type="checkbox" className="sr-only" checked={express} onChange={(e) => setExpress(e.target.checked)} />
                <span className={`grid size-6 flex-none place-items-center rounded-md border-[1.5px] ${express ? 'border-court bg-court text-milk' : 'border-[#8f8b7e]'}`} aria-hidden>{express && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-2 font-semibold"><span className="flex items-center gap-2"><Icon name="bolt" size={18} className="text-clay" />{f.express}</span><span className="tabular">{d.stringing.expressValue}</span></span>
                  <span className="mt-0.5 block text-[0.9rem] text-ink-soft">{uk ? 'Займає два місця на верстаті — може обмежити вільний час' : 'Takes two machine places — may limit available times'}</span>
                </span>
              </label>
            </div>
          ) : (
            <div className="mt-6 flex gap-3 rounded-xl bg-court-50 p-4">
              <Icon name="info" className="mt-0.5 flex-none text-court" />
              <p className="leading-snug">{uk ? 'Після запису надішлемо адресу відділення й номер для відправлення. Перетягнемо в день отримання і відправимо назад за ваш рахунок.' : 'After booking we’ll send you the branch address and reference number. We string on arrival day and ship it back at your cost.'}</p>
            </div>
          )}
        </Step>

        {/* 5 contacts */}
        <Step n={5} title={f.contacts}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label={d.checkout.name} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" />
            <PhoneField label={d.checkout.phone} value={phone} onChange={setPhone} error={errors.phone} />
            <Field label={d.checkout.email} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} optional={d.common.optional} autoComplete="email" />
            <TextArea className="sm:col-span-2" label={f.comment} value={comment} onChange={(e) => setComment(e.target.value)} optional={d.common.optional} rows={3} maxLength={1000} placeholder={uk ? 'Наприклад, гібрид: поліестер в основних, синтетика в поперечних' : 'E.g. hybrid: poly mains, synthetic crosses'} />
          </div>
        </Step>
      </div>

      {/* summary */}
      <aside className="lg:col-span-5">
        <div className="sticky top-[8.5rem] rounded-[1rem] bg-graphite p-6 text-milk sm:p-7">
          <h2 className="text-h3">{f.summary}</h2>
          <dl className="mt-5 space-y-3 text-[1.02rem]">
            <Row k={f.racket} v={`${count} × ${model.trim() || (uk ? 'ракетка' : 'racket')}`} />
            <Row k={f.string} v={selected ? selected.name : f.ownString} />
            <Row k={f.tension} v={advise ? f.tensionAdvice : hybrid ? `${mains} / ${crosses} ${d.product.kg}` : `${mains} ${d.product.kg} · ${kgToLb(mains)} lb`} />
            <Row k={f.delivery} v={handover === 'dropoff' ? (date && time ? `${dayLabel(date).day} ${dayLabel(date).mon}, ${time}` : '—') : f.novaposhta} />
          </dl>
          <dl className="mt-5 space-y-2 border-t border-white/15 pt-5 text-[1.02rem]">
            <Row k={`${d.stringing.price} × ${count}`} v={money(STRINGING_LABOR * count, locale)} />
            {isExpress && <Row k={`${uk ? 'Експрес' : 'Express'} × ${count}`} v={money(STRINGING_EXPRESS * count, locale)} />}
            {selected && <Row k={`${uk ? 'Струна' : 'String'} × ${count}`} v={money(stringPrice * count, locale)} />}
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-white/15 pt-4">
            <span className="font-semibold">{f.total}</span>
            <span className="font-display text-[2.2rem] leading-none font-bold tracking-tight text-ball tabular">{money(total, locale)}</span>
          </div>
          <p className="mt-2 text-[0.9rem] text-milk/70">{uk ? 'Оплата при отриманні ракетки — готівкою або карткою.' : 'Pay when you collect — cash or card.'}</p>
          {serverError && <p className="mt-4 rounded-lg bg-clay-100 p-3 text-[0.95rem] font-semibold text-clay-700" role="alert">{serverError}</p>}
          <button type="submit" className="btn btn-primary btn-lg mt-6 w-full" disabled={sending}>
            {sending ? <><span className="size-4 animate-spin rounded-full border-2 border-graphite border-t-transparent" />{d.checkout.placing}</> : <><Icon name="calendar" size={20} /><span>{f.submit}</span></>}
          </button>
          <p className="mt-4 text-[0.88rem] text-milk/65">{d.forms.consent}</p>
        </div>
      </aside>
    </form>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-milk/70">{k}</dt>
      <dd className="min-w-0 text-right font-semibold break-words">{v}</dd>
    </div>
  );
}

function Step({ n, title, children, aside }: { n: number; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section aria-labelledby={`bstep-${n}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id={`bstep-${n}`} className="flex items-center gap-3 text-h3">
          <span className="grid size-9 place-items-center rounded-full bg-graphite font-sans text-[0.95rem] font-bold text-milk tabular">{n}</span>
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function TensionSlider({ id, label, value, onChange, disabled }: { id: string; label: string; value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const { d } = useI18n();
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between">
        <span className="label mb-0">{label}</span>
        <span className="font-display text-[1.6rem] font-bold tracking-tight tabular">{value} {d.product.kg} <span className="text-[1rem] font-semibold text-ink-soft">≈ {kgToLb(value)} lb</span></span>
      </label>
      <input id={id} type="range" min={18} max={30} step={0.5} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="range-single mt-3" style={{ ['--p' as string]: `${((value - 18) / 12) * 100}%` }} aria-valuetext={`${value} ${d.product.kg}`} />
      <div className="mt-1.5 flex justify-between text-[0.88rem] text-ink-soft tabular"><span>18</span><span>30 {d.product.kg}</span></div>
    </div>
  );
}

/* ---------------- done ---------------- */
function BookingDone({ done }: { done: Done }) {
  const { d, locale } = useI18n();
  const f = d.stringing.form;
  const uk = locale === 'uk';
  const nice = new Date(`${done.date}T12:00:00Z`).toLocaleDateString(uk ? 'uk-UA' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const ics = () => {
    const [h] = done.time.split(':').map(Number);
    const ymd = done.date.replace(/-/g, '');
    const pad = (n: number) => String(n).padStart(2, '0');
    const body = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TOPSPIN//Stringing//UK', 'BEGIN:VEVENT',
      `UID:${done.id}@topspin.ua`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;TZID=Europe/Kyiv:${ymd}T${pad(h)}0000`, `DTEND;TZID=Europe/Kyiv:${ymd}T${pad(h)}3000`,
      `SUMMARY:${uk ? 'TOPSPIN — перетяжка' : 'TOPSPIN — stringing'} ${done.id}`,
      `LOCATION:${uk ? 'Київ, вул. Антоновича, 48' : '48 Antonovycha St, Kyiv'}`,
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `topspin-${done.id}.ics` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="mx-auto max-w-3xl py-6">
      <div className="pop grid size-16 place-items-center rounded-full bg-ball text-graphite" aria-hidden><Icon name="check" size={30} strokeWidth={2.2} /></div>
      <h2 className="mt-6 text-h1" role="status">{fmt(f.done, { id: done.id })}</h2>
      <p className="mt-4 text-[1.2rem] leading-relaxed">
        {done.handover === 'dropoff' ? fmt(f.doneText, { date: nice, time: done.time }) : fmt(f.doneNp, { id: done.id })}
      </p>
      <p className="mt-3 text-[1.05rem] text-ink-soft">{f.total}: <b className="text-graphite tabular">{money(done.price, locale)}</b></p>
      <div className="mt-8 flex flex-wrap gap-3">
        {done.handover === 'dropoff' && <button type="button" onClick={ics} className="btn btn-dark"><Icon name="calendar" size={20} />{uk ? 'Додати в календар' : 'Add to calendar'}</button>}
        <a href={CONTACTS.mapsRoute} target="_blank" rel="noopener noreferrer" className="btn btn-outline"><Icon name="pin" size={20} />{d.home.route}</a>
        <LLink href="/account" className="btn btn-outline">{d.account.title}</LLink>
      </div>
    </div>
  );
}
