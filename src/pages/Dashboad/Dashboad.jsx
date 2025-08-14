import React, { useEffect, useState } from "react";
import api from "../../api";
import AuthorList from "./AuthorList"; // import Authors list
import BookList from "./BookList";
import CategoryList from "./CategoryList";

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

  useEffect(() => {
    if (activeTab === "dashboard") fetchDashboardStats();
  }, [activeTab]);

  const fetchDashboardStats = async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    }
  };

  const sidebarStyle = {
    width: "220px",
    backgroundColor: "#2c3e50",
    color: "#ecf0f1",
    padding: "20px",
    height: "100vh",
    boxSizing: "border-box",
  };

  const sidebarItemStyle = (isActive) => ({
    padding: "10px 0",
    cursor: "pointer",
    borderRadius: "4px",
    backgroundColor: isActive ? "#34495e" : "transparent",
    marginBottom: "5px",
  });

  const containerStyle = {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
  };

  const contentStyle = {
    flex: 1,
    padding: "20px",
    backgroundColor: "#ecf0f1",
    boxSizing: "border-box",
  };

  const cardsContainerStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
  };

  const cardStyle = {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
  };

  return (
    <div style={containerStyle}>
      {/* Sidebar */}
      <aside style={sidebarStyle}>
        <h2>Admin Panel</h2>
        <div
          style={sidebarItemStyle(activeTab === "dashboard")}
          onClick={() => setActiveTab("dashboard")}
        >
          Dashboard
        </div>
        <div
          style={sidebarItemStyle(activeTab === "authors")}
          onClick={() => setActiveTab("authors")}
        >
          Authors
        </div>
        <div
          style={sidebarItemStyle(activeTab === "books")}
          onClick={() => setActiveTab("books")}
        >
          Books
        </div>
        <div
          style={sidebarItemStyle(activeTab === "categories")}
          onClick={() => setActiveTab("categories")}
        >
          Categories
        </div>
      </aside>

      {/* Main Content */}
      <main style={contentStyle}>
        {activeTab === "dashboard" && (
          <div>
            <h1>Dashboard</h1>
            <div style={cardsContainerStyle}>
              <div style={cardStyle}>Total Books: {stats.totalBooks}</div>
              <div style={cardStyle}>Available Books: {stats.availableBooks}</div>
              <div style={cardStyle}>Borrowed Books: {stats.totalBorrowedBooks}</div>
              <div style={cardStyle}>Overdue Books: {stats.overdueBooks}</div>
              <div style={cardStyle}>New Members This Month: {stats.newMembersThisMonth}</div>
              <div style={cardStyle}>Pending Donation Requests: {stats.pendingDonationRequests}</div>
            </div>
          </div>
        )}

        {activeTab === "authors" && <AuthorList />}
        {activeTab === "books" && <BookList />}
        {activeTab === "categories" && <CategoryList />}
        
      </main>
    </div>
  );
};

export default Dashboard;
