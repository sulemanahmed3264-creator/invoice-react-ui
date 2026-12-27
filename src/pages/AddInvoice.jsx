
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function AddInvoice() {
  const navigate = useNavigate();

  const [invoiceNumber] = useState(`INV-${Date.now()}`);

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("Unpaid");

  const [items, setItems] = useState([
    { description: "", quantity: 1, price: "" },
  ]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Get today's date in YYYY-MM-DD format
  const today = new Date();
  const todayString = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];

  // Calculate invoice total
  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  // Add another item
  const addItem = () => {
    setItems([
      ...items,
      { description: "", quantity: 1, price: "" },
    ]);
  };

  // Remove an item
  const removeItem = (index) => {
    if (items.length === 1) return;

    setItems(items.filter((_, i) => i !== index));
  };

  // Update item details
  const handleItemChange = (index, field, value) => {
    setItems((previousItems) =>
      previousItems.map((item, i) =>
        i === index
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  // Save invoice to MongoDB
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter customer name.");
      return;
    }

    if (!dueDate) {
      setError("Please select an invoice due date.");
      return;
    }

    if (dueDate < todayString) {
      setError("Due date cannot be earlier than today.");
      return;
    }

    if (
      items.some(
        (item) =>
          !item.description.trim() ||
          item.quantity === "" ||
          item.price === "" ||
          !Number.isFinite(Number(item.quantity)) ||
          !Number.isFinite(Number(item.price)) ||
          Number(item.quantity) < 1 ||
          Number(item.price) < 0
      )
    ) {
      setError("Please enter valid details for all items.");
      return;
    }

    const invoiceData = {
      invoiceNumber,
      customerName,
      customerEmail,
      dueDate,
      status,
      items: items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        price: Number(item.price),
      })),
    };

    try {
      setSaving(true);

      const response = await fetch(
        "http://localhost:5000/api/invoices",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoiceData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save invoice.");
      }

      navigate("/invoices", {
        state: { successMessage: "Invoice saved successfully!" },
      });

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-container add-invoice-page">

      <header className="dashboard-header">
        <div>
          <h1>Add New Invoice</h1>
          <p>Create and manage a new customer invoice.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>

        {/* Customer Information */}
        <section className="invoice-section form-section">

          <h2>Invoice Information</h2>

          <div className="form-grid">

            <div className="form-group">
              <label>Invoice Number</label>
              <input
                type="text"
                value={invoiceNumber}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                placeholder="Enter customer name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Customer Email</label>
              <input
                type="email"
                placeholder="Enter customer email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Due Date *</label>
              <input
                type="date"
                value={dueDate}
                min={todayString}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Payment Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

          </div>
        </section>

        {/* Invoice Items */}
        <section className="invoice-section form-section">

          <div className="form-section-header">
            <div>
              <h2>Invoice Items</h2>
              <p>Add products or services to this invoice.</p>
            </div>

            <button
              type="button"
              className="add-item-btn"
              onClick={addItem}
            >
              + Add Item
            </button>
          </div>

          {items.map((item, index) => (
            <div className="item-row" key={index}>

              <div className="form-group item-description">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="Product or service"
                  value={item.description}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "description",
                      e.target.value
                    )
                  }
                  required
                />
              </div>

              <div className="form-group item-quantity">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "quantity",
                      e.target.value
                    )
                  }
                  required
                />
              </div>

              <div className="form-group item-price">
                <label>Price ($)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter price"
                  value={item.price}
                  onChange={(e) =>
                    handleItemChange(
                      index,
                      "price",
                      e.target.value
                    )
                  }
                  required
                />
              </div>

              <button
                type="button"
                className="remove-item-btn"
                onClick={() => removeItem(index)}
                disabled={items.length === 1}
                title="Remove item"
              >
                Remove
              </button>

            </div>
          ))}

          <div className="invoice-total">
            <span>Grand Total</span>
            <h2>
              ${total.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>

        </section>

        {error && (
          <p className="form-error">{error}</p>
        )}

        {/* Form Buttons */}
        <div className="form-actions">

          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate("/invoices")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-invoice-btn"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Invoice"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default AddInvoice;
