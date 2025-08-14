import React, { useEffect, useState } from "react";
import api from "../../api";
import AuthorList from "./AuthorList";
import BookList from "./BookList";
import CategoryList from "./CategoryList";
import { FiHome, FiBook, FiUsers, FiTag, FiChevronRight } from "react-icons/fi";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    totalBorrowedBooks: 0,
    overdueBooks: 0,
    newMembersThisMonth: 0,
    pendingDonationRequests: 0,
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (activeTab === "dashboard") {
      fetchDashboardStats();
    } else {
      setIsLoading(false);
    }
  }, [activeTab]);

  const fetchDashboardStats = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/admin/dashboard");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${color} flex flex-col`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-semibold text-gray-800 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color.replace('border', 'bg').replace('-l-4', '')} bg-opacity-10`}>
          {icon}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 text-white shadow-lg">
        <div className="p-5">
          <h2 className="text-xl font-bold">Library Admin</h2>
        </div>
        <nav className="mt-6">
          <NavItem 
            active={activeTab === "dashboard"}
            onClick={() => setActiveTab("dashboard")}
            icon={<FiHome className="text-lg" />}
            text="Dashboard"
          />
          <NavItem 
            active={activeTab === "authors"}
            onClick={() => setActiveTab("authors")}
            icon={<FiUsers className="text-lg" />}
            text="Authors"
          />
          <NavItem 
            active={activeTab === "books"}
            onClick={() => setActiveTab("books")}
            icon={<FiBook className="text-lg" />}
            text="Books"
          />
          <NavItem 
            active={activeTab === "categories"}
            onClick={() => setActiveTab("categories")}
            icon={<FiTag className="text-lg" />}
            text="Categories"
          />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        <div className="p-6">
          {activeTab === "dashboard" && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <div className="flex items-center text-sm text-gray-500">
                  <span>Admin Panel</span>
                  <FiChevronRight className="mx-1" />
                  <span className="text-indigo-600">Dashboard</span>
                </div>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <StatCard 
                    title="Total Books" 
                    value={stats.totalBooks} 
                    icon={<FiBook className="text-indigo-600" />} 
                    color="border-indigo-500" 
                  />
                  <StatCard 
                    title="Available Books" 
                    value={stats.availableBooks} 
                    icon={<FiBook className="text-green-500" />} 
                    color="border-green-500" 
                  />
                  <StatCard 
                    title="Borrowed Books" 
                    value={stats.totalBorrowedBooks} 
                    icon={<FiBook className="text-blue-500" />} 
                    color="border-blue-500" 
                  />
                  <StatCard 
                    title="Overdue Books" 
                    value={stats.overdueBooks} 
                    icon={<FiBook className="text-red-500" />} 
                    color="border-red-500" 
                  />
                  <StatCard 
                    title="New Members" 
                    value={stats.newMembersThisMonth} 
                    icon={<FiUsers className="text-purple-500" />} 
                    color="border-purple-500" 
                  />
                  <StatCard 
                    title="Pending Donations" 
                    value={stats.pendingDonationRequests} 
                    icon={<FiBook className="text-yellow-500" />} 
                    color="border-yellow-500" 
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === "authors" && <AuthorList />}
          {activeTab === "books" && <BookList />}
          {activeTab === "categories" && <CategoryList />}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, text }) => (
  <div
    className={`flex items-center px-6 py-3 cursor-pointer transition-colors ${active ? 'bg-indigo-800 bg-opacity-25' : 'hover:bg-indigo-600'}`}
    onClick={onClick}
  >
    <div className={`mr-3 ${active ? 'text-white' : 'text-indigo-200'}`}>
      {icon}
    </div>
    <span className={`font-medium ${active ? 'text-white' : 'text-indigo-100'}`}>{text}</span>
    {active && <div className="ml-auto w-1 h-6 bg-white rounded-full"></div>}
  </div>
);

export default Dashboard;