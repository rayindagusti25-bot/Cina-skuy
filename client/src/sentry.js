import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN;

// Tanpa DSN Sentry tidak dinyalakan, jadi pengembangan lokal tidak mengirim apa pun.
if (dsn) {
  Sentry.init({ dsn, environment: import.meta.env.MODE, release: import.meta.env.VITE_RELEASE || undefined });
}

// Error uji terkendali: aktif hanya jika diizinkan saat build dan alamatnya memuat ?uji-sentry.
export function triggerSentryTest() {
  if (import.meta.env.VITE_ALLOW_SENTRY_TEST !== 'true') return;
  if (!new URLSearchParams(window.location.search).has('uji-sentry')) return;
  setTimeout(() => {
    throw new Error('Tes Sentry dari klien NusaStay');
  }, 0);
}
