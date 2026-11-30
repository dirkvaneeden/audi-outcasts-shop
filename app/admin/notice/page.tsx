import Link from 'next/link';
import { DEFAULT_MESSAGE, getStoreNotice } from '@/lib/store-notice';
import { formatDateTime, todayISO } from '@/lib/format';
import { StoreNoticeForm } from '@/components/StoreNoticeForm';

export const dynamic = 'force-dynamic';

export default async function StoreNoticePage() {
  const notice = await getStoreNotice();
  return (
    <>
      <div className="page-header">
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/" className="breadcrumbs__link">Store</Link></nav>
        <h1 className="page-header__title">Store Notice</h1>
        <p className="page-header__subtitle">
          A pop-up for shoppers, for example during a holiday closure.
          {notice ? ` Last changed ${formatDateTime(notice.updated_at)}.` : ''}
        </p>
      </div>
      <StoreNoticeForm notice={notice} defaultMessage={DEFAULT_MESSAGE} today={todayISO()} />
    </>
  );
}
