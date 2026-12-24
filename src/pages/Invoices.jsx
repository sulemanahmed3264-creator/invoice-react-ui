
import React, { useState } from "react";

function Invoices() {
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");

  const invoices = [
    {
      id: "INV-001",
      client: "John Smith",
      email: "john@example.com",
      date: "Dec 10, 2026",
      amount: 1200,
      status: "Paid",
    },
    {
      id: "INV-002",
      client: "Sarah Johnson",
      email: "sarah@example.com",
      date: "Dec 15, 2026",
      amount: 850,
      status: "Unpaid",
    },
    {
      id: "INV-003",
      client: "Michael Brown",
      email: "michael@example.com",
      date: "Dec 18, 2026",
      amount: 2400,
      status: "Paid",
    },
    {
      id: "INV-004",
      client: "Emma Wilson",
      email: "emma@example.com",
      date: "Dec 20, 2026",
      amount: 650,
      status: "Unpaid",
    },
  ];

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesTab =
      activeTab === "All" || invoice.status === activeTab;

    const matchesSearch =
      invoice.client.toLowerCase().includes(search.toLowerCase()) ||
      invoice.id.toLowerCase().includes(search.toLowerCase());

    return matchesTab && matchesSearch;
  });

  const paidTotal = invoices
    .filter((invoice) => invoice.status === "Paid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const unpaidTotal = invoices
    .filter((invoice) => invoice.status === "Unpaid")
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  return (
    <div className="dashboard-container">

      <header className="dashboard-header">
        <div>
          <h1>Invoices</h1>
          <p>Manage and track all your invoices.</p>
        </div>

        <button className="add-invoice-btn">
          + Add Invoice
        </button>
      </header>

      <section className="summary-cards">

        <div className="summary-card">
          <p>Outstanding</p>
          <h2>${unpaidTotal.toLocaleString()}</h2>
          <span>Awaiting payment</span>
        </div>

        <div className="summary-card">
          <p>Total Paid</p>
          <h2>${paidTotal.toLocaleString()}</h2>
          <span>Successfully received</span>
        </div>

      </section>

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

        <div className="invoice-tabs">
          {["All", "Unpaid", "Paid"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "active-tab" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="invoice-table-wrapper">
          <table className="invoice-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.id}</td>
                    <td>
                      <strong>{invoice.client}</strong>
                      <small>{invoice.email}</small>
                    </td>
                    <td>{invoice.date}</td>
                    <td>${invoice.amount.toLocaleString()}</td>
                    <td>
                      <span
                        className={`status-badge ${invoice.status.toLowerCase()}`}
                      >
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">No invoices found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

    </div>
  );
}

export default Invoices;
