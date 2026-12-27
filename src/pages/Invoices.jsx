import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

function Invoices() {
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("email");

    navigate("/", { replace: true });
  };

  // Get today's date in local format: YYYY-MM-DD
  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  // Check whether an invoice is overdue
  const isOverdue = (invoice) => {
    if (invoice.status === "Paid" || !invoice.dueDate) {
      return false;
    }

    const dueDateString = String(invoice.dueDate).split("T")[0];

    return dueDateString < todayString;
  };

  // Get invoice display status
  const getInvoiceStatus = (invoice) => {
    if (isOverdue(invoice)) {
      return "Overdue";
    }

    return invoice.status || "Unpaid";
  };

  // Show success notification
  const showSuccess = (message) => {
    setSuccessMessage(message);

    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  useEffect(() => {
    if (location.state?.successMessage) {
      showSuccess(location.state.successMessage);

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );
    }
  }, [location.state]);

  // Fetch invoices
  const fetchInvoices = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/invoices"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load invoices.");
      }

      setInvoices(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // Delete invoice
  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `http://localhost:5000/api/invoices/${deleteId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete invoice.");
      }

      setDeleteId(null);

      await fetchInvoices();

      showSuccess("Invoice deleted successfully!");
    } catch (err) {
      setError(err.message || "Unable to delete invoice.");
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  // Filter invoices by status and search
  const filteredInvoices = invoices.filter((invoice) => {
    const invoiceStatus = getInvoiceStatus(invoice);

    const matchesFilter =
      activeTab === "All" || invoiceStatus === activeTab;

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      (invoice.customerName || "").toLowerCase().includes(searchText) ||
      (invoice.invoiceNumber || "").toLowerCase().includes(searchText) ||
      (invoice.customerEmail || "").toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  // Sort filtered invoices
  const sortedInvoices = [...filteredInvoices].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);

      case "highest":
        return Number(b.total || 0) - Number(a.total || 0);

      case "lowest":
        return Number(a.total || 0) - Number(b.total || 0);

      case "newest":
      default:
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
  });

  // Dashboard statistics
  const totalInvoices = invoices.length;

  const paidInvoices = invoices.filter(
    (invoice) => invoice.status === "Paid"
  );

  const unpaidInvoices = invoices.filter(
    (invoice) => invoice.status !== "Paid"
  );

  const paidTotal = paidInvoices.reduce(
    (sum, invoice) => sum + Number(invoice.total || 0),
    0
  );

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard-container">

      {/* Success Notification */}
      {successMessage && (
        <div className="success-notification">
          <span>✓</span> {successMessage}
        </div>
      )}

      {/* Dashboard Header */}
      <header className="dashboard-header">
        <div>
          <h1>Invoices</h1>
          <p>Manage and track all your invoices.</p>
        </div>

        <div className="dashboard-header-actions">
          <button
            className="add-invoice-btn"
            onClick={() => navigate("/add-invoice")}
          >
            + Add Invoice
          </button>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {/* Summary Cards */}
      <section className="summary-cards">

        <div className="summary-card">
          <p>Total Invoices</p>
          <h2>{totalInvoices}</h2>
          <span>All created invoices</span>
        </div>

        <div className="summary-card">
          <p>Total Revenue</p>
          <h2>
            ${paidTotal.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </h2>
          <span>Successfully received</span>
        </div>

        <div className="summary-card">
          <p>Paid Invoices</p>
          <h2>{paidInvoices.length}</h2>
          <span>Successfully paid</span>
        </div>

        <div className="summary-card">
          <p>Unpaid Invoices</p>
          <h2>{unpaidInvoices.length}</h2>
          <span>Awaiting payment</span>
        </div>

      </section>

      {/* Invoice List */}
      <section className="invoice-section">

        <div className="invoice-toolbar">
          <div>
            <h2>All Invoices</h2>
            <p>View and manage your invoices.</p>
          </div>

          <input
            type="text"
            placeholder="Search clients or invoices..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter and Sort Controls */}
        <div className="invoice-controls">

          <div className="filter-control">
            <label htmlFor="status-filter">Filter by Status</label>

            <select
              id="status-filter"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
            >
              <option value="All">All Invoices</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <div className="filter-control">
            <label htmlFor="sort-invoices">Sort By</label>

            <select
              id="sort-invoices"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Amount</option>
              <option value="lowest">Lowest Amount</option>
            </select>
          </div>

        </div>

        {/* Invoice Table */}
        <div className="invoice-table-wrapper">
          <table className="invoice-table">

            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7">Loading invoices...</td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7">
                    {error}
                    <button onClick={fetchInvoices}>
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : sortedInvoices.length > 0 ? (
                sortedInvoices.map((invoice) => {
                  const status = getInvoiceStatus(invoice);

                  return (
                    <tr key={invoice._id}>
                      <td>{invoice.invoiceNumber}</td>

                      <td>
                        <strong>{invoice.customerName}</strong>
                        <small>{invoice.customerEmail}</small>
                      </td>

                      <td>{formatDate(invoice.createdAt)}</td>

                      <td>{formatDate(invoice.dueDate)}</td>

                      <td>
                        ${Number(invoice.total || 0).toLocaleString()}
                      </td>

                      <td>
                        <span className={`status-badge ${status.toLowerCase()}`}>
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="invoice-actions">

                          <button
                            className="view-btn"
                            onClick={() =>
                              navigate(`/view-invoice/${invoice._id}`)
                            }
                          >
                            View
                          </button>

                          <button
                            className="edit-btn"
                            onClick={() =>
                              navigate(`/edit-invoice/${invoice._id}`)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => setDeleteId(invoice._id)}
                          >
                            Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">No invoices found.</td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* Delete Confirmation Popup */}
      {deleteId && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">

            <h2>Delete Invoice?</h2>

            <p>
              Are you sure you want to delete this invoice?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">

              <button
                className="cancel-btn"
                onClick={() => setDeleteId(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Invoices;