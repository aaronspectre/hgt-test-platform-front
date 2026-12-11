import type { FC, MouseEvent, ReactNode } from 'react';
import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  ChevronDownIcon,
  DocumentTextIcon,
  EyeIcon,
  FilmIcon,
  FolderIcon,
  FolderOpenIcon,
  LinkIcon,
  PhotoIcon,
  PresentationChartBarIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n';
import type { UsefulResource } from '../../api/resources';
import { usePrefetchResourceChildren, useResourceChildren, useResourceRoots } from '../../api/resources';
import { EASE_OUT, EmptyBlock, ErrorBlock, Modal, Page } from '../../components/ui';

type OnPreview = (resource: UsefulResource) => void;

const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv']);
const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp']);
const SLIDES_EXTENSIONS = new Set(['ppt', 'pptx']);
const SHEET_EXTENSIONS = new Set(['xls', 'xlsx', 'csv']);

function getMediaType(ext: string | null): 'video' | 'image' | null {
  const e = ext?.toLowerCase().replace(/^\./, '') ?? '';
  if (VIDEO_EXTENSIONS.has(e)) return 'video';
  if (IMAGE_EXTENSIONS.has(e)) return 'image';
  return null;
}

// One line of the listing. Rows that do a single thing (open or close a folder, follow a link, download) are clickable as a whole.
const ROW = 'flex w-full items-center gap-3 px-4 py-3 text-left sm:gap-4 sm:px-5';
const ROW_ACTION = `${ROW} transition-colors hover:bg-sunken/55 focus-visible:-outline-offset-2`;
const ROW_ICON = 'h-6 w-6 shrink-0 text-ink-3';
// On phones the buttons on the right keep only their icon
const ACTION = 'btn btn-sm shrink-0 max-sm:w-8 max-sm:px-0';

// `meta` is the short grey note before the description: a file's extension, a folder's item count
const RowText: FC<{ kind: string; title: string; description?: string | null; meta?: string | null }> = ({
  kind,
  title,
  description,
  meta,
}) => (
  <span className="min-w-0 flex-1">
    <span className="block break-words text-[15px] font-medium leading-snug text-ink">
      <span className="sr-only">{kind}: </span>
      {title}
    </span>
    {(meta || description) && (
      <span className="mt-0.5 block break-words text-[13px] leading-snug text-ink-2">
        {meta && <span className="small-label mr-2">{meta}</span>}
        {description}
      </span>
    )}
  </span>
);

const ActionLabel: FC<{ icon: ReactNode; children: ReactNode }> = ({ icon, children }) => (
  <>
    {icon}
    <span className="max-sm:sr-only">{children}</span>
  </>
);

const FileIcon: FC<{ extension: string | null }> = ({ extension }) => {
  const ext = extension?.toLowerCase().replace(/^\./, '') ?? '';
  const Icon = SLIDES_EXTENSIONS.has(ext) ? PresentationChartBarIcon : SHEET_EXTENSIONS.has(ext) ? TableCellsIcon : DocumentTextIcon;
  return <Icon className={ROW_ICON} aria-hidden="true" />;
};

const MediaPreviewModal: FC<{
  resource: UsefulResource;
  onClose: () => void;
}> = ({ resource, onClose }) => {
  const { t } = useI18n();
  const mediaType = getMediaType(resource.file_extension);

  return (
    <Modal isOpen onClose={onClose} title={resource.title} size="xl">
      {mediaType === 'video' && (
        <video
          src={resource.file!}
          controls
          autoPlay
          className="block max-h-[75dvh] w-full rounded-control bg-charcoal-deep"
        >
          {t('results.video.tagUnsupported')}
        </video>
      )}
      {mediaType === 'image' && (
        <img
          src={resource.file!}
          alt={resource.title}
          className="mx-auto block max-h-[75dvh] max-w-full rounded-control object-contain"
        />
      )}
    </Modal>
  );
};

