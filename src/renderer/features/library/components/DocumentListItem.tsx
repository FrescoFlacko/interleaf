import type { DocumentMetadata } from '@shared/types/document';
import { AppIcon } from '../../../components/AppIcon';
import { DocumentSourceBadge } from './DocumentSourceBadge';
import { formatBadgeClass, formatFileSize } from '../document-format';

type DocumentListItemProps = {
  readonly document: DocumentMetadata;
  readonly onOpen: (document: DocumentMetadata) => void;
  readonly onDetails: (document: DocumentMetadata) => void;
};

function shortFormatLabel(format: DocumentMetadata['format']): string {
  return format === 'markdown' ? 'MD' : format.toUpperCase();
}

export function DocumentListItem({ document: doc, onOpen, onDetails }: DocumentListItemProps) {
  const progressPercent = doc.readingPosition ? Math.round(doc.readingPosition.progress * 100) : 0;

  return (
    <div
      data-testid={`document-row-${doc.id}`}
      className="group grid cursor-pointer grid-cols-[minmax(0,1fr)_88px_76px_72px_92px_64px] items-center gap-3 border-b border-border-subtle/60 px-4 py-2 text-xs transition-colors last:border-b-0 hover:bg-bg-surface/80"
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('button')) return;
        onOpen(doc);
      }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`inline-flex w-12 shrink-0 items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-2xs font-semibold uppercase tracking-wide ${formatBadgeClass(
            doc.format
          )}`}
          title={doc.format.toUpperCase()}
        >
          {shortFormatLabel(doc.format)}
        </span>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            data-testid={`read-row-doc-${doc.id}`}
            aria-label={`Open ${doc.title}`}
            onClick={() => { onOpen(doc); }}
            className="inline-flex min-h-7 max-w-full items-center truncate rounded-sm py-0.5 text-left text-sm font-medium text-text-primary transition-colors group-hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring"
            title={doc.title}
          >
            {doc.title}
          </button>
          <p className="mt-0.5 truncate text-2xs text-text-secondary">
            {doc.author ?? 'Unknown author'}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-2xs text-text-secondary">
        <DocumentSourceBadge source={doc.source} docId={doc.id} />
        {doc.storageMode === 'link' ? (
          <span className="rounded-md border border-border-subtle bg-bg-primary px-1.5 py-0.5 text-text-secondary">
            Linked
          </span>
        ) : (
          doc.storageHealth !== 'missing' &&
          doc.storageHealth !== 'changed' &&
          doc.storageHealth !== 'checking' && (
            <span className="text-text-secondary">Managed</span>
          )
        )}
        {doc.storageHealth === 'missing' && (
          <span className="rounded-md border border-danger/40 bg-danger/10 px-1.5 py-0.5 font-medium text-danger">
            Missing
          </span>
        )}
        {doc.storageHealth === 'changed' && (
          <span className="rounded-md border border-warning/40 bg-warning/10 px-1.5 py-0.5 font-medium text-warning">
            Changed
          </span>
        )}
        {doc.storageHealth === 'checking' && (
          <span className="rounded-md border border-border-subtle bg-bg-surface px-1.5 py-0.5 text-text-secondary">
            Checking…
          </span>
        )}
      </div>

      <div className="text-right tabular-nums text-text-secondary">
        {doc.readingPosition && doc.readingPosition.progress > 0 ? (
          <span className="font-medium text-text-primary">{progressPercent}%</span>
        ) : (
          <span>—</span>
        )}
      </div>

      <div className="text-right tabular-nums text-text-secondary">
        {formatFileSize(doc.fileSize)}
      </div>

      <div className="text-right tabular-nums text-text-secondary">
        {new Date(doc.createdAt).toLocaleDateString()}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          data-testid={`document-menu-${doc.id}`}
          aria-haspopup="dialog"
          aria-label={`More actions for ${doc.title}`}
          title="More document actions"
          onClick={(event) => {
            event.stopPropagation();
            onDetails(doc);
          }}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-border-subtle/70 hover:text-text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring"
        >
          <AppIcon name="more-horizontal" size={15} />
        </button>
      </div>
    </div>
  );
}
