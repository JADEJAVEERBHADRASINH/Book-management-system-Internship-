import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const LendBook = ({ books, lendBook }) => {
  const [searchParams] = useSearchParams();
  const initialBookId = searchParams.get('bookId') || '';

  const availableBooks = books.filter(book => book.isAvailable);
  const [bookId, setBookId] = useState(initialBookId);
  const [user, setUser] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (initialBookId && books.some(b => b.id === initialBookId && b.isAvailable)) {
      setBookId(initialBookId);
    }
  }, [initialBookId, books]);

  const selectedBook = availableBooks.find(book => book.id === bookId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bookId) return;
    setSubmitting(true);
    setSuccessMsg('');
    const borrower = user.trim();
    const bookTitle = selectedBook?.title || 'Book';
    const ok = await lendBook(bookId, borrower);
    setSubmitting(false);

    if (ok !== false) {
      setSuccessMsg(`"${bookTitle}" has been lent to ${borrower}.`);
      setBookId('');
      setUser('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Lend a Book</h1>
          <p className="page-subtitle">
            Assign an available book to a reader and log the loan automatically.
          </p>
        </div>
      </div>

      {availableBooks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="pi pi-send" />
          </div>
          <h2 className="empty-title">No books available to lend</h2>
          <p className="empty-desc">
            All books are currently checked out, or your catalog does not have any books yet.
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/add" className="btn btn-primary">Add Book</Link>
            <Link to="/return" className="btn btn-secondary">Return a Book</Link>
          </div>
        </div>
      ) : (
        <div className="form-card">
          {successMsg && (
            <div className="banner success-banner" role="status">
              <span className="banner-content">
                <i className="pi pi-check-circle" />
                <span>{successMsg}</span>
              </span>
              <Link to="/history" className="btn btn-secondary btn-sm">
                View History
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-field">
              <label className="form-label" htmlFor="lend-book-select">Select Available Book</label>
              <select
                id="lend-book-select"
                className="form-control"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                required
              >
                <option value="">Choose a book ({availableBooks.length} available)</option>
                {availableBooks.map(book => (
                  <option key={book.id} value={book.id}>
                    {book.title} — {book.author || 'Unknown Author'}
                  </option>
                ))}
              </select>
            </div>

            {selectedBook && (
              <div className="selection-preview">
                <span className="selection-preview-title">{selectedBook.title}</span>
                <span className="selection-preview-sub">
                  by {selectedBook.author || 'Unknown Author'} • ₹{Number(selectedBook.price || 0).toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="form-field">
              <label className="form-label" htmlFor="lend-user">Borrower Name</label>
              <input
                id="lend-user"
                className="form-control"
                type="text"
                placeholder="e.g., Aarav Patel"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                required
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <i className={submitting ? 'pi pi-spin pi-spinner' : 'pi pi-send'} />
                <span>{submitting ? 'Processing...' : 'Confirm Loan'}</span>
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

export default LendBook;
