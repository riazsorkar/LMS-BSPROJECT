import { useNavigate, useLocation } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import { Star, Clock } from "lucide-react";
import Sidebar from "../../components/Sidebar/Sidebar";
import api from "../../api";

const getStockStatus = (status = "") => {
  const s = status.toLowerCase();
  if (s.includes("out")) return "Stock Out";
  if (s.includes("upcoming")) return "Upcoming";
  return "Available";
};

const formatCountdown = (targetMs, nowMs) => {
  const diff = Math.max(0, new Date(targetMs).getTime() - nowMs);
  const mins = Math.floor(diff / 60000);
  const days = Math.floor(mins / (60 * 24));
  const hours = Math.floor((mins % (60 * 24)) / 60);
  const minutes = mins % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};

const isToday = (dt) => {
  const d = new Date(dt);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() &&
         d.getMonth() === n.getMonth() &&
         d.getDate() === n.getDate();
};

export default function AllGenres() {
  const navigate = useNavigate();
  const location = useLocation();
  const [allBooks, setAllBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState(location.state?.filter || null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await api.get('/Books');
        const books = response.data.map(book => ({
          id: book.bookId,
          title: book.title,
          author: book.authorName,
          category: book.categoryName,
          image: book.coverImagePath || 'https://via.placeholder.com/150',
          rating: 4, // Default or fetch from ratings API
          ratingCount: 0, // Default or fetch from ratings API
          status: book.availableCopies > 0 ? "Available" : "Out Of Stock",
          availableCopies: book.availableCopies
        }));
        setAllBooks(books);
      } catch (err) {
        console.error("Error fetching books:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();

    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (location.state?.filter !== undefined) setFilter(location.state.filter);
  }, [location.state]);

  const filtered = useMemo(() => {
    if (!filter) return allBooks;

    if (filter.type === "all") return allBooks;

    if (filter.type === "category") {
      return allBooks.filter(
        (b) => (b.category || "").toLowerCase() === (filter.value || "").toLowerCase()
      );
    }

    if (filter.type === "subcategory") {
      return allBooks.filter(
        (b) =>
          (b.category || "").toLowerCase() === (filter.parent || "").toLowerCase()
      );
    }

    return allBooks;
  }, [filter, allBooks]);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar onSelect={setFilter} />
        <div className="flex-1 p-6 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-sky-500"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar onSelect={setFilter} />
        <div className="flex-1 p-6">
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
            Error loading books: {error}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar onSelect={setFilter} />

      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold mb-6">All Genres</h1>

        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length > 0 ? (
            filtered.map((book) => {
              const computedStatus = getStockStatus(book.status);
              const isStocking = computedStatus === "Stocking";

              let pillText = "Available";
              let pillClass = "bg-green-600 text-white";

              if (computedStatus === "Upcoming") {
                pillText = "Upcoming";
                pillClass = "bg-yellow-500 text-white";
              } else if (computedStatus === "Stock Out") {
                pillText = "Not Available";
                pillClass = "bg-red-500 text-white";
              }

              return (
                <div
                  key={book.id}
                  onClick={() => navigate(`/book/${book.id}`)}
                  className="group cursor-pointer rounded-xl overflow-hidden bg-white ring-1 ring-gray-100 shadow-sm hover:-translate-y-1 hover:shadow-lg hover:ring-gray-200 transition-all duration-300 h-full flex flex-col"
                >
                  <div className="relative">
                    <img
                      src={book.image}
                      alt={book.title}
                      className="w-full h-48 sm:h-56 md:h-60 object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/150';
                      }}
                    />
                    <span className={`absolute top-2 left-2 px-2.5 py-1 rounded-md text-[11px] font-semibold shadow ${pillClass}`}>
                      {pillText}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="text-base font-semibold leading-snug line-clamp-2 mb-1 group-hover:text-sky-600 transition-colors">
                      {book.title}
                    </h3>

                    <div className="text-sm text-gray-700 mb-2">
                      by{" "}
                      <span className="text-sky-600 hover:underline">
                        {book.author || "Unknown"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-700">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < (book.rating || 0)
                                ? "text-orange-500 fill-orange-500"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="font-medium">
                        {(book.rating || 4.0).toFixed(1)}
                      </span>
                      <span className="text-gray-500">
                        ({book.ratingCount || 0})
                      </span>
                    </div>

                    <div className="mt-3 text-sm text-sky-600 font-semibold hover:underline">
                      {book.category || "Paperback"}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-sm text-gray-500">No books found.</div>
          )}
        </div>
      </div>
    </div>
  );
}