import { useState } from 'react';
import { Link } from 'react-router-dom';

const SearchBooks = ({ books }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    setResults(
      books.filter(book =>
        (book.title || '').toLowerCase().includes(q) ||
        (book.author || '').toLowerCase().includes(q)
      )
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Search Books</h1>
          <p className="page-subtitle">Find titles by name or author.</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="form-card" style={{ marginBottom: '20px' }}>
        <div className="form-stack">
          <div className="form-field">
            <label className="form-label" htmlFor="search-books-input">Search Query</label>
            <input
              id="search-books-input"
              className="form-control"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter book title or author..."
              required
            />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">Search</button>
          </div>
        </div>
      </form>

      {results.length > 0 && (
        <div className="book-grid">
          {results.map(book => (
            <div key={book.id} className="book-card">
              <Link to={`/book/${book.id}`} className="book-card-title">{book.title}</Link>
              <p className="book-card-author">by {book.author || 'Unknown Author'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBooks;
