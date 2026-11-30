# Store notice (holiday closure pop-up)
1. Run supabase/migrations/013_store_notice.sql in the Supabase SQL Editor.
2. Extract with `tar -xf`, run `npm run build`, then commit and push.
New: app/admin/notice/*, lib/store-notice.ts, components/StoreNoticePopup.tsx, components/StoreNoticeForm.tsx
Updated: app/page.tsx, app/cart/page.tsx, components/ShellBar.tsx, app/globals.css
