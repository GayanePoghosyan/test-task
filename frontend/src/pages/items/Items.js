import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useItemsList } from '../../hooks/useItemsList';
import { useItemStats } from '../../hooks/useItemStats';
import ItemRow from '../../components/ItemRow';
import ItemsSkeleton from '../../components/ItemsSkeleton';
import { formatPrice } from '../../utils/price';
import './Items.css';

function Items() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const debouncedQuery = useDebouncedValue(query);
  const { data, loading, error, reload } = useItemsList(page, debouncedQuery);
  const { stats, loading: statsLoading } = useItemStats();

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery]);

  const itemsList = data?.items || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total ?? 0;
  const showSkeleton = loading && itemsList.length === 0;
  const isRefreshing = loading && itemsList.length > 0;

  return (
    <main className="items-page">
      <header className="items-hero">
        <div>
          <h1>Items</h1>
          <p className="items-subtitle">Search and browse the catalog</p>
        </div>

        {!showSkeleton && !error && (
          <div className="items-stats" aria-live="polite">
            <div className="items-stat">
              <span className="items-stat-value">{total}</span>
              <span className="items-stat-label">total items</span>
            </div>
            <div className="items-stat items-stat--price">
              <span className="items-stat-value">
                {statsLoading ? '—' : formatPrice(stats?.averagePrice ?? 0)}
              </span>
              <span className="items-stat-label">avg price</span>
            </div>
          </div>
        )}
      </header>

      <div className="items-toolbar">
        <div className="search-field">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search items"
            className="search-input"
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="items-error-card" role="alert">
          <p>{error}</p>
          <button type="button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {showSkeleton ? (
        <ItemsSkeleton />
      ) : !error && itemsList.length === 0 ? (
        <div className="items-empty">
          <p className="items-empty-title">No items found.</p>
          <p className="items-empty-text">
            {debouncedQuery
              ? `Nothing matches "${debouncedQuery}". Try a different search.`
              : 'Get started by adding your first item to the catalog.'}
          </p>
          {!debouncedQuery && (
            <Link to="/items/new" className="items-empty-action">
              Add item
            </Link>
          )}
        </div>
      ) : !error && (
        <section className="items-card" aria-busy={isRefreshing}>
          <div className="items-list-header">
            <span>Name</span>
            <span>Category</span>
            <span>Price</span>
            <span className="sr-only">View</span>
          </div>

          <div className={`list-wrapper${isRefreshing ? ' list-wrapper--refreshing' : ''}`}>
            {itemsList.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </div>

          <footer className="pagination-bar">
            <p className="pagination-summary">
              Page {page} of {totalPages}
              <span className="pagination-total"> · {total} total</span>
              {isRefreshing && <span className="updating-indicator">Updating…</span>}
            </p>

            <div className="pagination-controls">
              <button
                type="button"
                className="pagination-btn"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="pagination-btn pagination-btn--primary"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </footer>
        </section>
      )}
    </main>
  );
}

export default Items;
