import { useState } from 'react';
import { Link } from 'react-router-dom';

const FilterBooks = ({ books }) => {
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('title-asc');

  const availableCount = books.filter(book => book.isAvailable).length;
  const borrowedCount = books.length - availableCount;

  const filteredBooks = books.filter(book => {
    if (filter === 'available') return book.isAvailable;
    if (filter === 'borrowed') return !book.isAvailable;
    return true;
  });

  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (sortBy === 'price-asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
    if (sortBy === 'price-desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
    return (a.title || '').localeCompare(b.title || '');
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Filter &amp; Sort</h1>
          <p className="page-subtitle">
            Slice your catalog by lending status and sort by title or price.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="segmented-control" role="tablist" aria-label="Availability filter">
          <button
            type="button"
            className={`segment-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({books.length})
          </button>
          <button
            type="button"
            className={`segment-btn ${filter === 'available' ? 'active' : ''}`}
            onClick={() => setFilter('available')}
          >
            Available ({availableCount})
          </button>
          <button
            type="button"
            className={`segment-btn ${filter === 'borrowed' ? 'active' : ''}`}
            onClick={() => setFilter('borrowed')}
          >
            Borrowed ({borrowedCount})
          </button>
        </div>

        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
        >
          <option value="title-asc">Sort: Title (A–Z)</option>
          <option value="price-asc">Sort: Price (Low to High)</option>
          <option value="price-desc">Sort: Price (High to Low)</option>
        </select>
      </div>

      {sortedBooks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="pi pi-filter" />
          </div>
          <h2 className="empty-title">No books in this view</h2>
          <p className="empty-desc">
            Try switching to another availability filter or adding a new book.
          </p>
        </div>
      ) : (
        <div className="surface-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Reader</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedBooks.map(book => (
                  <tr key={book.id}>
                    <td>
                      <Link to={`/book/${book.id}`} className="table-link">
                        {book.title}
                      </Link>
                    </td>
                    <td>{book.author || 'Unknown'}</td>
                    <td>₹{Number(book.price || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`status-pill ${book.isAvailable ? 'available' : 'borrowed'}`}>
                        {book.isAvailable ? 'Available' : 'Borrowed'}
                      </span>
                    </td>
                    <td>{book.borrowedBy || '—'}</td>
                    <td>
                      {book.isAvailable ? (
                        <Link to={`/lend?bookId=${encodeURIComponent(book.id)}`} className="btn btn-primary btn-sm">
                          Lend
                        </Link>
                      ) : (
                        <Link to={`/return?bookId=${encodeURIComponent(book.id)}`} className="btn btn-secondary btn-sm">
                          Return
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterBooks;
