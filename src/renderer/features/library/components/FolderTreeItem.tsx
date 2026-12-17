import { useState } from 'react';
import type { FolderTree, Folder } from '@shared/types/document';
import { AppIcon } from '../../../components/AppIcon';
import { useLibraryDropTarget, type FileDropHandler } from '../use-file-drop';

type FolderTreeItemProps = {
  readonly node: FolderTree;
  readonly depth?: number;
  readonly selectedFolderId: string | null;
  readonly onSelect: (folderId: string) => void;
  readonly onNewSubfolder: (parentFolderId: string) => void;
  readonly onRename: (folder: Folder) => void;
  readonly onDelete: (folder: Folder) => void;
  /** Accepts a book dropped on this folder. */
  readonly onDropDocument: (documentId: string, folderId: string) => void;
  /** Imports files from the system dropped on this folder into it. */
  readonly fileDrop?: FileDropHandler<string> | undefined;
};

export function FolderTreeItem({
  node,
  depth = 0,
  selectedFolderId,
  onSelect,
  onNewSubfolder,
  onRename,
  onDelete,
  onDropDocument,
  fileDrop,
}: FolderTreeItemProps) {
  const [expanded, setExpanded] = useState(true);
  const { dropProps, dropClass } = useLibraryDropTarget(onDropDocument, node.id, fileDrop);
  const isSelected = selectedFolderId === node.id;
  const hasChildren = node.children.length > 0;
  const childListId = `folder-children-${node.id}`;

  return (
    <li className="flex flex-col select-none">
      <div
        data-testid={`folder-drop-target-${node.id}`}
        {...dropProps}
        className={`group relative flex min-h-8 items-center justify-between rounded-md py-1 pr-2 text-sm transition-colors ${
          isSelected
            ? 'bg-bg-surface font-semibold text-text-primary'
            : 'text-text-secondary hover:bg-bg-surface hover:text-text-primary'
        } ${dropClass}`}
        style={{ paddingLeft: `${String(depth * 14 + 4)}px` }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1">
          {hasChildren ? (
            <button
              type="button"
              aria-label={expanded ? 'Collapse folder' : 'Expand folder'}
              aria-expanded={expanded}
              aria-controls={childListId}
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-text-secondary hover:text-text-primary"
            >
              <AppIcon name={expanded ? 'disclosure-expanded' : 'disclosure-collapsed'} size={12} />
            </button>
          ) : (
            <span className="h-6 w-4 shrink-0" />
          )}

          <button
            type="button"
            data-testid={`folder-item-${node.id}`}
            aria-current={isSelected ? 'page' : undefined}
            onClick={() => {
              onSelect(node.id);
            }}
            className="flex min-h-6 min-w-0 flex-1 items-center gap-2 truncate rounded-sm text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            <AppIcon name="folder" size={15} className="shrink-0" />
            <span className="truncate">{node.name}</span>
          </button>
        </div>

        {node.documentCount > 0 && (
          <span
            data-testid={`folder-count-${node.id}`}
            className="ml-1.5 shrink-0 rounded-full bg-border-subtle/80 px-1.5 py-0.5 text-2xs tabular-nums text-text-secondary group-hover:opacity-0 group-focus-within:opacity-0"
          >
            {node.documentCount}
          </span>
        )}

        {/* Overlay actions only take space on hover/focus so folder names keep full sidebar width at rest. */}
        <div className="pointer-events-none absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-md bg-bg-surface pl-1.5 opacity-0 shadow-[-8px_0_10px_var(--bg-surface)] transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
          <button
            type="button"
            title="New Subfolder"
            aria-label={`Add subfolder to ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onNewSubfolder(node.id);
            }}
            className="flex h-6 w-6 items-center justify-center rounded-sm text-text-secondary hover:bg-border-subtle hover:text-text-primary"
          >
            <AppIcon name="folder-add" size={13} />
          </button>
          <button
            type="button"
            title="Rename Folder"
            aria-label={`Rename ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onRename(node);
            }}
            className="flex h-6 w-6 items-center justify-center rounded-sm text-text-secondary hover:bg-border-subtle hover:text-text-primary"
          >
            <AppIcon name="rename" size={13} />
          </button>
          <button
            type="button"
            title="Delete Folder"
            aria-label={`Delete ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(node);
            }}
            className="flex h-6 w-6 items-center justify-center rounded-sm text-danger hover:bg-border-subtle"
          >
            <AppIcon name="delete" size={13} />
          </button>
        </div>
      </div>

      {hasChildren && expanded && (
        <ul id={childListId} aria-label={`Subfolders of ${node.name}`} className="flex flex-col">
          {node.children.map((child) => (
            <FolderTreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedFolderId={selectedFolderId}
              onSelect={onSelect}
              onNewSubfolder={onNewSubfolder}
              onRename={onRename}
              onDelete={onDelete}
              onDropDocument={onDropDocument}
              fileDrop={fileDrop}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
