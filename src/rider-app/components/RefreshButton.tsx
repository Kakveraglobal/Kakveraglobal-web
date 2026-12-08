import React from 'react';
import { RefreshCw } from 'lucide-react';
import { btnGhost } from '../ui';

export default function RefreshButton({
  onRefresh,
  busy = false,
  label = 'Refresh',
}: {
  onRefresh: () => void | Promise<void>;
  busy?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void onRefresh()}
      className={btnGhost}
      aria-label={label}
    >
      <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} strokeWidth={2.25} />
      {busy ? 'Refreshing…' : label}
    </button>
  );
}
