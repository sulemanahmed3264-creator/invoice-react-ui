import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Invoices from "./pages/Invoices";
import AddInvoice from "./pages/AddInvoice";
import ViewInvoice from "./pages/ViewInvoice";
import EditInvoice from "./pages/EditInvoice";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/add-invoice" element={<AddInvoice />} />
        <Route path="/view-invoice/:id" element={<ViewInvoice />} />
      <Route path="/edit-invoice/:id" element={<EditInvoice />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;