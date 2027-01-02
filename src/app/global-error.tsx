'use client';

// Catches errors thrown in the root layout itself, so it must render its own <html>.
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: '#000000',
          color: '#a1a1aa',
          fontFamily: 'Inter, system-ui, sans-serif',
          textAlign: 'center',
          padding: '6rem 1rem',
        }}
      >
        <h2 style={{ color: '#e4e4e7', fontWeight: 500 }}>Something went wrong</h2>
        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem' }}>
          TapFundi encountered an unexpected error.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            marginTop: '1.5rem',
            padding: '0.6rem 1.5rem',
            borderRadius: '9999px',
            border: '1px solid #007AFF',
            backgroundColor: 'transparent',
            color: '#e4e4e7',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
