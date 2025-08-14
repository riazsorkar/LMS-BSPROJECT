// CategoryList.jsx
import React, { useEffect, useState } from "react";
import api from "../../api"; // adjust path if api.js is outside Dashboard folder

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  const [editingCategory, setEditingCategory] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await api.get("/Categories");
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name) return;
    try {
      await api.post("/Categories", newCategory);
      setNewCategory({ name: "", description: "" });
      fetchCategories();
    } catch (err) {
      console.error("Error adding category:", err);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await api.delete(`/Categories/${id}`);
      fetchCategories();
    } catch (err) {
      console.error("Error deleting category:", err);
    }
  };

  const handleEditCategory = async () => {
    if (!editingCategory.name) return;
    try {
      await api.put(`/Categories/${editingCategory.categoryId}`, {
        name: editingCategory.name,
        description: editingCategory.description,
      });
      setEditingCategory(null);
      fetchCategories();
    } catch (err) {
      console.error("Error editing category:", err);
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
      <h1>Categories Management</h1>

      {/* Add New Category */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Name"
          value={newCategory.name}
          onChange={(e) =>
            setNewCategory({ ...newCategory, name: e.target.value })
          }
          style={{ marginRight: "10px" }}
        />
        <input
          type="text"
          placeholder="Description"
          value={newCategory.description}
          onChange={(e) =>
            setNewCategory({ ...newCategory, description: e.target.value })
          }
          style={{ marginRight: "10px" }}
        />
        <button onClick={handleAddCategory}>Add Category</button>
      </div>

      {/* Categories Table */}
      <table style={tableStyle}>
        <thead>
          <tr>
            <th style={thTdStyle}>ID</th>
            <th style={thTdStyle}>Name</th>
            <th style={thTdStyle}>Description</th>
            <th style={thTdStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((category) => (
            <tr key={category.categoryId}>
              <td style={thTdStyle}>{category.categoryId}</td>
              <td style={thTdStyle}>
                {editingCategory?.categoryId === category.categoryId ? (
                  <input
                    value={editingCategory.name}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        name: e.target.value,
                      })
                    }
                  />
                ) : (
                  category.name
                )}
              </td>
              <td style={thTdStyle}>
                {editingCategory?.categoryId === category.categoryId ? (
                  <input
                    value={editingCategory.description}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        description: e.target.value,
                      })
                    }
                  />
                ) : (
                  category.description
                )}
              </td>
              <td style={thTdStyle}>
                {editingCategory?.categoryId === category.categoryId ? (
                  <>
                    <button onClick={handleEditCategory}>Save</button>
                    <button onClick={() => setEditingCategory(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setEditingCategory(category)}>
                      Edit
                    </button>
                    <button
                      style={{ marginLeft: "10px" }}
                      onClick={() => handleDeleteCategory(category.categoryId)}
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

export default CategoryList;
