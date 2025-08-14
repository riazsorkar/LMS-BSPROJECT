import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ChevronRight, ChevronLeft } from "lucide-react";
import api from "../../api";

export default function NewBookCollections() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(3);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await api.get('/Books');
        // Transform API data to match our UI structure
        const transformedBooks = response.data.map(book => ({
          id: book.bookId,
          title: book.title,
          author: `by ${book.authorName}`,
          image: book.coverImagePath || 'https://via.placeholder.com/150',
          rating: 4, // Default rating (can fetch actual ratings if needed)
          status: book.availableCopies > 0 ? "Available" : "Out Of Stock",
          category: book.categoryName
        }));
        setBooks(transformedBooks);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching books:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const showMore = () => setVisibleCount((prev) => Math.min(6, books.length));
  const showLess = () => setVisibleCount(3);

  const firstRow = books.slice(0, 3);
  const secondRow = books.slice(3, 6);

  if (loading) {
    return (
      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-4">NEW BOOK COLLECTIONS</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white p-3 rounded shadow animate-pulse">
              <div className="bg-gray-200 h-40 w-full rounded"></div>
              <div className="h-4 bg-gray-200 rounded mt-2 w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded mt-2 w-1/2"></div>
              <div className="flex mt-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-4 w-4 bg-gray-200 rounded mr-1"></div>
                ))}
              </div>
              <div className="h-3 bg-gray-200 rounded mt-2 w-1/4"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-4">NEW BOOK COLLECTIONS</h2>
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
          <p>Error loading books: {error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 text-sm bg-red-100 hover:bg-red-200 px-3 py-1 rounded"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  if (books.length === 0) {
    return (
      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-4">NEW BOOK COLLECTIONS</h2>
        <div className="bg-gray-50 border border-gray-200 text-gray-700 p-4 rounded">
          No books available
        </div>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">NEW BOOK COLLECTIONS</h2>
        <div className="flex items-center gap-2">
          {visibleCount < Math.min(6, books.length) && (
            <button
              onClick={showMore}
              className="flex items-center gap-1 text-sky-600 hover:text-sky-800"
            >
              See More <ChevronRight className="w-4 h-4" />
            </button>
          )}
          {visibleCount > 3 && (
            <button
              onClick={showLess}
              className="flex items-center gap-1 text-sky-600 hover:text-sky-800"
            >
              <ChevronLeft className="w-4 h-4" /> Show Less
            </button>
          )}
        </div>
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-6 lg:gap-6">
        {firstRow.map((book) => (
          <div
            key={book.id}
            onClick={() =>
              navigate(`/book/${book.id}`, {
                state: { fromSlider: book },
              })
            }
            className="cursor-pointer bg-white p-3 rounded shadow hover:shadow-md transition-all"
          >
            <img
              src={book.image}
              alt={book.title}
              className="w-full h-40 object-cover rounded"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/150';
              }}
            />
            <h3 className="font-semibold text-sm mt-2 line-clamp-2 hover:text-sky-600">
              {book.title}
            </h3>
            <p className="text-xs text-gray-500">{book.author}</p>
            <div className="flex items-center mt-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < book.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <p
              className={`text-xs font-semibold mt-1 ${
                book.status === "Available" ? "text-green-500" : "text-red-500"
              }`}
            >
              {book.status}
            </p>
          </div>
        ))}
      </div>

      {/* Row 2 */}
      {visibleCount > 3 && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-6 lg:gap-6">
          {secondRow.map((book) => (
            <div
              key={book.id}
              onClick={() =>
                navigate(`/book/${book.id}`, {
                  state: { fromSlider: book },
                })
              }
              className="cursor-pointer bg-white p-3 rounded shadow hover:shadow-md transition-all"
            >
              <img
                src={book.image}
                alt={book.title}
                className="w-full h-40 object-cover rounded"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/150';
                }}
              />
              <h3 className="font-semibold text-sm mt-2 line-clamp-2 hover:text-sky-600">
                {book.title}
              </h3>
              <p className="text-xs text-gray-500">{book.author}</p>
              <div className="flex items-center mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < book.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              <p
                className={`text-xs font-semibold mt-1 ${
                  book.status === "Available" ? "text-green-500" : "text-red-500"
                }`}
              >
                {book.status}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}