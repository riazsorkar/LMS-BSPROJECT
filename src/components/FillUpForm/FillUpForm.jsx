import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Upload, Users, BookOpen, HelpCircle, LogOut } from "lucide-react";
import api from "../../api";

export default function FillUpForm() {
  const { id } = useParams(); // /fillup-form/:id
  const [book, setBook] = useState(null);
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();

  // Helper: compute whole-day difference from TODAY to return date
  const calcBorrowDays = (returnDateStr) => {
    if (!returnDateStr) return "";
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const rtn = new Date(returnDateStr);
    const end = new Date(rtn.getFullYear(), rtn.getMonth(), rtn.getDate());
    const diffMs = end - start;
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  // Fetch book details
  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await api.get(`/Books/${id}`);
        setBook(res.data);
      } catch (err) {
        console.error("Error fetching book:", err);
      }
    };
    fetchBook();
  }, [id]);

  // Handle form change
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "returnDate") {
      const autoDays = calcBorrowDays(value);
      setFormData({
        ...formData,
        returnDate: value,
        days: autoDays,
      });
      return;
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  // Submit borrow request
  const handleSubmit = async () => {
    if (!formData.returnDate) {
      alert("Please select a return date.");
      return;
    }

    try {
      await api.post("/Borrows/borrow", {
        bookId: book.bookId,
        dueDate: formData.returnDate,
      });
      alert("Book borrowed successfully!");
      navigate("/profile");
    } catch (err) {
      console.error("Error creating borrow request:", err);
      alert("Failed to borrow book.");
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md px-4 py-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-6">Library</h2>
          <ul className="space-y-3">
            <li>
              <a href="/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-sky-500 hover:underline underline-offset-4">
                <CalendarDays size={18} /> Dashboard
              </a>
            </li>
            <li>
              <a href="/upload" className="flex items-center gap-2 text-gray-700 hover:text-sky-500 hover:underline underline-offset-4">
                <Upload size={18} /> Upload Books
              </a>
            </li>
            <li>
              <a href={`/fillup-form/${id}`} className="flex items-center gap-2 text-sky-600 font-medium">
                <BookOpen size={18} /> Fill Up Form
              </a>
            </li>
            <li>
              <a href="/members" className="flex items-center gap-2 text-gray-700 hover:text-sky-500 hover:underline underline-offset-4">
                <Users size={18} /> Member
              </a>
            </li>
            <li>
              <a href="/checkout" className="flex items-center gap-2 text-gray-700 hover:text-sky-500 hover:underline underline-offset-4">
                <BookOpen size={18} /> Check-out Books
              </a>
            </li>
            <li>
              <a href="/help" className="flex items-center gap-2 text-gray-700 hover:text-sky-500 hover:underline underline-offset-4">
                <HelpCircle size={18} /> Help
              </a>
            </li>
          </ul>
        </div>
        <div>
          <a href="/logout" className="flex items-center gap-2 text-red-600 font-medium hover:underline underline-offset-4">
            <LogOut size={18} /> Logout
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">Fill Up Book Borrow Form</h1>

        {book ? (
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="flex items-start gap-6">
              <img
                src={book.coverImagePath}
                alt={book.title}
                className="w-28 h-36 object-cover rounded"
              />

              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800">{book.title}</h3>
                <p className="text-sm text-gray-500 mb-3">{book.authorName}</p>

                <div className="bg-gray-50 border border-dashed border-gray-300 p-3 rounded mb-4">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Available Copies:</span> {book.availableCopies}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Borrowing Days */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Borrowing Days
                    </label>
                    <div className="w-full border rounded px-3 py-2 bg-gray-50">
                      {formData.days ?? "—"}
                    </div>
                  </div>

                  {/* Return Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Return Date
                    </label>
                    <input
                      type="date"
                      name="returnDate"
                      className="w-full border rounded px-3 py-2"
                      value={formData.returnDate || ""}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p>Loading book details...</p>
        )}

        <div className="mt-10 text-center">
          <button
            onClick={handleSubmit}
            className="bg-sky-500 hover:bg-sky-600 text-white font-semibold px-6 py-3 rounded-md"
          >
            Booked
          </button>
        </div>
      </main>
    </div>
  );
}
