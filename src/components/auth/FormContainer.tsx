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
      <h1 className="font-display text-[30px] font-semibold leading-[1.15] tracking-[-0.01em] sm:text-[36px]">{title}</h1>
      {lead && <p className="mt-2.5 text-[15px] text-ink-2">{lead}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
};
