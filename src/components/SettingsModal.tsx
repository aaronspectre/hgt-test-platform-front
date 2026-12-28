import type { FC } from 'react';
import { useI18n } from "../i18n";
import { logout } from "../api/auth";
import { useUsersMeRetrieve } from "../api/generated/respondentWebAPI";
import { positionOf } from "../utils/user";
import { ConnectTelegram } from "./ConnectTelegram";
import { Avatar, Modal } from "./ui";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * "My profile" drawer. The personal data comes from the staff records and cannot be edited here,
 * so it is shown as plain text rather than as a form with nothing to save. Telegram is the one
 * thing people connect here themselves.
 */
export const SettingsModal: FC<Props> = ({ isOpen, onClose }) => {
  const { t, lang } = useI18n();
  const { data: user } = useUsersMeRetrieve();
  const employee = (user as any)?.employee_data as
    { org_name?: string | null; branch?: string | null; department?: string | null } | undefined;

  const rows: [string, string | null | undefined][] = [
    [t('auth.login'), user?.login],
    [t('auth.phone'), user?.phone],
    [t('settings.position'), positionOf(user, lang)],
    [t('settings.organization'), employee?.org_name],
    [t('settings.branch'), employee?.branch],
    [t('settings.department'), employee?.department],
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="drawer"
      title={t('header.myProfile')}
      footer={
        <button type="button" className="btn btn-danger w-full sm:w-auto" onClick={() => { onClose(); logout(); }}>
          {t('settings.logout')}
        </button>
      }
    >
      <div className="flex items-center gap-3 pb-5">
        <Avatar name={user?.name} className="h-12 w-12 text-base" />
        <div className="min-w-0 text-[17px] font-semibold leading-snug">{user?.name || '—'}</div>
      </div>

      <dl className="divide-y divide-line border-y border-line">
        {rows.filter(([, value]) => !!value).map(([label, value]) => (
          <div key={label} className="grid grid-cols-[120px_1fr] gap-3 py-3">
            <dt className="small-label pt-0.5">{label}</dt>
            <dd className="text-sm">{value}</dd>
          </div>
        ))}
      </dl>

      <ConnectTelegram canChange={!!user && !user.is_readonly} />
    </Modal>
  );
};
