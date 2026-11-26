import { useState } from 'react';
import { Link } from 'react-router-dom';

const AddBook = ({ addBook }) => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [addedTitle, setAddedTitle] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setAddedTitle('');
    const trimmedTitle = title.trim();
    const ok = await addBook({
      title: trimmedTitle,
      author: author.trim(),
      price: Number(price),
      isAvailable: true,
      borrowedBy: null,
      borrowedAt: null,
    });
    setSubmitting(false);

    if (ok !== false) {
      setAddedTitle(trimmedTitle);
      setTitle('');
      setAuthor('');
      setPrice('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add New Book</h1>
          <p className="page-subtitle">
            Register a new title into your library catalog.
          </p>
        </div>
      </div>

      <div className="form-card">
        {addedTitle && (
          <div className="banner success-banner" role="status">
            <span className="banner-content">
              <i className="pi pi-check-circle" />
              <span>&ldquo;{addedTitle}&rdquo; was added to your catalog.</span>
            </span>
            <Link to="/" className="btn btn-secondary btn-sm">
              View Catalog
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label className="form-label" htmlFor="book-title">Book Title</label>
            <input
              id="book-title"
              className="form-control"
              type="text"
              placeholder="e.g., Atomic Habits"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="book-author">Author</label>
            <input
              id="book-author"
              className="form-control"
              type="text"
              placeholder="e.g., James Clear"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="book-price">Price</label>
            <div className="input-prefix-wrap">
              <span className="input-prefix">₹</span>
              <input
                id="book-price"
                className="form-control"
                type="number"
                min="0"
                step="any"
                placeholder="499"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <span className="form-hint">Enter the cover or replacement value in INR.</span>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <i className={submitting ? 'pi pi-spin pi-spinner' : 'pi pi-plus'} />
              <span>{submitting ? 'Adding...' : 'Add to Catalog'}</span>
            </button>
            <Link to="/" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBook;
