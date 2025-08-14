import { useMemo, useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar/Sidebar";
import Section from "../../components/Section/Section";
import Navbar from "../../components/Navbar/Navbar";
import BookSlider from "../../components/BookSlider/BookSlider";
import FeaturedBanner from "../../components/FeaturedBanner/FeaturedBanner";
import NewBookCollections from "../../components/NewBookCollections/NewBookCollections";
import { Link } from "react-router-dom";
import { Star, Filter, X } from "lucide-react";
import api from "../../api";

export default function Home() {
  const [filter, setFilter] = useState(null);
  const [openFilters, setOpenFilters] = useState(false);
  const [booksData, setBooksData] = useState({
    recommended: [],
    popular: [],
    newCollections: [],
    ratings: {} // Store ratings by bookId
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all needed data in parallel
        const [popularRes, booksRes] = await Promise.all([
          api.get('/recommendations/popular?count=10'),
          api.get('/Books')
        ]);

        // Fetch ratings for all books
        const ratingsPromises = booksRes.data.map(book => 
          api.get(`/Ratings/book/${book.bookId}`)
            .then(res => ({ bookId: book.bookId, ratingData: res.data }))
            .catch(() => ({ 
              bookId: book.bookId, 
              ratingData: {
                averageRating: 4,
                totalRatings: 0,
                recentReviews: []
              }
            }))
        );

        const ratingsResults = await Promise.all(ratingsPromises);
        const ratingsMap = ratingsResults.reduce((acc, { bookId, ratingData }) => {
          acc[bookId] = ratingData;
          return acc;
        }, {});

        // Transform API data to match original UI structure
        const transformBook = (book) => {
          const ratingInfo = ratingsMap[book.bookId] || {
            averageRating: 4,
            totalRatings: 0
          };

          return {
            id: book.bookId,
            title: book.title,
            author: book.authorName,
            category: book.categoryName,
            image: book.coverImagePath || 'https://via.placeholder.com/150',
            rating: ratingInfo.averageRating,
            ratingCount: ratingInfo.totalRatings,
            available: book.availableCopies > 0
          };
        };

        setBooksData({
          popular: popularRes.data.map(transformBook),
          recommended: booksRes.data.slice(0, 10).map(transformBook),
          newCollections: booksRes.data.slice(-8).map(transformBook), // Last 8 books as new collections
          ratings: ratingsMap
        });
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.message);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Preserve original books data structure
  const books = useMemo(() => ({
    recommended: booksData.recommended,
    popular: booksData.popular,
  }), [booksData]);

  const allBooks = useMemo(
    () => [...booksData.recommended, ...booksData.popular, ...booksData.newCollections],
    [booksData]
  );

  const filtered = useMemo(() => {
    if (!filter) return [];

    if (filter.type === "all") return allBooks;

    if (filter.type === "category") {
      return allBooks.filter(
        (b) => (b.category || "").toLowerCase() === (filter.value || "").toLowerCase()
      );
    }

    if (filter.type === "subcategory") {
      return allBooks.filter(
        (b) => (b.category || "").toLowerCase() === (filter.parent || "").toLowerCase()
      );
    }

    return allBooks;
  }, [filter, allBooks]);

  const renderStars = (rating = 0) =>
    [...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < (rating || 0) ? "text-yellow-500 fill-yellow-500" : "text-gray-300"
        }`}
      />
    ));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            <p>Error loading data: {error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-2 text-sm bg-red-100 hover:bg-red-200 px-3 py-1 rounded"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-7xl w-full flex flex-col md:flex-row px-4 sm:px-6 lg:px-8 py-4 gap-4">
        <aside className="hidden md:block w-full md:w-64 lg:w-72 flex-none md:sticky md:top-20">
          <Sidebar onSelect={setFilter} />
        </aside>

        <main className="flex-1 min-w-0">
          <div className="md:hidden mb-3">
            <button
              type="button"
              onClick={() => setOpenFilters(true)}
              className="inline-flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>

          <div className="bg-white p-4 sm:p-6 rounded-lg border border-gray-200 shadow-sm">
            {!filter ? (
              <>
                <Section title="Recommended" books={books.recommended} />
                <Section title="Popular" books={books.popular} />
                <NewBookCollections books={booksData.newCollections} />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
                    Showing results for:{" "}
                    <span className="text-sky-600">
                      {filter.type === "subcategory"
                        ? `${filter.parent} → ${filter.value}`
                        : filter.value || "All"}
                    </span>
                  </h2>
                  <button
                    onClick={() => setFilter(null)}
                    className="text-sm text-gray-600 hover:text-sky-600"
                  >
                    Clear
                  </button>
                </div>

                {filtered.length === 0 ? (
                  <div className="text-gray-500 text-sm">No books found.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filtered.map((b) => (
                      <div
                        key={b.id}
                        className="bg-white rounded-xl shadow-sm hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ease-in-out p-3 flex flex-col"
                      >
                        <img
                          src={b.image}
                          alt={b.title}
                          className="w-full h-40 object-cover rounded-md"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/150';
                          }}
                        />
                        <div className="mt-3 flex-1">
                          <h4 className="font-semibold text-sm text-gray-800">
                            {b.title}
                          </h4>
                          <p className="text-xs text-gray-600">{b.author}</p>
                          <div className="flex items-center mt-1">
                            {renderStars(b.rating)}
                            <span className="ml-2 text-xs text-gray-500">
                              {b.ratingCount?.toLocaleString?.() || 0}
                            </span>
                          </div>
                          <p
                            className={`text-xs font-medium mt-2 ${
                              b.available ? "text-green-600" : "text-red-500"
                            }`}
                          >
                            {b.available ? "Available" : "Out Of Stock"}
                          </p>
                        </div>
                        <div className="mt-3">
                          <Link
                            to={`/book/${b.id}`}
                            className="inline-block w-full text-center bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold px-4 py-2 rounded-md"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FeaturedBanner />
      </div>

      {openFilters && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setOpenFilters(false)}
          />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] bg-white shadow-2xl p-4 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-semibold text-gray-800">Filters</h3>
              <button
                aria-label="Close filters"
                onClick={() => setOpenFilters(false)}
                className="p-2 rounded-md hover:bg-gray-100"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <Sidebar
              onSelect={(v) => {
                setFilter(v);
                setOpenFilters(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}