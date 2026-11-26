import { useParams, Link } from 'react-router-dom';
import { formatFirestoreDate } from '../utils/date';
import './BookDetail.css';

const getMonogram = (title = '') => {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'B';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const BookDetail = ({ books, borrowHistory = [] }) => {
  const { id } = useParams();
  const book = books.find(item => item.id === id);

  if (!book) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <i className="pi pi-exclamation-circle" />
        </div>
        <h2 className="empty-title">Book not found</h2>
        <p className="empty-desc">
          This book may have been removed or the link is no longer valid.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const bookHistory = borrowHistory.filter(entry => entry.bookId === book.id);
  const priceNumber = Number(book.price);
  const formattedPrice = Number.isFinite(priceNumber)
    ? `₹${priceNumber.toLocaleString('en-IN')}`
    : `₹${book.price ?? 0}`;

  return (
    <div>
      <Link to="/" className="breadcrumb-link">
        <i className="pi pi-arrow-left" />
        <span>Back to Catalog</span>
      </Link>

      <div className="detail-layout">
        <section className="detail-hero">
          <div className="detail-hero-left">
            <div className="detail-cover">{getMonogram(book.title)}</div>
            <div>
              <h1 className="detail-title">{book.title}</h1>
              <p className="detail-author">by {book.author || 'Unknown Author'}</p>
              <span className={`status-pill ${book.isAvailable ? 'available' : 'borrowed'}`}>
                {book.isAvailable ? 'Available' : 'Currently Borrowed'}
              </span>
            </div>
          </div>

          <div>
            {book.isAvailable ? (
              <Link to={`/lend?bookId=${encodeURIComponent(book.id)}`} className="btn btn-primary">
                <i className="pi pi-send" />
                <span>Lend This Book</span>
              </Link>
            ) : (
              <Link to={`/return?bookId=${encodeURIComponent(book.id)}`} className="btn btn-primary">
                <i className="pi pi-replay" />
                <span>Mark as Returned</span>
              </Link>
            )}
          </div>
        </section>

        <section className="detail-specs">
          <div className="detail-spec-card">
            <div className="detail-spec-label">Price</div>
            <div className="detail-spec-value">{formattedPrice}</div>
          </div>

          <div className="detail-spec-card">
            <div className="detail-spec-label">Status</div>
            <div className="detail-spec-value">{book.isAvailable ? 'Available' : 'Borrowed'}</div>
          </div>

          <div className="detail-spec-card">
            <div className="detail-spec-label">Borrowed By</div>
            <div className="detail-spec-value">{book.borrowedBy || '—'}</div>
          </div>

          <div className="detail-spec-card">
            <div className="detail-spec-label">Borrowed On</div>
            <div className="detail-spec-value">{formatFirestoreDate(book.borrowedAt) || '—'}</div>
          </div>
        </section>

        <section className="surface-card">
          <h2 className="detail-section-title">Loan History for This Book</h2>
          {bookHistory.length === 0 ? (
            <div style={{ padding: '24px 20px', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              No borrow transactions recorded for this title yet.
            </div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reader</th>
                    <th>Borrowed On</th>
                    <th>Returned On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookHistory.map((entry, index) => (
                    <tr key={entry.id ?? index}>
                      <td>{entry.user}</td>
                      <td>{formatFirestoreDate(entry.borrowedAt) || 'N/A'}</td>
                      <td>{entry.returnedAt ? formatFirestoreDate(entry.returnedAt) || 'N/A' : '—'}</td>
                      <td>
                        <span className={`status-pill ${entry.returnedAt ? 'available' : 'borrowed'}`}>
                          {entry.returnedAt ? 'Returned' : 'Active Loan'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default BookDetail;
