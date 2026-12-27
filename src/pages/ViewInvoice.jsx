
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function ViewInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  // Fetch invoice
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/invoices/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Invoice not found.");
        }

        setInvoice(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  // Currency formatting
  const formatCurrency = (amount) => {
    return `$${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  // Calculate invoice status
  const getInvoiceStatus = () => {
    if (invoice.status === "Paid") {
      return "Paid";
    }

    if (
      invoice.dueDate &&
      new Date(invoice.dueDate).setHours(0, 0, 0, 0) <
        new Date().setHours(0, 0, 0, 0)
    ) {
      return "Overdue";
    }

    return "Unpaid";
  };

  // Mark invoice as paid
  const handleMarkAsPaid = async () => {
    if (!window.confirm("Are you sure you want to mark this invoice as Paid?")) {
      return;
    }

    try {
      setUpdating(true);

      const response = await fetch(
        `http://localhost:5000/api/invoices/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "Paid",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update invoice.");
      }

      setInvoice(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdating(false);
    }
  };

  // Print / Download PDF
  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <h2>Loading invoice...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <h2>{error}</h2>
        <button
          className="cancel-btn"
          onClick={() => navigate("/invoices")}
        >
          Back to Invoices
        </button>
      </div>
    );
  }

  const status = getInvoiceStatus();

  return (
    <div className="dashboard-container view-invoice-page">

      {/* Page Header */}
      <header className="dashboard-header no-print">
        <div>
          <h1>Invoice Details</h1>
          <p>View, manage and print your invoice.</p>
        </div>

        <div className="view-invoice-actions">

          {invoice.status !== "Paid" && (
            <button
              className="mark-paid-btn"
              onClick={handleMarkAsPaid}
              disabled={updating}
            >
              {updating ? "Updating..." : "Mark as Paid"}
            </button>
          )}

          <button
            className="print-invoice-btn"
            onClick={handlePrint}
          >
            Print / Download PDF
          </button>

          <button
            className="edit-invoice-btn"
            onClick={() => navigate(`/edit-invoice/${id}`)}
          >
            Edit Invoice
          </button>

          <button
            className="cancel-btn"
            onClick={() => navigate("/invoices")}
          >
            Back to Invoices
          </button>

        </div>
      </header>

      {/* Invoice Document */}
      <section className="invoice-section form-section invoice-print-area">

        {/* Invoice Heading */}
        <div className="print-invoice-heading">
          <div>
            <h1>INVOICE</h1>
            <p>Invoice Management System</p>
          </div>

          <span
            className={`status-badge ${status.toLowerCase()}`}
          >
            {status}
          </span>
        </div>

        {/* Invoice Number and Dates */}
        <div className="view-invoice-info">

          <div className="print-invoice-number">
            <label>Invoice Number</label>
            <h2>{invoice.invoiceNumber}</h2>
          </div>

          <div className="view-invoice-dates">
            <div>
              <label>Invoice Date</label>
              <p>{formatDate(invoice.createdAt)}</p>
            </div>

            <div>
              <label>Due Date</label>
              <p>{formatDate(invoice.dueDate)}</p>
            </div>
          </div>

        </div>

        {/* Customer Details */}
        <div className="view-customer-card">

          <h2>Bill To</h2>

          <div className="form-grid print-customer-details">

            <div className="form-group">
              <label>Customer Name</label>
              <p>{invoice.customerName}</p>
            </div>

            <div className="form-group">
              <label>Customer Email</label>
              <p>{invoice.customerEmail || "—"}</p>
            </div>

          </div>

        </div>

        {/* Invoice Items */}
        <div className="view-invoice-items">

          <h2 className="print-items-heading">
            Invoice Items
          </h2>

          <div className="invoice-table-wrapper">

            <table className="invoice-table print-invoice-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {invoice.items.map((item, index) => (
                  <tr key={item._id || index}>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>
                      {formatCurrency(
                        item.quantity * item.price
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

          </div>

        </div>

        {/* Total */}
        <div className="view-invoice-total">

          <div>
            <span>Subtotal</span>
            <p>{formatCurrency(invoice.total)}</p>
          </div>

          <div className="grand-total-row">
            <span>Grand Total</span>
            <h2>{formatCurrency(invoice.total)}</h2>
          </div>

        </div>

        {/* Footer */}
        <div className="print-invoice-footer">
          <p>Thank you for your business!</p>
        </div>

      </section>
    </div>
  );
}

export default ViewInvoice;
