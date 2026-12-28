import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { customInstance } from './mutator/custom-instance';
import type { Qr } from '../components/ui/QrCode';

// A person's own Telegram account (apps/telegram in the backend): once connected, the bot
// tells them about new tests and new guides.

export interface TelegramState {
  /** false: this server has no bot */
  available: boolean;
  linked: boolean;
  /** The name in Telegram; empty while not connected */
  name: string;
}

export interface TelegramAddress {
  /** The bot, with a code that is good once */
  url: string;
  qr: Qr;
  expires_at: string;
}

const LINK = '/api/telegram/link/';

/** `waiting`: the person is pressing Start in Telegram now, which only the server learns of. */
export function useTelegram(waiting: boolean) {
  return useQuery({
    queryKey: [LINK],
    queryFn: () => customInstance<TelegramState>({ method: 'GET', url: LINK }),
    refetchInterval: waiting ? 3000 : false,
  });
}

export function useTelegramAddress() {
  return useMutation({
    mutationFn: (language: string) => customInstance<TelegramAddress>({ method: 'POST', url: LINK, data: { language } }),
  });
}

export function useDisconnectTelegram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => customInstance<void>({ method: 'DELETE', url: LINK }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [LINK] }),
  });
}
