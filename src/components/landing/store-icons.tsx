export function GooglePlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden focusable="false">
      {/* Left triangle — Google Blue */}
      <path
        fill="#4285F4"
        d="M48 16C34 23 26 37 26 54v404c0 17 8 31 22 38l238-240L48 16z"
      />
      {/* Top wedge — Google Green */}
      <path
        fill="#34A853"
        d="M366 176 74 8C64 2 55 4 48 16l238 240 80-80z"
      />
      {/* Right tip — Google Yellow */}
      <path
        fill="#FBBC04"
        d="m468 234-102-58-80 80 80 80 102-58c22-12 22-32 0-44z"
      />
      {/* Bottom wedge — Google Red */}
      <path
        fill="#EA4335"
        d="M48 496c7 12 16 14 26 8l292-168-80-80L48 496z"
      />
    </svg>
  );
}

export function AppStoreIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 384 512" className={className} aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.8-44.6-35.6-2.8-74.5 20.8-88.8 20.8-15.1 0-49.6-19.8-76.7-19.8C62.8 141.2 0 184.8 0 273.5c0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.9-17.9 31.9 0 48.4 17.9 76.7 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-58.1-90.1-58.1-92zM262.5 104.8c14.1-17.1 24.9-41 22.3-64.8-21.7.9-47.9 14.4-62.5 31.5-13.6 15.6-25.5 39.7-22.3 63 23.9 1.8 48.4-12.1 62.5-29.7z"
      />
    </svg>
  );
}
