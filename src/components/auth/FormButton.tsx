import type { FC } from 'react';
import { Spinner } from '../ui';

interface Props {
  isLoading: boolean
  title: string
}

export const FormButton: FC<Props> = ({ isLoading, title }) => {
  return (
    <button type="submit" disabled={isLoading} className="btn btn-primary btn-xl w-full">
      {isLoading && <Spinner className="h-4 w-4" />}
      {title}
    </button>
  );
};
