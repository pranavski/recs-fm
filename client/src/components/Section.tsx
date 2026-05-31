import type { ReactNode } from 'react';

interface Props {
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
}

export function Section({ title, subtitle, children }: Props) {
  return (
    <section className="section">
      <header className="section__header">
        <h2 className="section__title">{title}</h2>
        {subtitle && <p className="section__subtitle">{subtitle}</p>}
      </header>
      <div className="grid">{children}</div>
    </section>
  );
}
