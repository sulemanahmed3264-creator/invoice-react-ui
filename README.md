# Invoice Management System — Frontend

A responsive Invoice Management System frontend built with React and Vite. It provides an interface for managing customer invoices and connecting with the backend API.

## Technologies Used

- React
- JavaScript
- CSS
- Vite
- React Router DOM
- Fetch API

## Features

- User login interface
- Invoice dashboard
- Invoice summary cards
- Search invoices
- Filter invoices
- Sort invoices
- Create new invoices
- View invoice details
- Edit existing invoices
- Delete invoices
- Mark invoices as Paid
- Display Unpaid and Overdue statuses
- Print and download invoices as PDF
- Backend API integration

## Project Structure

```text
invoice-react-ui/
├── public/
├── src/
│   ├── assets/
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Invoices.jsx
│   │   ├── AddInvoice.jsx
│   │   ├── ViewInvoice.jsx
│   │   └── EditInvoice.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Installation

Clone the repository:

```bash
git clone https://github.com/sulemanahmed3264-creator/invoice-react-ui.git
```

Navigate into the project:

```bash
cd invoice-react-ui
```

Install dependencies:

```bash
npm install
```

## Run the Application

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal. By default:

```text
http://localhost:5173
```

## Backend Connection

The frontend communicates with the Invoice Management System backend API.

Make sure the backend server is running at:

```text
http://localhost:5000
```

Start the backend separately before using the application.

## Author

Suleman Ahmed

## Project

Invoice Management System