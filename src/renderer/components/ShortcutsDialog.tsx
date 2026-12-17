import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';
import { useUiStore } from '../stores/use-ui-store';
import { AppIcon } from './AppIcon';
import { phaseAttributes, usePopoverPresence } from './ui/popover-presence';

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const MOD = IS_MAC ? 'Cmd' : 'Ctrl';

const SHORTCUT_GROUPS: readonly {
  readonly title: string;
  readonly items: readonly { readonly keys: string; readonly action: string }[];
}[] = [
  {
    title: 'Reading & Focus',
    items: [
      { keys: 'F11', action: 'Toggle Focus Reading Mode' },
      { keys: 'Esc', action: 'Exit Focus Mode / close overlays' },
      { keys: `${MOD} + F`, action: 'Search inside open document' },
      { keys: `${MOD} + + / −`, action: 'Zoom in or out' },
      { keys: `${MOD} + 0`, action: 'Reset reader zoom' },
      { keys: `${MOD} + B`, action: 'Bookmark current reading location' },
    ],
  },
  {
    title: 'Panels & Annotations',
    items: [
      { keys: `${MOD} + Shift + A`, action: 'Toggle right companion panel' },
      { keys: `${MOD} + Shift + N`, action: 'Show annotations' },
      { keys: '?', action: 'Show keyboard shortcuts' },
    ],
  },
  {
    title: 'Library',
    items: [
      { keys: `${MOD} + O`, action: 'Open a document' },
      { keys: `${MOD} + Shift + O`, action: 'Import documents to the library' },
    ],
  },
];

export function ShortcutsDialog({ open }: { readonly open: boolean }) {
  const setShortcutsOpen = useUiStore((state) => state.setShortcutsOpen);
  const presence = usePopoverPresence(open, true);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open || !presence.present) return;
    if (previousFocusRef.current === null && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    closeRef.current?.focus();
  }, [open, presence.present]);

  useEffect(() => {
    if (open) return;
    const target = previousFocusRef.current;
    previousFocusRef.current = null;
    if (target?.isConnected) {
      target.focus();
    }
  }, [open]);

  if (!presence.present) return null;
  const { phase } = presence;

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key !== 'Tab') return;
    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables || focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleBackdropClick(event: ReactMouseEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      setShortcutsOpen(false);
    }
  }

  return (
    <div
      {...phaseAttributes(phase)}
      className="ui-dialog-scrim fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onMouseDown={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-dialog-title"
        data-testid="shortcuts-dialog"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        data-phase={phase}
        className="ui-dialog flex max-h-[85vh] w-[28rem] max-w-[92vw] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-bg-primary shadow-dialog focus:outline-none"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border-subtle px-5 py-4">
          <h2 id="shortcuts-dialog-title" className="text-base font-semibold tracking-tight text-text-primary">
            Keyboard shortcuts
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={() => { setShortcutsOpen(false); }}
            aria-label="Close keyboard shortcuts"
            title="Close (Esc)"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-bg-surface hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <AppIcon name="close" size={16} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <h3 className="text-2xs font-semibold uppercase tracking-[0.06em] text-text-secondary">
                {group.title}
              </h3>
              <ul className="divide-y divide-border-subtle/60 rounded-lg border border-border-subtle/80 bg-bg-surface/40 px-3">
                {group.items.map((shortcut) => (
                  <li key={shortcut.keys} className="flex items-center justify-between gap-4 py-2">
                    <span className="text-xs text-text-primary">{shortcut.action}</span>
                    <kbd className="shrink-0 rounded-md border border-border-subtle bg-bg-primary px-2 py-0.5 font-mono text-2xs font-medium text-text-primary shadow-2xs">
                      {shortcut.keys}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
