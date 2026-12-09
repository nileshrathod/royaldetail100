import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from './SeoHead';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <Fragment key={item.path}>
              {idx > 0 ? <li aria-hidden="true">/</li> : null}
              <li>
                {isLast ? (
                  <span aria-current="page" className="text-[var(--text-primary)] font-medium">
                    {item.name}
                  </span>
                ) : (
                  <Link
                    to={item.path}
                    className="hover:text-[var(--text-primary)] transition-colors underline-offset-4 hover:underline"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
