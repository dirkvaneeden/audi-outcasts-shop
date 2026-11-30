'use client';

import { useActionState, useState, startTransition } from 'react';
import type { StoreNotice } from '@/lib/store-notice';
import { saveStoreNotice, type NoticeFormState } from '@/app/admin/notice/actions';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '…';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

export function StoreNoticeForm({ notice, defaultMessage, today }: {
  notice: StoreNotice | null; defaultMessage: string; today: string;
}) {
  const [state, formAction, pending] = useActionState<NoticeFormState, FormData>(saveStoreNotice, {});
  const [enabled, setEnabled] = useState(notice?.is_enabled ?? true);
  const [title, setTitle] = useState(notice?.title ?? 'Holiday closure');
  const [message, setMessage] = useState(notice?.message || defaultMessage);
  const [from, setFrom] = useState(notice?.show_from ?? today);
  const [until, setUntil] = useState(notice?.show_until ?? '');
  const [resume, setResume] = useState(notice?.resume_on ?? '');
  const err = state.fieldErrors ?? {};

  const fill = (t: string) => t.replace(/\{from\}/gi, day(from)).replace(/\{until\}/gi, day(until)).replace(/\{resume\}/gi, day(resume));
  const live = enabled && from && until && today >= from && today <= until;

  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      startTransition(() => formAction(fd));   // keeps typed values on validation errors
    }}>
      <div className="page-body">
        {state.message && (
          <div className={`message-strip ${state.saved ? 'message-strip--success' : 'message-strip--error'}`}
            role={state.saved ? 'status' : 'alert'}>{state.message}</div>
        )}

        <div className="cart">
          <section className="panel form-group" aria-labelledby="sec-notice">
            <h2 id="sec-notice" className="form-group__title">
              Notice <span className={`status ${live ? 'status--paid' : 'status--cancelled'}`}>{live ? 'Showing now' : enabled ? 'Scheduled' : 'Off'}</span>
            </h2>

            <div className="form-row">
              <span className="form-label">Active</span>
              <div className="form-field">
                <label className="checkbox">
                  <input type="checkbox" name="is_enabled" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
                  <span>Show this notice between the dates below</span>
                </label>
              </div>
            </div>

            <Row id="show_from" label="Show from" required error={err.show_from}>
              <input id="show_from" name="show_from" type="date" className="input input--medium" value={from}
                onChange={(e) => setFrom(e.target.value)} aria-invalid={!!err.show_from} />
            </Row>
            <Row id="show_until" label="Show until" required error={err.show_until}
              hint="Usually the last day the store is closed. The pop-up stops showing after this day.">
              <input id="show_until" name="show_until" type="date" className="input input--medium" value={until} min={from}
                onChange={(e) => setUntil(e.target.value)} aria-invalid={!!err.show_until} />
            </Row>
            <Row id="resume_on" label="Orders processed from" required error={err.resume_on}>
              <input id="resume_on" name="resume_on" type="date" className="input input--medium" value={resume} min={from}
                onChange={(e) => setResume(e.target.value)} aria-invalid={!!err.resume_on} />
            </Row>
            <Row id="title" label="Title" required error={err.title}>
              <input id="title" name="title" className="input" maxLength={80} value={title}
                onChange={(e) => setTitle(e.target.value)} aria-invalid={!!err.title} />
            </Row>
            <Row id="message" label="Message" required error={err.message}
              hint="Use {from}, {until} and {resume} to insert the dates above. Line breaks are kept.">
              <textarea id="message" name="message" className="input textarea" rows={7} maxLength={1500} value={message}
                onChange={(e) => setMessage(e.target.value)} aria-invalid={!!err.message} />
              <div className="notice-form__tools">
                <span className="hint">{message.length}/1500</span>
                <button type="button" className="btn btn--transparent" onClick={() => setMessage(defaultMessage)}>Use default text</button>
              </div>
            </Row>

            {notice && (
              <div className="form-row">
                <span className="form-label">Show again</span>
                <div className="form-field">
                  <label className="checkbox">
                    <input type="checkbox" name="show_again" />
                    <span>Show the pop-up again to shoppers who already closed it</span>
                  </label>
                  <p className="hint">Tick this after an important change. Small corrections don’t need it.</p>
                </div>
              </div>
            )}
          </section>

          <aside className="panel promo-preview" aria-label="Preview">
            <p className="hint promo-preview__label">Preview</p>
            <div className="notice__banner">
              <span className="notice__icon" aria-hidden="true">📅</span>
              <p className="notice__title">{fill(title) || 'Title'}</p>
            </div>
            <div className="promo-preview__body">
              <p className="notice__message">{fill(message)}</p>
              <p className="notice__resume">Orders will be processed from <strong>{day(resume)}</strong>.</p>
              <div className="promo-preview__buttons"><span className="btn btn--emphasized">OK, got it</span></div>
            </div>
          </aside>
        </div>
      </div>

      <footer className="footer-bar">
        <span className="toolbar__spacer" />
        <button type="submit" className="btn btn--emphasized" disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
      </footer>
    </form>
  );
}

function Row({ id, label, required, error, hint, children }: {
  id: string; label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div className="form-row">
      <label htmlFor={id} className={`form-label${required ? ' form-label--required' : ''}`}>{label}</label>
      <div className="form-field">
        {children}
        {hint && <p className="hint">{hint}</p>}
        {error && <p className="field-error">{error}</p>}
      </div>
    </div>
  );
}
