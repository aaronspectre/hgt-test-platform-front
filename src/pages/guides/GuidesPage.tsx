import type { FC, MouseEvent, ReactNode } from 'react';
import { useState } from 'react';
import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  ArrowUturnLeftIcon,
  ChevronRightIcon,
  DocumentTextIcon,
  EyeIcon,
  FilmIcon,
  FolderIcon,
  LinkIcon,
  PhotoIcon,
  PresentationChartBarIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n';
import type { BreadcrumbItem } from './guidesData';
import type { UsefulResource } from '../../api/resources';
import { useResourceRoots, useResourceChildren } from '../../api/resources';
import { EmptyBlock, ErrorBlock, Modal, Page } from '../../components/ui';

// The server also sends a description for each item; the shared type does not list it yet
type GuideResource = UsefulResource & { description?: string | null };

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

// One line of the listing. Rows that do a single thing (open a folder, follow a link, download) are clickable as a whole.
const ROW = 'flex w-full items-center gap-3 px-4 py-3 text-left sm:gap-4 sm:px-5';
const ROW_ACTION = `${ROW} transition-colors hover:bg-sunken/55 focus-visible:-outline-offset-2`;
const ROW_ICON = 'h-6 w-6 shrink-0 text-ink-3';
// On phones the buttons on the right keep only their icon
const ACTION = 'btn btn-sm shrink-0 max-sm:w-8 max-sm:px-0';

const RowText: FC<{ kind: string; title: string; description?: string | null; extension?: string | null }> = ({
  kind,
  title,
  description,
  extension,
}) => (
  <span className="min-w-0 flex-1">
    <span className="block break-words text-[15px] font-medium leading-snug text-ink">
      <span className="sr-only">{kind}: </span>
      {title}
    </span>
    {(extension || description) && (
      <span className="mt-0.5 block break-words text-[13px] leading-snug text-ink-2">
        {extension && <span className="small-label mr-2">{extension}</span>}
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

const FolderRow: FC<{ resource: GuideResource; onClick: () => void }> = ({ resource, onClick }) => {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onClick} className={ROW_ACTION}>
      <FolderIcon className="h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
      <RowText kind={t('results.guides.folder')} title={resource.title} description={resource.description} />
      <ChevronRightIcon className="h-5 w-5 shrink-0 text-ink-3" aria-hidden="true" />
    </button>
  );
};

const FileRow: FC<{
  resource: GuideResource;
  onPreview: (resource: UsefulResource) => void;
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
      extension={resource.file_extension}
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

const LinkRow: FC<{ resource: GuideResource }> = ({ resource }) => {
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

const Breadcrumb: FC<{
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (index: number) => void;
}> = ({ breadcrumbs, onNavigate }) => {
  const { t } = useI18n();
  const crumbs: { label: string; onClick?: () => void }[] = [
    { label: t('nav.guides'), onClick: breadcrumbs.length > 0 ? () => onNavigate(-1) : undefined },
  ];

  breadcrumbs.forEach((item, i) => {
    crumbs.push({
      label: item.title,
      onClick: i < breadcrumbs.length - 1 ? () => onNavigate(i) : undefined,
    });
  });

  return (
    <nav aria-label={t('results.guides.path')} className="min-w-0 flex-1">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
        {crumbs.map((crumb, i) => (
          <li key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRightIcon className="h-4 w-4 shrink-0 text-ink-3" aria-hidden="true" />}
            {crumb.onClick ? (
              <button type="button" onClick={crumb.onClick} className="link text-left">
                {crumb.label}
              </button>
            ) : (
              <span className="break-words font-semibold text-ink" aria-current="page">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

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
  const [parentId, setParentId] = useState<number | null>(null);
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbItem[]>([]);

  const [previewResource, setPreviewResource] = useState<UsefulResource | null>(null);

  const rootsQuery = useResourceRoots();
  const childrenQuery = useResourceChildren(parentId);

  const isRoot = parentId === null;
  const query = isRoot ? rootsQuery : childrenQuery;
  const resources: GuideResource[] = query.data ?? [];

  const folders = resources.filter((r) => r.resource_type === 'folder');
  const files = resources.filter((r) => r.resource_type === 'file');
  const links = resources.filter((r) => r.resource_type === 'link');
  // The top level keeps the order it comes in; inside a folder: folders first, then files, then links
  const rows = isRoot ? resources : [...folders, ...files, ...links];

  const handleNavigate = (resource: UsefulResource) => {
    setBreadcrumbs((prev) => [...prev, { id: resource.id, title: resource.title }]);
    setParentId(resource.id);
  };

  const handleBreadcrumbNavigate = (index: number) => {
    if (index === -1) {
      setParentId(null);
      setBreadcrumbs([]);
    } else {
      const target = breadcrumbs[index];
      setParentId(target.id);
      setBreadcrumbs((prev) => prev.slice(0, index + 1));
    }
  };

  // One level up; the row that calls it is shown only inside a folder
  const handleBack = () => {
    if (breadcrumbs.length <= 1) {
      setParentId(null);
      setBreadcrumbs([]);
    } else {
      const parent = breadcrumbs[breadcrumbs.length - 2];
      setParentId(parent.id);
      setBreadcrumbs((prev) => prev.slice(0, -1));
    }
  };

  return (
    <Page hero title={t('guides.title')} subtitle={t('guides.subtitle')}>
      <section className="panel overflow-hidden">
        <div className="panel-head">
          <Breadcrumb breadcrumbs={breadcrumbs} onNavigate={handleBreadcrumbNavigate} />
          {query.isSuccess && rows.length > 0 && <span className="small-label shrink-0 tabular-nums">{rows.length}</span>}
        </div>

        {!isRoot && (
          <button type="button" onClick={handleBack} className={`${ROW_ACTION} border-b border-line`}>
            <ArrowUturnLeftIcon className={ROW_ICON} aria-hidden="true" />
            <span className="text-sm font-medium text-ink-2">{t('guides.back')}</span>
          </button>
        )}

        {query.isLoading && <LoadingRows />}
        {query.isError && <ErrorBlock onRetry={() => query.refetch()} />}
        {query.isSuccess && (rows.length === 0 ? (
          <EmptyBlock
            title={t(isRoot ? 'results.guides.empty' : 'results.guides.emptyFolder')}
            description={isRoot ? undefined : t('guides.placeholder')}
          />
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((resource) => (
              <li key={resource.id}>
                {resource.resource_type === 'folder' ? (
                  <FolderRow resource={resource} onClick={() => handleNavigate(resource)} />
                ) : resource.resource_type === 'file' ? (
                  <FileRow resource={resource} onPreview={setPreviewResource} />
                ) : (
                  <LinkRow resource={resource} />
                )}
              </li>
            ))}
          </ul>
        ))}
      </section>

      {previewResource && (
        <MediaPreviewModal resource={previewResource} onClose={() => setPreviewResource(null)} />
      )}
    </Page>
  );
};

export default GuidesPage;
