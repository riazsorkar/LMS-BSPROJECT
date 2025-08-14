// AuthorList.jsx
import React, { useEffect, useState } from "react";
import api from "../../api";

const AuthorList = () => {
  const [authors, setAuthors] = useState([]);
  const [newAuthor, setNewAuthor] = useState({ name: "", biography: "" });
  const [editingAuthor, setEditingAuthor] = useState(null);

  useEffect(() => {
    fetchAuthors();
  }, []);

  const fetchAuthors = async () => {
    try {
      const res = await api.get("/Authors");
      setAuthors(res.data);
    } catch (err) {
      console.error("Error fetching authors:", err);
    }
  };

  const handleAddAuthor = async () => {
    if (!newAuthor.name) return;
    try {
      await api.post("/Authors", newAuthor);
      setNewAuthor({ name: "", biography: "" });
      fetchAuthors();
    } catch (err) {
      console.error("Error adding author:", err);
    }
  };

  const handleDeleteAuthor = async (id) => {
    if (!window.confirm("Delete this author?")) return;
    try {
      await api.delete(`/Authors/${id}`);
      fetchAuthors();
    } catch (err) {
      console.error("Error deleting author:", err);
    }
  };

  const handleEditAuthor = async () => {
    if (!editingAuthor.name) return;
    try {
      await api.put(`/Authors/${editingAuthor.authorId}`, {
        name: editingAuthor.name,
        biography: editingAuthor.biography,
      });
      setEditingAuthor(null);
      fetchAuthors();
    } catch (err) {
      console.error("Error editing author:", err);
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
  };

  return (
    <div>
      <h1>Authors Management</h1>

      {/* Add New Author */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Name"
          value={newAuthor.name}
          onChange={(e) => setNewAuthor({ ...newAuthor, name: e.target.value })}
          style={{ marginRight: "10px" }}
        />
        <input
          type="text"
          placeholder="Biography"
          value={newAuthor.biography}
          onChange={(e) =>
            setNewAuthor({ ...newAuthor, biography: e.target.value })
          }
          style={{ marginRight: "10px" }}
        />
        <button onClick={handleAddAuthor}>Add Author</button>
      </div>

      {/* Authors Table */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thTdStyle}>ID</th>
            <th style={thTdStyle}>Name</th>
            <th style={thTdStyle}>Biography</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {authors.map((author) => (
            <tr key={author.authorId}>
              <td style={thTdStyle}>{author.authorId}</td>
              <td style={thTdStyle}>
                {editingAuthor?.authorId === author.authorId ? (
                  <input
                    value={editingAuthor.name}
                    onChange={(e) =>
                      setEditingAuthor({
                        ...editingAuthor,
                        name: e.target.value,
                      })
                    }
                  />
                ) : (
                  author.name
                )}
              </td>
              <td style={thTdStyle}>
                {editingAuthor?.authorId === author.authorId ? (
                  <input
                    value={editingAuthor.biography}
                    onChange={(e) =>
                      setEditingAuthor({
                        ...editingAuthor,
                        biography: e.target.value,
                      })
                    }
                  />
                ) : (
                  author.biography
                )}
              </td>
              <td style={thTdStyle}>
                {editingAuthor?.authorId === author.authorId ? (
                  <>
                    <button onClick={handleEditAuthor}>Save</button>
                    <button onClick={() => setEditingAuthor(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditingAuthor(author)}>
                      Edit
                    </button>
                    <button
                      style={{ marginLeft: "10px" }}
                      onClick={() => handleDeleteAuthor(author.authorId)}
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

export default AuthorList;