const FileRow: FC<{
  resource: UsefulResource;
  onPreview: OnPreview;
}> = ({ resource, onPreview }) => {
  const { t } = useI18n();
  const mediaType = getMediaType(resource.file_extension);
  const isMedia = mediaType !== null;

  const handleDownload = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = resource.file;
    if (!url) return;
    try {
      const res = await fetch(url);
      // An error page is not saved as the file: the browser opens the address instead (REVIEW.md L21)
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      // The server sends the extension with its dot (".pdf"): one dot, not "Title..pdf"
      const extension = (resource.file_extension ?? '').replace(/^\.+/, '');
      a.download = extension ? `${resource.title}.${extension}` : (resource.title ?? '');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    if (!resource.file) return;
    if (isMedia) {
      onPreview(resource);
    }
  };

  const text = (
    <RowText
      kind={t('results.guides.file')}
      title={resource.title}
      description={resource.description}
      meta={resource.file_extension}
    />
  );

  // Media files: the title opens the preview, with separate view and download buttons
  if (isMedia) {
    const MediaIcon = mediaType === 'video' ? FilmIcon : PhotoIcon;
    return (
      <div className={ROW}>
        <button type="button" onClick={handleClick} className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4">
          <MediaIcon className={ROW_ICON} aria-hidden="true" />
          {text}
        </button>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={handleClick} className={`${ACTION} btn-outline`}>
            <ActionLabel icon={<EyeIcon className="h-4 w-4" aria-hidden="true" />}>{t('guides.view')}</ActionLabel>
          </button>
          <button type="button" onClick={handleDownload} className={`${ACTION} btn-ghost`}>
            <ActionLabel icon={<ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}>{t('guides.download')}</ActionLabel>
          </button>
        </div>
      </div>
    );
  }

  // Non-media files: download only
  return (
    <a href={resource.file ?? '#'} onClick={handleDownload} className={ROW_ACTION}>
      <FileIcon extension={resource.file_extension} />
      {text}
      <span className={`${ACTION} btn-outline`}>
        <ActionLabel icon={<ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />}>{t('guides.download')}</ActionLabel>
      </span>
    </a>
  );
};

const LinkRow: FC<{ resource: UsefulResource }> = ({ resource }) => {
  const { t } = useI18n();
  return (
    <a
      href={resource.url ?? '#'}
      target="_blank"
      rel="noopener noreferrer"
      className={ROW_ACTION}
    >
      <LinkIcon className={ROW_ICON} aria-hidden="true" />
      <RowText kind={t('results.guides.link')} title={resource.title} description={resource.description} />
      <span className={`${ACTION} btn-outline`}>
        <ActionLabel icon={<ArrowTopRightOnSquareIcon className="h-4 w-4" aria-hidden="true" />}>
          {t('results.guides.open')}
        </ActionLabel>
      </span>
      <span className="sr-only">({t('results.guides.newTab')})</span>
    </a>
  );
};

/** "3 ta material" / "3 материала": Russian needs the plural form that goes with the number */
function itemsLabel(t: (key: string, params?: Record<string, number>) => string, lang: string, count: number) {
  if (count === 0) return t('guides.items.none');
  const form = new Intl.PluralRules(lang === 'ru' ? 'ru' : 'uz').select(count);
  return t(form === 'one' ? 'guides.items.one' : form === 'few' ? 'guides.items.few' : 'guides.items.many', { n: count });
}

