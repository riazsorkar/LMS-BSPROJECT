import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Upload, Users, BookOpen, HelpCircle, LogOut, ChevronDown, ChevronUp } from "lucide-react";
import api from "../../api";

export default function Profile() {
  const [userData, setUserData] = useState(null);
  const [borrowedBooks, setBorrowedBooks] = useState([]);
  const [expandedBook, setExpandedBook] = useState(null);
  const [newDueDate, setNewDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch user data and borrowed books
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        setLoading(true);
        // Fetch borrowed books
        const borrowRes = await api.get("/Borrows/my-borrows");
        setBorrowedBooks(borrowRes.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching profile data:", err);
        setLoading(false);
        if (err.response?.status === 401) {
          navigate("/login");
        }
      }
    };
    fetchProfileData();
  }, [navigate]);

  // Handle book return
  const handleReturn = async (borrowId) => {
    try {
      await api.post(`/Borrows/return/${borrowId}`);
      // Refresh the borrowed books list
      const updatedBooks = borrowedBooks.filter(book => book.borrowId !== borrowId);
      setBorrowedBooks(updatedBooks);
      alert("Book returned successfully!");
    } catch (err) {
      console.error("Error returning book:", err);
      alert("Failed to return book.");
    }
  };

  // Handle due date extension
  const handleExtend = async (borrowId) => {
    if (!newDueDate) {
      alert("Please select a new due date");
      return;
    }

    try {
      await api.post("/Borrows/extend", {
        borrowId,
        newDueDate
      });
      // Refresh the borrowed books list
      const updatedBooks = borrowedBooks.map(book => {
        if (book.borrowId === borrowId) {
          return { ...book, dueDate: newDueDate };
        }
        return book;
      });
      setBorrowedBooks(updatedBooks);
      setExpandedBook(null);
      setNewDueDate("");
      alert("Due date extended successfully!");
    } catch (err) {
      console.error("Error extending due date:", err);
      alert("Failed to extend due date.");
    }
  };

  // Toggle book details expansion
  const toggleExpand = (borrowId) => {
    setExpandedBook(expandedBook === borrowId ? null : borrowId);
    setNewDueDate("");
  };

  // Calculate days remaining/overdue
  const calculateDaysStatus = (dueDate) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) {
      return `${diffDays} days remaining`;
    } else if (diffDays === 0) {
      return "Due today";
    } else {
      return `${Math.abs(diffDays)} days overdue`;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar (same as before) */}
      <aside className="w-64 bg-white shadow-md px-4 py-6 flex flex-col justify-between">
        {/* ... keep your existing sidebar code ... */}
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-800">My Profile</h1>

        {loading ? (
          <p>Loading your borrowed books...</p>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">My Borrowed Books</h3>
            
            {borrowedBooks.length > 0 ? (
              <div className="space-y-4">
                {borrowedBooks.map((borrow) => (
                  <div key={borrow.borrowId} className="border rounded-lg p-4">
                    <div 
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => toggleExpand(borrow.borrowId)}
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={borrow.book.coverImagePath}
                          alt={borrow.book.title}
                          className="w-16 h-20 object-cover rounded"
                        />
                        <div>
                          <h4 className="font-medium">{borrow.book.title}</h4>
                          <p className="text-sm text-gray-600">
                            Due: {new Date(borrow.dueDate).toLocaleDateString()}
                          </p>
                          <p className={`text-sm ${
                            new Date(borrow.dueDate) < new Date() ? 'text-red-500' : 'text-green-500'
                          }`}>
                            {calculateDaysStatus(borrow.dueDate)}
                          </p>
                        </div>
                      </div>
                      {expandedBook === borrow.borrowId ? (
                        <ChevronUp className="text-gray-500" />
                      ) : (
                        <ChevronDown className="text-gray-500" />
                      )}
                    </div>

                    {expandedBook === borrow.borrowId && (
                      <div className="mt-4 pt-4 border-t">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600 mb-2">
                              <span className="font-medium">Borrowed on:</span> {new Date(borrow.borrowDate).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-600">
                              <span className="font-medium">Status:</span> {borrow.status}
                            </p>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                Extend Due Date
                              </label>
                              <div className="flex gap-2">
                                <input
                                  type="date"
                                  className="w-full border rounded px-3 py-2 text-sm"
                                  value={newDueDate}
                                  onChange={(e) => setNewDueDate(e.target.value)}
                                  min={new Date().toISOString().split('T')[0]}
                                />
                                <button
                                  onClick={() => handleExtend(borrow.borrowId)}
                                  className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded text-sm"
                                >
                                  Extend
                                </button>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => handleReturn(borrow.borrowId)}
                              className="w-full bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded text-sm"
                            >
                              Return Book
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">You haven't borrowed any books yet.</p>
                <button
                  onClick={() => navigate("/dashboard")}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Browse Books
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}