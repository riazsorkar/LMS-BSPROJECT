import React, { useEffect, useState } from "react";
import api from "../../api";
import { FiEdit2, FiTrash2, FiPlus, FiSave, FiX } from "react-icons/fi";

const AuthorList = () => {
  const [authors, setAuthors] = useState([]);
  const [newAuthor, setNewAuthor] = useState({ name: "", biography: "" });
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchAuthors();
  }, []);

  const fetchAuthors = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/Authors");
      setAuthors(res.data);
    } catch (err) {
      console.error("Error fetching authors:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAuthor = async (e) => {
    e.preventDefault();
    if (!newAuthor.name) return;
    try {
      await api.post("/Authors", newAuthor);
      setNewAuthor({ name: "", biography: "" });
      setShowAddForm(false);
      fetchAuthors();
    } catch (err) {
      console.error("Error adding author:", err);
    }
  };

  const handleDeleteAuthor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this author?")) return;
    try {
      await api.delete(`/Authors/${id}`);
      fetchAuthors();
    } catch (err) {
      console.error("Error deleting author:", err);
    }
  };

  const handleEditAuthor = async (e) => {
    e.preventDefault();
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

  const filteredAuthors = authors.filter(author =>
    author.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    author.biography.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-4 md:mb-0">Authors Management</h1>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
            <input
              type="text"
              placeholder="Search authors..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg
              className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <button
            className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition duration-200 whitespace-nowrap"
            onClick={() => setShowAddForm(true)}
          >
            <FiPlus className="mr-2" />
            Add Author
          </button>
        </div>
      </div>

      {/* Add Author Form */}
      {showAddForm && (
        <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Add New Author</h2>
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewAuthor({ name: "", biography: "" });
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <FiX size={20} />
            </button>
          </div>
          <form onSubmit={handleAddAuthor} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={newAuthor.name}
                onChange={(e) => setNewAuthor({ ...newAuthor, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Biography
              </label>
              <textarea
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={3}
                value={newAuthor.biography}
                onChange={(e) => setNewAuthor({ ...newAuthor, biography: e.target.value })}
              />
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setNewAuthor({ name: "", biography: "" });
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition duration-200"
              >
                <FiSave className="mr-2" />
                Save Author
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Biography
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAuthors.length > 0 ? (
                  filteredAuthors.map((author) => (
                    <tr key={author.authorId} className="hover:bg-gray-50">
                      {editingAuthor?.authorId === author.authorId ? (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="text"
                              className="w-full px-3 py-1 border rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              value={editingAuthor.name}
                              onChange={(e) =>
                                setEditingAuthor({
                                  ...editingAuthor,
                                  name: e.target.value,
                                })
                              }
                              required
                            />
                          </td>
                          <td className="px-6 py-4">
                            <textarea
                              className="w-full px-3 py-1 border rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              rows={2}
                              value={editingAuthor.biography}
                              onChange={(e) =>
                                setEditingAuthor({
                                  ...editingAuthor,
                                  biography: e.target.value,
                                })
                              }
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                            <button
                              onClick={handleEditAuthor}
                              className="text-green-600 hover:text-green-900"
                            >
                              <FiSave size={18} />
                            </button>
                            <button
                              onClick={() => setEditingAuthor(null)}
                              className="text-gray-600 hover:text-gray-900"
                            >
                              <FiX size={18} />
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{author.name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-500 line-clamp-2">{author.biography}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                            <button
                              onClick={() => setEditingAuthor(author)}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <FiEdit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteAuthor(author.authorId)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <FiTrash2 size={18} />
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500">
                      No authors found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthorList;