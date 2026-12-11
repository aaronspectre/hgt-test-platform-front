import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import { useI18n } from '../i18n';

export interface UsefulResource {
  id: number;
  title: string;
  description?: string | null;
  resource_type: 'folder' | 'file' | 'link';
  url: string | null;
  file: string | null;
  file_extension: string | null;
  parent: number | null;
  order: number;
  /** How many items sit directly in a folder (roots and children lists send it) */
  children_count?: number;
}

const STALE_TIME = 5 * 60 * 1000;

const fetchResourceRoots = () =>
  customInstance<UsefulResource[]>({ method: 'GET', url: '/api/resources/roots/' });

const fetchResourceChildren = (parentId: number) =>
  customInstance<UsefulResource[]>({ method: 'GET', url: `/api/resources/${parentId}/children/` });

const childrenKey = (parentId: number | null, lang: string) => ['/api/resources/children/', parentId, lang];

export function useResourceRoots() {
  const { lang } = useI18n();
  return useQuery({
    queryKey: ['/api/resources/roots/', lang],
    queryFn: fetchResourceRoots,
    staleTime: STALE_TIME,
  });
}

export function useResourceChildren(parentId: number | null) {
  const { lang } = useI18n();
  return useQuery({
    queryKey: childrenKey(parentId, lang),
    queryFn: () => fetchResourceChildren(parentId!),
    enabled: parentId !== null,
    staleTime: STALE_TIME,
  });
}

/** Loads a folder's items ahead (on hover or focus), so it opens with them already there */
export function usePrefetchResourceChildren() {
  const { lang } = useI18n();
  const queryClient = useQueryClient();
  return useCallback(
    (parentId: number) =>
      queryClient.prefetchQuery({
        queryKey: childrenKey(parentId, lang),
        queryFn: () => fetchResourceChildren(parentId),
        staleTime: STALE_TIME,
      }),
    [queryClient, lang],
  );
}
