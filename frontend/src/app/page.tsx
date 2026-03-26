'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { searchInventory, getCategories, InventoryItem, SearchParams } from '@/lib/api';
import styles from './page.module.css';

const CATEGORY_COLORS: Record<string, string> = {
  Construction: '#f5a623',
  Machinery: '#4a90d9',
  Electrical: '#c8f135',
  Safety: '#e85d7a',
};

export default function HomePage() {

  const isInitialLoad = useRef(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);
  const debounceTimer = useRef<NodeJS.Timeout>();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);

  const [pagination, setPagination] = useState<any | null>(null);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories(['Construction', 'Machinery', 'Electrical', 'Safety']));
    // Load all results on mount
    if (isInitialLoad.current) {
      doSearch({});
      isInitialLoad.current = false;
    }
  }, []);

  const doSearch = useCallback(
    async (params: SearchParams, pageNumber = 1) => {
      if (loading) return; //  prevent duplicate
      setLoading(true);
      setError('');

      try {
        const res = await searchInventory({
          ...params,
          page: pageNumber,
          limit: pageSize,
        });

        setResults(res.data || []);
        setPagination(res.pagination || null);
        setPage(res.pagination?.page || 1);

        setSearched(true);

      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Search failed');
        setResults([]);
        setPagination(null);
      } finally {
        setLoading(false);
      }
    },
    [pageSize]
  );

  // Debounced auto-search on any filter change
  const isFirstRender = useRef(true);
  useEffect(() => {

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(() => {
      const params: SearchParams = {};

      // 🔍 Search
      if (query.trim()) {
        params.q = query.trim();
      }

      // Multi-category (array directly)
      if (category.length > 0) {
        params.category = category;
      }

      // Price Range (object)
      if (minPrice || maxPrice) {
        params.priceRange = {
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
        };
      }

      // Always reset to page 1 on filter change
      doSearch(params, 1);

    }, 350);

    return () => clearTimeout(debounceTimer.current);
  }, [query, category, minPrice, maxPrice, doSearch]);

  const handleReset = () => {
    setQuery('');
    setCategory([]);
    setMinPrice('');
    setMaxPrice('');
  };

  const hasFilters = query || category || minPrice || maxPrice;

  const handlePageChange = (newPage: number) => {

    const params: SearchParams = {};

    // Search
    if (query.trim()) {
      params.q = query.trim();
    }

    // Multi-category (array, NOT join)
    if (category.length > 0) {
      params.category = category;
    }

    // Price Range
    if (minPrice || maxPrice) {
      params.priceRange = {
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      };
    }

    // Call API with new page
    doSearch(params, newPage);
  };

  const paginatedData = results;
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <main className={styles.main}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>Z</span>
            <span className={styles.logoText}>ZEEROSTOCK</span>
          </div>
          <p className={styles.tagline}>Surplus Inventory Marketplace</p>
        </div>
        <div className={styles.headerRule} />
      </header>

      <div className={styles.layout}>
        {/* Sidebar Filters */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <span>FILTERS</span>
            {hasFilters && (
              <button className={styles.resetBtn} onClick={handleReset}>
                CLEAR
              </button>
            )}
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.label}>SEARCH PRODUCT</label>
            <div className={styles.inputWrapper}>
              <svg className={styles.inputIcon} viewBox="0 0 20 20" fill="none">
                <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="M13 13L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                className={styles.input}
                type="text"
                placeholder="e.g. Steel, Pump..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.label}>CATEGORY</label>

            {/* Selected Chips */}
            <div className={styles.chipContainer}>
              {category.map((cat) => (
                <span key={cat} className={styles.chip}>
                  {cat}
                  <button
                    className={styles.chipRemove}
                    onClick={() =>
                      setCategory(category.filter(c => c !== cat))
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            {/* Multi Select Dropdown */}
            <select
              className={styles.select}
              onChange={(e) => {
                const value = e.target.value;
                if (!category.includes(value)) {
                  setCategory([...category, value]);
                }
              }}
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label className={styles.label}>PRICE RANGE (₹)</label>
            <div className={styles.priceRow}>
              <input
                className={styles.input}
                type="number"
                placeholder="Min"
                value={minPrice}
                min={0}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <span className={styles.priceSep}>—</span>
              <input
                className={styles.input}
                type="number"
                placeholder="Max"
                value={maxPrice}
                min={0}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className={styles.categoryLegend}>
            <p className={styles.label}>CATEGORIES</p>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`${styles.catChip} ${category.includes(cat) ? styles.catChipActive : ''}`}
                style={{ '--chip-color': CATEGORY_COLORS[cat] || '#aaa' } as React.CSSProperties}
                onClick={() => setCategory(category.includes(cat) ? category.filter(c => c !== cat) : [...category, cat])}
              >
                <span className={styles.catDot} />
                {cat}
              </button>
            ))}
          </div>
        </aside>

        {/* Results */}
        <section className={styles.results}>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>CATEGORY</th>
                  <th>SUPPLIER</th>
                  <th>LOCATION</th>
                  <th>QTY</th>
                  <th>PRICE</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6}>
                      <div className={styles.tableLoading}>
                        Searching...
                      </div>
                    </td>
                  </tr>

                ) : error ? (
                  <tr>
                    <td colSpan={6}>
                      <div className={styles.tableError}>
                        {error}
                      </div>
                    </td>
                  </tr>

                ) : searched && paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={6}>
                      <div className={styles.emptyState}>
                        <p className={styles.emptyTitle}>No results found</p>
                        <button
                          className={styles.emptyReset}
                          onClick={handleReset}
                        >
                          Clear filters
                        </button>
                      </div>
                    </td>
                  </tr>

                ) : paginatedData.length > 0 ? (
                  paginatedData.map((item) => (
                    <tr key={item.id} className={styles.row}>
                      <td className={styles.productName}>{item.name}</td>

                      <td>
                        <span
                          className={styles.badge}
                          style={{
                            '--badge-color':
                              CATEGORY_COLORS[item.category] || '#aaa'
                          } as React.CSSProperties}
                        >
                          {item.category}
                        </span>
                      </td>

                      <td className={styles.supplier}>{item.supplier}</td>
                      <td className={styles.muted}>{item.location}</td>
                      <td className={styles.qty}>
                        {item.quantity.toLocaleString()}
                      </td>
                      <td className={styles.price}>
                        ₹{item.price.toLocaleString('en-IN', {
                          minimumFractionDigits: 2
                        })}
                      </td>
                    </tr>
                  ))

                ) : null}
              </tbody>

            </table>
            {results.length > 0 && (
              <div className={styles.tableFooter}>

                <div className={styles.paginationInfo}>
                  Showing {(page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, pagination.totalRows)} of {pagination.totalRows}
                </div>

                <div className={styles.pagination}>
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                  >
                    ←
                  </button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      className={page === i + 1 ? styles.activePage : ""}
                      onClick={() => handlePageChange(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={page === totalPages}
                  >
                    →
                  </button>
                </div>

              </div>
            )}
          </div>

        </section>

      </div>
    </main>
  );
}
