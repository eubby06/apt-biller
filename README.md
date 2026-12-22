# Apt Biller

Apt Biller is a web application for managing apartment tenants and billing. It provides a dashboard for paid, unpaid, and due-soon invoices, along with tools for tenant management, invoice creation and editing, billing settings, and invoice notifications.

## Features

- Track tenants and apartment units
- Create and manage invoices
- Monitor paid and unpaid invoices
- Configure water, electricity, internet, and parking rates
- Send invoice notifications by SMS

## Tech Stack

- React 19
- TypeScript
- Vite
- React Router
- TanStack Query
- Axios
- Tailwind CSS

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set the API URL if needed:

   ```bash
   VITE_API_URL=http://127.0.0.1:8000
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The app communicates with the backend through `/api` endpoints.
