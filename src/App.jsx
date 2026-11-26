import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, NavLink, Link } from 'react-router-dom';
import { collection, getDocs, addDoc, updateDoc, doc, query, where } from 'firebase/firestore';
import { db } from './db';
import BookList from './components/BookList';
import BookDetail from './components/BookDetail';
import AddBook from './components/AddBook';
import LendBook from './components/LendBook';
import ReturnBook from './components/ReturnBook';
import FilterBooks from './components/FilterBooks';
import BorrowHistory from './components/BorrowHistory';
import 'primeicons/primeicons.css';
import './App.css';
import './components/BookDetail.css';

const formatFirebaseError = (err, action) => {
  if (err?.code === 'permission-denied') {
    return `${action}: Firestore permission denied. Update your Firestore Security Rules in Firebase Console (or configure your own project in src/db.js).`;
  }
  return `${action}: ${err?.message || 'Unknown Firestore error.'}`;
};

const App = () => {
  const [books, setBooks] = useState([]);
  const [borrowHistory, setBorrowHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setError(null);
        const [booksSnapshot, historySnapshot] = await Promise.all([
          getDocs(collection(db, 'books')),
          getDocs(collection(db, 'borrowHistory')),
        ]);
        setBooks(booksSnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
        setBorrowHistory(historySnapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error('Failed to load library data:', err);
        setError(formatFirebaseError(err, 'Failed to load books from Firestore'));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const addBook = async (book) => {
    try {
      setError(null);
      const docRef = await addDoc(collection(db, 'books'), book);
      setBooks(prev => [...prev, { id: docRef.id, ...book }]);
      return true;
    } catch (err) {
      console.error('Failed to add book:', err);
      setError(formatFirebaseError(err, 'Failed to add book'));
      return false;
    }
  };

  const lendBook = async (bookId, user) => {
    try {
      setError(null);
      const now = new Date();
      const bookDoc = doc(db, 'books', bookId);
      await updateDoc(bookDoc, { isAvailable: false, borrowedBy: user, borrowedAt: now });
      setBooks(prev => prev.map(book => (
        book.id === bookId ? { ...book, isAvailable: false, borrowedBy: user, borrowedAt: now } : book
      )));

      const historyDocRef = await addDoc(collection(db, 'borrowHistory'), {
        bookId,
        user,
        borrowedAt: now,
        returnedAt: null,
      });
      setBorrowHistory(prev => [
        ...prev,
        { id: historyDocRef.id, bookId, user, borrowedAt: now, returnedAt: null },
      ]);
      return true;
    } catch (err) {
      console.error('Failed to lend book:', err);
      setError(formatFirebaseError(err, 'Failed to lend book'));
      return false;
    }
  };

  const returnBook = async (bookId) => {
    try {
      setError(null);
      const returnDate = new Date();
      const bookDoc = doc(db, 'books', bookId);
      await updateDoc(bookDoc, { isAvailable: true, borrowedBy: null, borrowedAt: null });
      setBooks(prev => prev.map(book => (
        book.id === bookId ? { ...book, isAvailable: true, borrowedBy: null, borrowedAt: null } : book
      )));

      const historyQuery = query(
        collection(db, 'borrowHistory'),
        where('bookId', '==', bookId),
        where('returnedAt', '==', null)
      );
      const querySnapshot = await getDocs(historyQuery);
      await Promise.all(
        querySnapshot.docs.map(docSnapshot =>
          updateDoc(doc(db, 'borrowHistory', docSnapshot.id), { returnedAt: returnDate })
        )
      );

      setBorrowHistory(prev => prev.map(entry => (
        entry.bookId === bookId && entry.returnedAt === null
          ? { ...entry, returnedAt: returnDate }
          : entry
      )));
      return true;
    } catch (err) {
      console.error('Failed to return book:', err);
      setError(formatFirebaseError(err, 'Failed to return book'));
      return false;
    }
  };

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredBooks = books.filter(book =>
    (book.title || '').toLowerCase().includes(normalizedSearch) ||
    (book.author || '').toLowerCase().includes(normalizedSearch)
  );

  const availableCount = books.filter(book => book.isAvailable).length;
  const borrowedCount = books.length - availableCount;

  return (
    <Router>
      <div className="app-shell">
        <aside className="sidebar">
          <div>
            <Link to="/" className="brand">
              <div className="brand-mark">
                <i className="pi pi-book" />
              </div>
              <div>
                <div className="brand-title">Ally Library</div>
                <div className="brand-subtitle">Book Management</div>
              </div>
            </Link>

            <div className="nav-section-label">Workspace</div>
            <nav className="sidebar-nav" aria-label="Main navigation">
              <NavLink to="/" end className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-th-large" />
                  <span>Catalog</span>
                </span>
                <span className="nav-badge">{books.length}</span>
              </NavLink>

              <NavLink to="/add" className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-plus-circle" />
                  <span>Add Book</span>
                </span>
              </NavLink>

              <NavLink to="/lend" className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-send" />
                  <span>Lend Book</span>
                </span>
                <span className="nav-badge">{availableCount}</span>
              </NavLink>

              <NavLink to="/return" className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-replay" />
                  <span>Return Book</span>
                </span>
                <span className="nav-badge">{borrowedCount}</span>
              </NavLink>

              <NavLink to="/filter" className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-sliders-h" />
                  <span>Filter &amp; Sort</span>
                </span>
              </NavLink>

              <NavLink to="/history" className="nav-item">
                <span className="nav-item-left">
                  <i className="pi pi-history" />
                  <span>Borrow History</span>
                </span>
                <span className="nav-badge">{borrowHistory.length}</span>
              </NavLink>
            </nav>
          </div>

          <div className="sidebar-footer">
            <div className="storage-pill">
              <span className={`storage-dot ${error ? 'local' : 'firebase'}`} />
              <div>
                <div className="storage-label">Firebase Firestore</div>
                <div className="storage-sub">
                  {error ? 'Connection / rules error' : 'Cloud database'}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="workspace">
          <header className="topbar">
            <div className="search-wrapper">
              <i className="pi pi-search search-icon" />
              <input
                type="text"
                placeholder="Search by book title or author..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                aria-label="Search books"
              />
              {searchTerm && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setSearchTerm('')}
                  aria-label="Clear search"
                >
                  <i className="pi pi-times" />
                </button>
              )}
            </div>

            <div className="topbar-actions">
              <Link to="/add" className="btn btn-primary">
                <i className="pi pi-plus" />
                <span>Add Book</span>
              </Link>
            </div>
          </header>

          <main className="page-container">
            {error && (
              <div className="banner error-banner" role="alert">
                <span className="banner-content">
                  <i className="pi pi-exclamation-triangle" />
                  <span>{error}</span>
                </span>
                <button
                  type="button"
                  className="banner-close"
                  onClick={() => setError(null)}
                  aria-label="Dismiss error"
                >
                  <i className="pi pi-times" />
                </button>
              </div>
            )}

            {loading ? (
              <div className="loading-state">
                <i className="pi pi-spin pi-spinner" />
                <span>Loading library catalog...</span>
              </div>
            ) : (
              <Routes>
                <Route
                  path="/"
                  element={
                    <BookList
                      books={filteredBooks}
                      allBooks={books}
                      borrowHistory={borrowHistory}
                      searchTerm={searchTerm}
                      onClearSearch={() => setSearchTerm('')}
                    />
                  }
                />
                <Route
                  path="/book/:id"
                  element={<BookDetail books={books} borrowHistory={borrowHistory} />}
                />
                <Route path="/add" element={<AddBook addBook={addBook} />} />
                <Route path="/lend" element={<LendBook books={books} lendBook={lendBook} />} />
                <Route path="/return" element={<ReturnBook books={books} returnBook={returnBook} />} />
                <Route path="/filter" element={<FilterBooks books={books} />} />
                <Route
                  path="/history"
                  element={<BorrowHistory borrowHistory={borrowHistory} books={books} />}
                />
              </Routes>
            )}
          </main>
        </div>
      </div>
    </Router>
  );
};

export default App;
