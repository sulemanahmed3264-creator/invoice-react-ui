import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Invoices from "./pages/Invoices";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/invoices" element={<Invoices />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;