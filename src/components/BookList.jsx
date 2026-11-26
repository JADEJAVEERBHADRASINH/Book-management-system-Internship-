import { Link } from 'react-router-dom';

const getMonogram = (title = '') => {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'B';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const formatPrice = (price) => {
  const num = Number(price);
  return Number.isFinite(num) ? `₹${num.toLocaleString('en-IN')}` : `₹${price ?? 0}`;
};

const BookList = ({
  books,
  allBooks,
  borrowHistory = [],
  searchTerm = '',
  onClearSearch,
}) => {
  const catalog = allBooks ?? books;
  const totalValue = catalog.reduce((sum, book) => sum + (Number(book.price) || 0), 0);
  const availableCount = catalog.filter(book => book.isAvailable).length;
  const borrowedCount = catalog.length - availableCount;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Library Catalog</h1>
          <p className="page-subtitle">
            Browse your collection, check availability, and manage lending in one place.
          </p>
        </div>
        {searchTerm && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearSearch}>
            <i className="pi pi-times" />
            <span>Clear filter &ldquo;{searchTerm}&rdquo;</span>
          </button>
        )}
      </div>

      <section className="kpi-grid" aria-label="Library summary">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Books</span>
            <span className="kpi-icon indigo">
              <i className="pi pi-book" />
            </span>
          </div>
          <div className="kpi-value">{catalog.length}</div>
          <div className="kpi-meta">Catalog value {formatPrice(totalValue)}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Available Now</span>
            <span className="kpi-icon emerald">
              <i className="pi pi-check-circle" />
            </span>
          </div>
          <div className="kpi-value">{availableCount}</div>
          <div className="kpi-meta">Ready to lend</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Currently Borrowed</span>
            <span className="kpi-icon amber">
              <i className="pi pi-clock" />
            </span>
          </div>
          <div className="kpi-value">{borrowedCount}</div>
          <div className="kpi-meta">Checked out to readers</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Total Loans</span>
            <span className="kpi-icon slate">
              <i className="pi pi-history" />
            </span>
          </div>
          <div className="kpi-value">{borrowHistory.length}</div>
          <div className="kpi-meta">Recorded transactions</div>
        </div>
      </section>

      {books.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className={searchTerm ? 'pi pi-search' : 'pi pi-book'} />
          </div>
          <h2 className="empty-title">
            {searchTerm ? 'No matching books found' : 'Your library catalog is empty'}
          </h2>
          <p className="empty-desc">
            {searchTerm
              ? `No books matched "${searchTerm}". Try another title or author, or clear the search filter.`
              : 'Add your first book to start tracking inventory, lending, and borrow history.'}
          </p>
          {searchTerm ? (
            <button type="button" className="btn btn-secondary" onClick={onClearSearch}>
              Reset Search
            </button>
          ) : (
            <Link to="/add" className="btn btn-primary">
              <i className="pi pi-plus" />
              <span>Add First Book</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="book-grid">
          {books.map(book => (
            <article key={book.id} className="book-card">
              <div>
                <div className="book-card-top">
                  <div className="book-monogram">{getMonogram(book.title)}</div>
                  <span className={`status-pill ${book.isAvailable ? 'available' : 'borrowed'}`}>
                    {book.isAvailable ? 'Available' : 'Borrowed'}
                  </span>
                </div>

                <Link to={`/book/${book.id}`} className="book-card-title">
                  {book.title}
                </Link>
                <p className="book-card-author">by {book.author || 'Unknown Author'}</p>

                {!book.isAvailable && book.borrowedBy && (
                  <div className="book-borrower-hint">
                    Borrowed by <strong>{book.borrowedBy}</strong>
                  </div>
                )}
              </div>

              <div className="book-card-meta">
                <span className="book-price">{formatPrice(book.price)}</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <Link to={`/book/${book.id}`} className="btn btn-secondary btn-sm">
                    Details
                  </Link>
                  {book.isAvailable ? (
                    <Link to={`/lend?bookId=${encodeURIComponent(book.id)}`} className="btn btn-primary btn-sm">
                      Lend
                    </Link>
                  ) : (
                    <Link to={`/return?bookId=${encodeURIComponent(book.id)}`} className="btn btn-secondary btn-sm">
                      Return
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookList;
