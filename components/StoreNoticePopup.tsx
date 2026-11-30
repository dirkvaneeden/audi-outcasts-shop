'use client';

import { useEffect, useRef } from 'react';
import type { ActiveNotice } from '@/lib/store-notice';

const storageKey = (key: string) => `store-notice-seen-${key}`;

/**
 * Pop-up shown once per browser for each version of the notice.
 * (The banner on the store and cart keeps the message visible afterwards.)
 */
export function StoreNoticePopup({ notice }: { notice: ActiveNotice }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(storageKey(notice.key)) === '1'; } catch { /* storage blocked: just show it */ }
    if (!seen && ref.current && !ref.current.open) ref.current.showModal();
  }, [notice.key]);

  function close() {
    try { localStorage.setItem(storageKey(notice.key), '1'); } catch { /* ignore */ }
    ref.current?.close();
  }

  return (
    <dialog ref={ref} className="dialog notice" aria-labelledby="notice-title"
      onCancel={(e) => { e.preventDefault(); close(); }}>
      <div className="dialog__form">
        <header className="notice__banner">
          <span className="notice__icon" aria-hidden="true">📅</span>
          <h2 id="notice-title" className="notice__title">{notice.title}</h2>
        </header>
        <div className="dialog__body">
          <p className="notice__message">{notice.message}</p>
          <p className="notice__resume">Orders will be processed from <strong>{notice.resumeOn}</strong>.</p>
        </div>
        <footer className="dialog__footer">
          <button type="button" className="btn btn--emphasized" onClick={close} autoFocus>OK, got it</button>
        </footer>
      </div>
    </dialog>
  );
}

/** Slim reminder above the store and cart while the notice is active. */
export function StoreNoticeBanner({ notice }: { notice: ActiveNotice }) {
  return (
    <div className="message-strip message-strip--warning notice-strip" role="status">
      <strong>{notice.title}:</strong> orders placed now will be processed from <strong>{notice.resumeOn}</strong>.
    </div>
  );
}
