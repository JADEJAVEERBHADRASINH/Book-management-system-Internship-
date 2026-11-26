import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatFirestoreDate } from '../utils/date';

const BorrowHistory = ({ borrowHistory, books = [] }) => {
  const [statusFilter, setStatusFilter] = useState('all');
  const bookMap = new Map(books.map(book => [book.id, book]));

  const activeCount = borrowHistory.filter(entry => !entry.returnedAt).length;
  const returnedCount = borrowHistory.length - activeCount;

  const filteredHistory = borrowHistory.filter(entry => {
    if (statusFilter === 'active') return !entry.returnedAt;
    if (statusFilter === 'returned') return Boolean(entry.returnedAt);
    return true;
  });

  const sortedHistory = [...filteredHistory].reverse();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Borrow History</h1>
          <p className="page-subtitle">
            Complete timeline of every book loan and return transaction.
          </p>
        </div>
      </div>

      {borrowHistory.length > 0 && (
        <div className="toolbar">
          <div className="segmented-control" role="tablist" aria-label="Loan status filter">
            <button
              type="button"
              className={`segment-btn ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All ({borrowHistory.length})
            </button>
            <button
              type="button"
              className={`segment-btn ${statusFilter === 'active' ? 'active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              Active Loans ({activeCount})
            </button>
            <button
              type="button"
              className={`segment-btn ${statusFilter === 'returned' ? 'active' : ''}`}
              onClick={() => setStatusFilter('returned')}
            >
              Returned ({returnedCount})
            </button>
          </div>
        </div>
      )}

      {sortedHistory.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="pi pi-history" />
          </div>
          <h2 className="empty-title">No borrow records yet</h2>
          <p className="empty-desc">
            Once a book is lent to a reader, its check-out and return dates will appear here.
          </p>
          <Link to="/lend" className="btn btn-primary">
            <i className="pi pi-send" />
            <span>Lend a Book</span>
          </Link>
        </div>
      ) : (
        <div className="surface-card">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Borrower</th>
                  <th>Borrowed On</th>
                  <th>Returned On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedHistory.map((entry, index) => {
                  const book = bookMap.get(entry.bookId);
                  const borrowedDate = formatFirestoreDate(entry.borrowedAt) || 'N/A';
                  const returnedDate = entry.returnedAt
                    ? formatFirestoreDate(entry.returnedAt) || 'N/A'
                    : '—';

                  return (
                    <tr key={entry.id ?? index}>
                      <td>
                        {book ? (
                          <Link to={`/book/${book.id}`} className="table-link">
                            {book.title}
                          </Link>
                        ) : (
                          <span>{entry.bookId}</span>
                        )}
                      </td>
                      <td>{entry.user}</td>
                      <td>{borrowedDate}</td>
                      <td>{returnedDate}</td>
                      <td>
                        <span className={`status-pill ${entry.returnedAt ? 'available' : 'borrowed'}`}>
                          {entry.returnedAt ? 'Returned' : 'Active Loan'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default BorrowHistory;
