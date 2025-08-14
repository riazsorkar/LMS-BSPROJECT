import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api";

export default function Sidebar({ onSelect }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/Categories');
        setCategories(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching categories:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const setFilter = (payload) => {
    if (onSelect) {
      onSelect(payload);
    } else {
      if (payload) {
        navigate("/all-genres", { state: { filter: payload } });
      }
    }
  };

  const handleCategory = (categoryId, categoryName) => {
    setActiveCategory(categoryId);
    setFilter({
      type: "category",
      value: categoryName,
      categoryId: categoryId
    });
  };

  if (loading) {
    return (
      <aside className="hidden md:block w-64 bg-white p-4 border-r border-gray-200 sticky top-28 overflow-y-hidden">
        <div className="flex justify-center items-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-500"></div>
        </div>
      </aside>
    );
  }

  if (error) {
    return (
      <aside className="hidden md:block w-64 bg-white p-4 border-r border-gray-200 sticky top-28 overflow-y-hidden">
        <div className="text-red-500 text-sm p-2">Error loading categories</div>
      </aside>
    );
  }

  return (
    <aside className="hidden md:block w-64 bg-white p-4 border-r border-gray-200 sticky top-28 overflow-y-hidden space-y-6">
      {/* Category Section */}
      <div>
        <h3 className="text-sm font-bold mb-2">CATEGORY</h3>
        <ul className="space-y-1 mb-2">
          <li>
            <Link
              to="/all-genres"
              className="w-full text-left text-sm text-gray-700 px-2 py-2 rounded block hover:bg-sky-100 transition-all duration-200 font-medium"
              onClick={() => {
                setActiveCategory(null);
                setFilter(null);
              }}
            >
              All Categories
            </Link>
          </li>
        </ul>

        <ul className="space-y-1">
          {categories.map((category) => (
            <li key={category.categoryId}>
              <button
                type="button"
                onClick={() => handleCategory(category.categoryId, category.name)}
                className={`w-full text-left text-sm px-2 py-2 rounded block transition-all duration-200 ${
                  activeCategory === category.categoryId
                    ? "bg-sky-100 text-sky-700 font-medium"
                    : "text-gray-700 hover:bg-sky-50"
                }`}
              >
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}