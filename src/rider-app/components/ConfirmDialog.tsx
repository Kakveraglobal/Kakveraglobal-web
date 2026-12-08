import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { btnDanger, btnGhost, btnPrimary, panel } from '../ui';

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

type ConfirmApi = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmApi | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmApi>((options) => {
    setOpen(options);
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const close = (value: boolean) => {
    resolverRef.current?.(value);
    resolverRef.current = null;
    setOpen(null);
  };

  const api = useMemo(() => confirm, [confirm]);

  return (
    <ConfirmContext.Provider value={api}>
      {children}
      {open ? (
        <div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-veygo-ink/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="veygo-confirm-title"
        >
          <div className={`w-full max-w-md ${panel}`}>
            <h2 id="veygo-confirm-title" className="font-display text-xl font-bold text-veygo-ink">
              {open.title}
            </h2>
            <p className="mt-2 text-sm text-veygo-ink/75">{open.message}</p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" className={btnGhost} onClick={() => close(false)}>
                {open.cancelLabel ?? 'Cancel'}
              </button>
              <button
                type="button"
                className={open.danger ? btnDanger : btnPrimary}
                onClick={() => close(true)}
              >
                {open.confirmLabel ?? 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmApi {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx;
}
