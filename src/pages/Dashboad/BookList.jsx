// BookList.jsx
import React, { useEffect, useState } from "react";
import api from "../../api"; // adjust path if api.js is outside Dashboard folder

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [newBook, setNewBook] = useState({
    title: "",
    summary: "",
    coverImagePath: "",
    hardCopyAvailable: false,
    softCopyAvailable: false,
    audioFileAvailable: false,
    totalCopies: 0,
    availableCopies: 0,
    authorName: "",
    categoryName: "",
  });
  const [editingBook, setEditingBook] = useState(null);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await api.get("/Books");
      setBooks(res.data);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  };

  const handleAddBook = async () => {
    if (!newBook.title) return;
    try {
      await api.post("/Books", newBook);
      setNewBook({
        title: "",
        summary: "",
        coverImagePath: "",
        hardCopyAvailable: false,
        softCopyAvailable: false,
        audioFileAvailable: false,
        totalCopies: 0,
        availableCopies: 0,
        authorName: "",
        categoryName: "",
      });
      fetchBooks();
    } catch (err) {
      console.error("Error adding book:", err);
    }
  };

  const handleDeleteBook = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    try {
      await api.delete(`/Books/${id}`);
      fetchBooks();
    } catch (err) {
      console.error("Error deleting book:", err);
    }
  };

  const handleEditBook = async () => {
    if (!editingBook.title) return;
    try {
      await api.put(`/Books/${editingBook.bookId}`, editingBook);
      setEditingBook(null);
      fetchBooks();
    } catch (err) {
      console.error("Error editing book:", err);
    }
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "20px",
  };

  const thTdStyle = {
    border: "1px solid #ccc",
    padding: "8px",
    textAlign: "left",
    verticalAlign: "top",
  };

  return (
    <div>
      <h1>Books Management</h1>

      {/* Add New Book */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Title"
          value={newBook.title}
          onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
          style={{ marginRight: "10px" }}
        />
        <input
          type="text"
          placeholder="Author"
          value={newBook.authorName}
          onChange={(e) => setNewBook({ ...newBook, authorName: e.target.value })}
          style={{ marginRight: "10px" }}
        />
        <input
          type="text"
          placeholder="Category"
          value={newBook.categoryName}
          onChange={(e) => setNewBook({ ...newBook, categoryName: e.target.value })}
          style={{ marginRight: "10px" }}
        />
        <input
          type="number"
          placeholder="Total Copies"
          value={newBook.totalCopies}
          onChange={(e) =>
            setNewBook({ ...newBook, totalCopies: parseInt(e.target.value) || 0 })
          }
          style={{ marginRight: "10px" }}
        />
        <button onClick={handleAddBook}>Add Book</button>
      </div>

      {/* Books Table */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thTdStyle}>ID</th>
            <th style={thTdStyle}>Title</th>
            <th style={thTdStyle}>Author</th>
            <th style={thTdStyle}>Category</th>
            <th style={thTdStyle}>Available Copies</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <tr key={book.bookId}>
              <td style={thTdStyle}>{book.bookId}</td>
              <td style={thTdStyle}>
                {editingBook?.bookId === book.bookId ? (
                  <input
                    value={editingBook.title}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, title: e.target.value })
                    }
                  />
                ) : (
                  book.title
                )}
              </td>
              <td style={thTdStyle}>
                {editingBook?.bookId === book.bookId ? (
                  <input
                    value={editingBook.authorName}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, authorName: e.target.value })
                    }
                  />
                ) : (
                  book.authorName
                )}
              </td>
              <td style={thTdStyle}>
                {editingBook?.bookId === book.bookId ? (
                  <input
                    value={editingBook.categoryName}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, categoryName: e.target.value })
                    }
                  />
                ) : (
                  book.categoryName
                )}
              </td>
              <td style={thTdStyle}>
                {editingBook?.bookId === book.bookId ? (
                  <input
                    type="number"
                    value={editingBook.availableCopies}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        availableCopies: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                ) : (
                  book.availableCopies
                )}
              </td>
              <td style={thTdStyle}>
                {editingBook?.bookId === book.bookId ? (
                  <>
                    <button onClick={handleEditBook}>Save</button>
                    <button onClick={() => setEditingBook(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditingBook(book)}>Edit</button>
                    <button
                      style={{ marginLeft: "10px" }}
                      onClick={() => handleDeleteBook(book.bookId)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BookList;
