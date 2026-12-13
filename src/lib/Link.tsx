import { useCallback, type MouseEvent, type ReactNode } from 'react';
import { navigate } from './navigate';

type LinkProps = {
  to: string;
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
};

export function Link({ to, className, children, ...rest }: LinkProps) {
  const onClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.shiftKey
      ) {
        return;
      }
      e.preventDefault();
      navigate(to);
    },
    [to],
  );

  return (
    <a href={to} onClick={onClick} className={className} {...rest}>
      {children}
    </a>
  );
}
