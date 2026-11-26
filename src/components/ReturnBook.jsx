import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatFirestoreDate } from '../utils/date';

const ReturnBook = ({ books, returnBook }) => {
  const [searchParams] = useSearchParams();
  const initialBookId = searchParams.get('bookId') || '';

  const borrowedBooks = books.filter(book => !book.isAvailable);
  const [bookId, setBookId] = useState(initialBookId);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (initialBookId && books.some(b => b.id === initialBookId && !b.isAvailable)) {
      setBookId(initialBookId);
    }
  }, [initialBookId, books]);

  const selectedBook = borrowedBooks.find(book => book.id === bookId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookId) return;
    setSubmitting(true);
    setSuccessMsg('');
    const bookTitle = selectedBook?.title || 'Book';
    const ok = await returnBook(bookId);
    setSubmitting(false);

    if (ok !== false) {
      setSuccessMsg(`"${bookTitle}" has been checked back in and is now available.`);
      setBookId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Return a Book</h1>
          <p className="page-subtitle">
            Check in a borrowed title and close its active loan record.
          </p>
        </div>
      </div>

      {borrowedBooks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="pi pi-check-circle" />
          </div>
          <h2 className="empty-title">All books are returned</h2>
          <p className="empty-desc">
            There are no active loans waiting to be checked back in right now.
          </p>
          <Link to="/" className="btn btn-primary">Back to Catalog</Link>
        </div>
      ) : (
        <div className="form-card">
          {successMsg && (
            <div className="banner success-banner" role="status">
              <span className="banner-content">
                <i className="pi pi-check-circle" />
                <span>{successMsg}</span>
              </span>
              <Link to="/" className="btn btn-secondary btn-sm">
                View Catalog
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label className="form-label" htmlFor="return-book-select">Select Borrowed Book</label>
              <select
                id="return-book-select"
                className="form-control"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                required
              >
                <option value="">Choose a borrowed book ({borrowedBooks.length} out)</option>
                {borrowedBooks.map(book => (
                  <option key={book.id} value={book.id}>
                    {book.title} — Borrowed by {book.borrowedBy || 'Unknown'}
                  </option>
                ))}
              </select>
            </div>

            {selectedBook && (
              <div className="selection-preview">
                <span className="selection-preview-title">{selectedBook.title}</span>
                <span className="selection-preview-sub">
                  Borrowed by <strong>{selectedBook.borrowedBy || 'Unknown'}</strong>
                  {selectedBook.borrowedAt
                    ? ` on ${formatFirestoreDate(selectedBook.borrowedAt) || 'N/A'}`
                    : ''}
                </span>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <i className={submitting ? 'pi pi-spin pi-spinner' : 'pi pi-replay'} />
                <span>{submitting ? 'Checking In...' : 'Confirm Return'}</span>
              </button>
              <Link to="/" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default ReturnBook;
