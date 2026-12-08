import React, { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [online, setOnline] = useState(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    setOnline(navigator.onLine);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      className="border-b border-veygo-coral/40 bg-veygo-coral/15 px-4 py-2 text-center text-sm font-semibold text-[#b53d2a]"
      role="status"
    >
      You’re offline. You can still browse, but changes won’t sync until you’re back online.
    </div>
  );
}
