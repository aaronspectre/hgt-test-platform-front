import { useQuery } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';

// Candidates from an Excel file (apps/users/candidate_import.py in the backend): open the
// access of many at once, with one password and one access time, or end it. The server reads
// the file at once and applies its rows in the background; the page asks how far it got.

export type ImportKind = 'open' | 'end';
export type ImportState = 'queued' | 'running' | 'done' | 'failed';

export interface LeftOutRow {
  /** The row in the file; the first row holds the column names */
  row: number;
  /** As written in the file */
  pinfl: string;
  name: string;
  code: 'pinfl' | 'no_name' | 'long_name' | 'twice' | 'employee' | 'not_found';
  /** In the page's language */
  reason: string;
}

export interface CandidateImport {
  id: number;
  kind: ImportKind;
  state: ImportState;
  file_name: string;
  created_at: string;
  created_by_name: string;
  started_at: string | null;
  finished_at: string | null;
  access_hours: number | null;
  /** open: the end of every account's access, set when the rows start being applied */
  access_until: string | null;
  rows_read: number;
  rows_to_apply: number;
  rows_applied: number;
  created: number;
  reopened: number;
  ended: number;
  already_ended: number;
  left_out_count: number;
  failed: boolean;
  /** The first rows left out, once the import is over */
  left_out?: LeftOutRow[];
}

export interface CandidateFileForm {
  kind: ImportKind;
  file: File;
  password?: string;
  accessHours?: number;
}

export const IMPORTS_URL = '/api/moderator/candidate-imports/';
const IMPORTS_KEY = 'candidate-imports';

/** Its rows are still waiting or being applied */
export const importRunning = (job?: CandidateImport | null) =>
  !!job && (job.state === 'queued' || job.state === 'running');

/** The last imports, newest first */
export function useCandidateImports() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [IMPORTS_KEY, 'list', lang],
    queryFn: () => customInstance<CandidateImport[]>({ method: 'GET', url: IMPORTS_URL }),
    // One of them is still going: see it end
    refetchInterval: (query) => (query.state.data?.some(importRunning) ? 3000 : false),
  });
}

/** One import, asked for every 1.5 s while its rows are applied */
export function useCandidateImport(id: number | null) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: [IMPORTS_KEY, 'one', lang, id],
    queryFn: () => customInstance<CandidateImport>({ method: 'GET', url: `${IMPORTS_URL}${id}/` }),
    enabled: id !== null,
    refetchInterval: (query) => (importRunning(query.state.data) ? 1500 : false),
  });
}

export const sendCandidateFile = (form: CandidateFileForm, onProgress: (share: number) => void) => {
  const body = new FormData();
  body.append('kind', form.kind);
  body.append('file', form.file);
  if (form.kind === 'open') {
    body.append('password', form.password ?? '');
    body.append('access_hours', String(form.accessHours ?? ''));
  }
  return customInstance<CandidateImport>({
    method: 'POST',
    url: IMPORTS_URL,
    data: body,
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ loaded, total }) => { if (total) onProgress(loaded / total); },
  });
};

export const fetchCandidateSample = (kind: ImportKind) =>
  customInstance<Blob>({ method: 'GET', url: `${IMPORTS_URL}sample/`, params: { kind }, responseType: 'blob' });

export const fetchLeftOutRows = (id: number) =>
  customInstance<Blob>({ method: 'GET', url: `${IMPORTS_URL}${id}/left-out/`, responseType: 'blob' });

/** The server's reasons by field ({file: [...], password: [...]}), or null without an answer */
export const importErrors = (error: unknown): Record<string, string> | null => {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  if (!data || typeof data !== 'object') return null;
  const reasons: Record<string, string> = {};
  for (const [field, value] of Object.entries(data as Record<string, unknown>)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === 'string') reasons[field] = first;
  }
  return Object.keys(reasons).length ? reasons : null;
};
