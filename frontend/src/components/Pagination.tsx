import React from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const BUTTON =
  'min-w-9 px-3 py-2 rounded-lg border border-slate-800 text-sm transition-colors disabled:opacity-40';

// La primera, la última, la actual y sus vecinas
const visiblePages = (page: number, totalPages: number): number[] =>
  Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1
  );

export const Pagination: React.FC<PaginationProps> = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  const pages = visiblePages(page, totalPages);

  return (
    <nav aria-label="Paginación" className="mt-4 flex flex-wrap items-center justify-center gap-2 text-slate-300">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${BUTTON} bg-slate-900 enabled:hover:bg-slate-800`}
      >
        Anterior
      </button>

      {pages.map((n, i) => (
        <React.Fragment key={n}>
          {/* Si se saltea algún número, van puntos suspensivos */}
          {i > 0 && n - pages[i - 1] > 1 && <span className="text-slate-500">…</span>}
          <button
            onClick={() => onChange(n)}
            aria-current={n === page ? 'page' : undefined}
            className={`${BUTTON} ${n === page ? 'bg-red-600 text-white' : 'bg-slate-900 hover:bg-slate-800'}`}
          >
            {n}
          </button>
        </React.Fragment>
      ))}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${BUTTON} bg-slate-900 enabled:hover:bg-slate-800`}
      >
        Siguiente
      </button>
    </nav>
  );
};