import type { FC, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  title: string;
  /** One line under the title saying what the form is for */
  lead?: ReactNode;
}

export const FormContainer: FC<Props> = ({ title, lead, children }) => {
  return (
    <div>
      <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.01em]">{title}</h1>
      {lead && <p className="mt-1.5 text-[15px] text-ink-2">{lead}</p>}
      <div className="mt-7">{children}</div>
    </div>
  );
};
