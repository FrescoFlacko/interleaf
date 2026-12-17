import type { DocumentMetadata } from '@shared/types/document';
import { AppIcon } from '../../../components/AppIcon';
import { Button } from '../../../components/ui/button';
import { useDocumentDragSource } from '../use-document-drag';
import { DocumentCover } from './DocumentCover';
import { useDocumentPreview } from './DocumentPreview';

/**
 * Editorial bookshelf library card: an unobstructed 2:3 cover frame on top
 * (with subtle location badge, high-contrast actions button, and bottom
 * progress hairline) paired with a crisp themed metadata footer underneath so
 * titles read cleanly across two lines without duplicating cover artwork.
 */

type DocumentCardProps = {
  readonly document: DocumentMetadata;
  /** Opens the document in the reader from the primary card surface. */
  readonly onOpen: (document: DocumentMetadata) => void;
  /** Opens the details/actions surface from the ellipsis button. */
  readonly onDetails: (document: DocumentMetadata) => void;
};

/** Shared chrome for the status chips that sit over the artwork. */
const STATUS_CHIP = 'rounded-md px-1.5 py-0.5 text-2xs font-medium';

function storageHealthChip(doc: DocumentMetadata) {
  switch (doc.storageHealth) {
    case 'missing':
      return {
        text: 'Missing',
        title: doc.storageHealthMessage ?? 'File missing from original path',
        className: `${STATUS_CHIP} border border-danger/40 bg-bg-primary/95 text-danger`,
      };
    case 'changed':
      return {
        text: 'Changed',
        title: doc.storageHealthMessage ?? 'File changed on disk',
        className: `${STATUS_CHIP} border border-warning/40 bg-bg-primary/95 text-warning`,
      };
    case 'checking':
      return {
        text: 'Checking...',
        title: doc.storageHealthMessage ?? 'Checking storage health...',
        className: `${STATUS_CHIP} border border-border-subtle bg-bg-primary/95 text-text-secondary`,
      };
    default:
      return null;
  }
}

export function DocumentCard({
  document: doc,
  onOpen,
  onDetails,
}: DocumentCardProps) {
  const preview = useDocumentPreview(doc);
  const { dragProps, dragClass } = useDocumentDragSource(doc.id);
  const progressPercent = doc.readingPosition ? Math.round(doc.readingPosition.progress * 100) : 0;
  const hasStartedReading = Boolean(doc.readingPosition && doc.readingPosition.progress > 0);
  const author = doc.author ?? 'Unknown author';
  const healthChip = storageHealthChip(doc);
  const isLinked = doc.storageMode === 'link';
  const hasStatusRow = healthChip !== null || isLinked;

  return (
    <div
      data-testid={`document-card-${doc.id}`}
      {...dragProps}
      className={`group ml-card-hover relative flex w-full cursor-pointer flex-col overflow-hidden rounded-xl bg-bg-primary ${dragClass}`}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('button')) return;
        onOpen(doc);
      }}
    >
      {/* Unobstructed 2:3 cover surface */}
      <div className="relative aspect-2/3 w-full overflow-hidden bg-bg-surface">
        <DocumentCover document={doc} preview={preview} />

        {hasStatusRow && (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-start gap-1.5 px-2.5 pt-2.5 pr-11">
            {isLinked && (
              <span
                data-testid={`storage-mode-${doc.id}`}
                className={`${STATUS_CHIP} border border-border-subtle bg-bg-primary/95 text-text-secondary shadow-2xs`}
                title="Link in Place"
              >
                Linked
              </span>
            )}
            {healthChip && (
              <span
                data-testid={`health-badge-${doc.id}`}
                className={`${healthChip.className} shadow-2xs`}
                title={healthChip.title}
              >
                <AppIcon name="warning" size={10} className="mr-0.5 inline-block align-[-1px]" />
                {healthChip.text}
              </span>
            )}
          </div>
        )}

        <Button
          variant="overlay"
          size="icon"
          data-testid={`document-menu-${doc.id}`}
          aria-haspopup="dialog"
          aria-label={`More actions for ${doc.title}`}
          title="More document actions"
          onClick={(event) => {
            event.stopPropagation();
            onDetails(doc);
          }}
          className="absolute top-2.5 right-2.5 z-20"
        >
          <AppIcon name="more-horizontal" size={16} />
        </Button>

        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 flex max-w-[calc(100%-20px)] items-center">
          <span
            data-testid={`preview-location-badge-${doc.id}`}
            className="truncate rounded-md bg-black/62 px-1.5 py-0.5 font-mono text-2xs font-medium uppercase leading-[1.25] text-white ring-1 ring-white/15 backdrop-blur-[4px]"
          >
            {preview.locationLabel}
          </span>
        </div>

        {hasStartedReading && (
          <div
            data-testid={`reading-progress-track-${doc.id}`}
            role="progressbar"
            aria-label={`Reading progress for ${doc.title}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            aria-valuetext={`${String(progressPercent)}% read`}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-black/20"
          >
            <div
              data-testid={`reading-progress-bar-${doc.id}`}
              className="h-full bg-accent"
              style={{ width: `${String(progressPercent)}%` }}
            />
          </div>
        )}
      </div>

      {/* Editorial metadata footer below the cover: full 2-line title, single author */}
      <div className="flex flex-1 flex-col justify-between gap-1 border-t border-border-subtle/70 bg-bg-primary px-3 py-2.5">
        <button
          type="button"
          data-testid={`read-doc-${doc.id}`}
          aria-label={`Open ${doc.title}`}
          onClick={() => { onOpen(doc); }}
          className="block w-full rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <span
            data-testid={`document-title-${doc.id}`}
            role="heading"
            aria-level={2}
            className="line-clamp-2 text-sm font-semibold leading-[1.35] text-text-primary transition-colors group-hover:text-accent"
            title={doc.title}
          >
            {doc.title}
          </span>
        </button>
        <span
          data-testid={`document-meta-${doc.id}`}
          className="truncate text-2xs leading-[1.35] text-text-secondary"
          title={author}
        >
          <span data-testid={`document-author-${doc.id}`}>{author}</span>
        </span>
      </div>
    </div>
  );
}
