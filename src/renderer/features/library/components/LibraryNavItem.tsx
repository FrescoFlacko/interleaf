import { AppIcon, type AppIconName } from '../../../components/AppIcon';
import { useLibraryDropTarget, type FileDropHandler } from '../use-file-drop';

/** What a computed view, which takes no drops, hands its drop target. */
const NO_DROPS = { onDropDocument: undefined, fileDrop: undefined } as const;

/**
 * One destination in the library rail.
 *
 * All Documents is the library root, so a book dropped on it leaves whichever
 * folder it was in; the other entries are computed views, not places a book can
 * be put, and `acceptsDrop` is false for them, which leaves their drags alone.
 * Files from the system dropped on All Documents are imported at the root.
 */
export function LibraryNavItem({
  label,
  icon,
  testId,
  isActive,
  acceptsDrop,
  onSelect,
  onDropDocument,
  fileDrop,
}: {
  readonly label: string;
  readonly icon: AppIconName;
  readonly testId: string;
  readonly isActive: boolean;
  readonly acceptsDrop: boolean;
  readonly onSelect: () => void;
  /** Called with no folder: the book is removed from the one it is in. */
  readonly onDropDocument: (documentId: string, folderId: null) => void;
  /** Imports dropped files at the root; ignored where `acceptsDrop` is false. */
  readonly fileDrop?: FileDropHandler<null>;
}) {
  const drops = acceptsDrop ? { onDropDocument, fileDrop } : NO_DROPS;
  const { dropProps, dropClass } = useLibraryDropTarget(drops.onDropDocument, null, drops.fileDrop);
  const activeClass = isActive
    ? 'bg-bg-surface font-semibold text-text-primary'
    : 'text-text-secondary hover:bg-bg-surface hover:text-text-primary';

  return (
    <button
      type="button"
      data-testid={testId}
      {...dropProps}
      onClick={onSelect}
      className={`flex min-h-8 items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${activeClass} ${dropClass}`}
    >
      <AppIcon name={icon} size={16} className="shrink-0" />
      <span className="truncate">{label}</span>
    </button>
  );
}
