
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function EditInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [status, setStatus] = useState("Unpaid");

  const [items, setItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load existing invoice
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

        setInvoiceNumber(data.invoiceNumber);
        setCustomerName(data.customerName);
        setCustomerEmail(data.customerEmail || "");
        setStatus(data.status || "Unpaid");
        setItems(
          data.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            price: item.price,
          }))
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  // Calculate total
  const total = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  // Add item
  const addItem = () => {
    setItems([
      ...items,
      { description: "", quantity: 1, price: 0 },
    ]);
  };

  // Remove item
  const removeItem = (index) => {
    if (items.length === 1) return;

    setItems(items.filter((_, i) => i !== index));
  };

  // Update item
  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];

    updatedItems[index][field] =
      field === "description"
        ? value
        : value === ""
          ? ""
          : Number(value);

    setItems(updatedItems);
  };

  // Save changes
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim()) {
      setError("Please enter customer name.");
      return;
    }

    if (
      items.some(
        (item) =>
          !item.description.trim() ||
          item.quantity < 1 ||
          item.price < 0 ||
          item.quantity === "" ||
          item.price === ""
      )
    ) {
      setError("Please enter valid details for all items.");
      return;
    }

    const invoiceData = {
      invoiceNumber,
      customerName,
      customerEmail,
      status,
      items,
    };

    try {
      setSaving(true);

      const response = await fetch(
        `http://localhost:5000/api/invoices/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(invoiceData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update invoice.");
      }

      navigate("/invoices", {
        state: {
          successMessage: "Invoice updated successfully!",
        },
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        Loading invoice details...
      </div>
    );
  }

  if (error && !invoiceNumber) {
    return (
      <div className="dashboard-container">
        <p className="form-error">{error}</p>
        <button
          className="cancel-btn"
          onClick={() => navigate("/invoices")}
        >
          Back to Invoices
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-container add-invoice-page">

      <header className="dashboard-header">
        <div>
          <h1>Edit Invoice</h1>
          <p>Update existing invoice information.</p>
        </div>
      </header>

      <form onSubmit={handleSubmit}>

        {/* Invoice Information */}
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
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Customer Email</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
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
              <p>Edit products or services.</p>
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

        {error && <p className="form-error">{error}</p>}

        {/* Buttons */}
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
            {saving ? "Updating..." : "Update Invoice"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default EditInvoice;
