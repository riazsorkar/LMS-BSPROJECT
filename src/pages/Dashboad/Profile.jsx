import React, { useEffect, useState } from "react";
import api from "../../api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extendDates, setExtendDates] = useState({});

  // Pagination state
  const [borrowPage, setBorrowPage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);
  const itemsPerPage = 10;

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(""); // "extend" or "return"
  const [selectedBorrow, setSelectedBorrow] = useState(null);

  const fetchData = async () => {
    try {
      const [profileRes, borrowsRes] = await Promise.all([
        api.get("/user/profile"),
        api.get("/Borrows/my-borrows"),
      ]);
      setProfile(profileRes.data);
      setBorrows(Array.isArray(borrowsRes.data) ? borrowsRes.data : [borrowsRes.data]);
    } catch (err) {
      console.error("Error fetching profile data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (type, borrow) => {
    setModalType(type);
    setSelectedBorrow(borrow);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedBorrow(null);
    setModalType("");
  };

  const confirmAction = async () => {
    if (!selectedBorrow) return;

    try {
      if (modalType === "extend") {
        const selectedDate = extendDates[selectedBorrow.borrowId];
        if (!selectedDate) {
          alert("Please select a date to extend.");
          return;
        }
        await api.post("/Borrows/extend", {
          borrowId: selectedBorrow.borrowId,
          newDueDate: selectedDate,
        });
        alert("Borrow extended successfully!");
      } else if (modalType === "return") {
        await api.post(`/Borrows/return/${selectedBorrow.borrowId}`);
        alert("Book returned successfully!");
      }
      fetchData();
    } catch (err) {
      console.error(`Error performing ${modalType}:`, err);
    } finally {
      closeModal();
    }
  };

  function calculateDaysRemaining(dueDate) {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  if (loading) return <div className="p-6">Loading...</div>;

  // Pagination slices
  const borrowedBooks = borrows.filter((b) => b.status === "Borrowed");
  const paginatedBorrows = borrowedBooks.slice(
    (borrowPage - 1) * itemsPerPage,
    borrowPage * itemsPerPage
  );

  const recentActivity = profile.recentActivity || [];
  const paginatedActivity = recentActivity.slice(
    (activityPage - 1) * itemsPerPage,
    activityPage * itemsPerPage
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-4">
        <h2 className="text-xl font-bold mb-6">My Library</h2>
        <ul className="space-y-4">
          <li className="font-medium text-blue-600">Profile</li>
          <li>Borrowed Books</li>
          <li>Settings</li>
        </ul>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6">
        {/* Profile Summary */}
        <section className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="text-2xl font-bold mb-4">Profile Summary</h2>
          <p><strong>Username:</strong> {profile.username}</p>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="bg-gray-100 p-3 rounded">Total Borrowed: {profile.totalBorrowedBooks}</div>
            <div className="bg-gray-100 p-3 rounded">Currently Borrowed: {profile.currentlyBorrowedBooks}</div>
            <div className="bg-gray-100 p-3 rounded">Returned: {profile.returnedBooks}</div>
            <div className="bg-gray-100 p-3 rounded">Overdue: {profile.overdueBooks}</div>
          </div>
        </section>

        {/* Currently Borrowed */}
        <section className="bg-white p-4 rounded-lg shadow mb-6">
          <h2 className="text-2xl font-bold mb-4">Currently Borrowed</h2>
          {paginatedBorrows.map((borrow) => (
            <div key={borrow.borrowId} className="flex flex-col md:flex-row md:items-center gap-4 border-b py-3">
              <img
                src={borrow.book.coverImagePath}
                alt={borrow.book.title}
                className="w-16 h-20 object-cover rounded"
              />
              <div className="flex-1">
                <h3 className="font-semibold">{borrow.book.title}</h3>
                <p className="text-sm text-gray-600">
                  Due Date: {new Date(borrow.dueDate).toLocaleDateString()}{" "}
                  <span className="ml-2 text-gray-800 font-medium">
                    ({calculateDaysRemaining(borrow.dueDate)} days left)
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <input
                  type="date"
                  className="border p-1 rounded"
                  value={extendDates[borrow.borrowId] ? extendDates[borrow.borrowId].split("T")[0] : ""}
                  onChange={(e) =>
                    setExtendDates({
                      ...extendDates,
                      [borrow.borrowId]: new Date(e.target.value).toISOString(),
                    })
                  }
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => openModal("extend", borrow)}
                    className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
                  >
                    Extend
                  </button>
                  <button
                    onClick={() => openModal("return", borrow)}
                    className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  >
                    Return
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Borrow pagination */}
          <div className="flex justify-between mt-4">
            <button
              onClick={() => setBorrowPage((p) => Math.max(p - 1, 1))}
              disabled={borrowPage === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>Page {borrowPage} of {Math.ceil(borrowedBooks.length / itemsPerPage)}</span>
            <button
              onClick={() => setBorrowPage((p) => p + 1)}
              disabled={borrowPage >= Math.ceil(borrowedBooks.length / itemsPerPage)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-2xl font-bold mb-4">Recent Activity</h2>
          <ul className="space-y-3">
            {paginatedActivity.map((activity, idx) => (
              <li key={idx} className="border-b pb-2">
                <p className="font-semibold">{activity.bookTitle}</p>
                <p className="text-sm text-gray-600">
                  Borrowed: {new Date(activity.borrowDate).toLocaleString()}
                  {activity.returnDate && (
                    <> | Returned: {new Date(activity.returnDate).toLocaleString()}</>
                  )}
                </p>
                <span
                  className={`px-2 py-1 text-xs rounded ${
                    activity.status === "Borrowed"
                      ? "bg-yellow-200 text-yellow-800"
                      : "bg-green-200 text-green-800"
                  }`}
                >
                  {activity.status}
                </span>
              </li>
            ))}
          </ul>

          {/* Activity pagination */}
          <div className="flex justify-between mt-4">
            <button
              onClick={() => setActivityPage((p) => Math.max(p - 1, 1))}
              disabled={activityPage === 1}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <span>Page {activityPage} of {Math.ceil(recentActivity.length / itemsPerPage)}</span>
            <button
              onClick={() => setActivityPage((p) => p + 1)}
              disabled={activityPage >= Math.ceil(recentActivity.length / itemsPerPage)}
              className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </section>
      </main>

      {/* Modal */}
      {modalOpen && selectedBorrow && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">
              {modalType === "extend" ? "Confirm Extension" : "Confirm Return"}
            </h3>
            <p className="mb-4">
              {modalType === "extend" ? (
                <>
                  You are extending <strong>{selectedBorrow.book.title}</strong> until{" "}
                  <strong>
                    {extendDates[selectedBorrow.borrowId]
                      ? new Date(extendDates[selectedBorrow.borrowId]).toLocaleDateString()
                      : "No date selected"}
                  </strong>.
                </>
              ) : (
                <>
                  Are you sure you want to return <strong>{selectedBorrow.book.title}</strong>?
                </>
              )}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                className={`px-4 py-2 rounded text-white ${
                  modalType === "extend" ? "bg-blue-500 hover:bg-blue-600" : "bg-red-500 hover:bg-red-600"
                }`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