/** A folder opens in place, under its own row, and closes the same way; folders inside it open inside it */
const FolderItem: FC<{ resource: UsefulResource; onPreview: OnPreview }> = ({ resource, onPreview }) => {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const prefetch = usePrefetchResourceChildren();
  const contentId = useId();
  const count = resource.children_count;
  // Its items are asked for as the pointer or the keyboard reaches the row, so they are there when it opens
  const loadAhead = () => {
    if (!open && count !== 0) void prefetch(resource.id);
  };
  const Icon = open ? FolderOpenIcon : FolderIcon;

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? contentId : undefined}
        onClick={() => setOpen((value) => !value)}
        onPointerEnter={loadAhead}
        onFocus={loadAhead}
        className={`${ROW_ACTION} ${open ? 'bg-sunken/45' : ''}`}
      >
        <Icon className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
        <RowText
          kind={t('results.guides.folder')}
          title={resource.title}
          description={resource.description}
          meta={count === undefined ? null : itemsLabel(t, lang, count)}
        />
        <ChevronDownIcon
          className={`h-5 w-5 shrink-0 text-ink-3 transition-transform duration-300 ease-out motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="items"
            id={contentId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <FolderItems parentId={resource.id} onPreview={onPreview} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/** What an open folder holds: folders first, then files, then links, set in under the folder's icon */
const FolderItems: FC<{ parentId: number; onPreview: OnPreview }> = ({ parentId, onPreview }) => {
  const { t } = useI18n();
  const query = useResourceChildren(parentId);
  const items = query.data ?? [];
  const rows = [
    ...items.filter((r) => r.resource_type === 'folder'),
    ...items.filter((r) => r.resource_type === 'file'),
    ...items.filter((r) => r.resource_type === 'link'),
  ];

  return (
    <div className="border-t border-line bg-sunken/25">
      <div className="ml-7 border-l-2 border-brand/30 sm:ml-8">
        {query.isLoading && <LoadingRows />}
        {query.isError && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm text-ink-2 sm:px-5" role="alert">
            <span>{t('guides.error')}</span>
            <button type="button" onClick={() => query.refetch()} className="link">
              {t('guides.retry')}
            </button>
          </div>
        )}
        {query.isSuccess &&
          (rows.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-3 sm:px-5">{t('results.guides.emptyFolder')}</p>
          ) : (
            <ResourceList rows={rows} onPreview={onPreview} />
          ))}
      </div>
    </div>
  );
};

const ResourceList: FC<{ rows: UsefulResource[]; onPreview: OnPreview }> = ({ rows, onPreview }) => (
  <ul className="divide-y divide-line">
    {rows.map((resource) => (
      <li key={resource.id}>
        {resource.resource_type === 'folder' ? (
          <FolderItem resource={resource} onPreview={onPreview} />
        ) : resource.resource_type === 'file' ? (
          <FileRow resource={resource} onPreview={onPreview} />
        ) : (
          <LinkRow resource={resource} />
        )}
      </li>
    ))}
  </ul>
);

const LoadingRows: FC = () => {
  const { t } = useI18n();
  return (
    <div className="divide-y divide-line" role="status" aria-label={t('loading')}>
      {['w-1/2', 'w-2/3', 'w-2/5'].map((width) => (
        <div key={width} className="flex items-center gap-4 px-5 py-4">
          <div className="skeleton h-6 w-6 shrink-0" />
          <div className={`skeleton h-4 ${width}`} />
        </div>
      ))}
    </div>
  );
};

const GuidesPage: FC = () => {
  const { t } = useI18n();
  const [previewResource, setPreviewResource] = useState<UsefulResource | null>(null);
  const query = useResourceRoots();
  // The top level keeps the order the server gives it
  const rows = query.data ?? [];

  return (
    <Page hero title={t('guides.title')} subtitle={t('guides.subtitle')}>
      <section className="panel overflow-hidden" aria-label={t('guides.title')}>
        {query.isLoading && <LoadingRows />}
        {query.isError && <ErrorBlock onRetry={() => query.refetch()} />}
        {query.isSuccess &&
          (rows.length === 0 ? (
            <EmptyBlock title={t('results.guides.empty')} />
          ) : (
            <ResourceList rows={rows} onPreview={setPreviewResource} />
          ))}
      </section>

      {previewResource && <MediaPreviewModal resource={previewResource} onClose={() => setPreviewResource(null)} />}
    </Page>
  );
};

export default GuidesPage;
