import React from "react";
import { createBrowserRouter, Outlet, RouterProvider } from "react-router-dom";
import Layout from "./Layout";
import ApartmentList from "./apartments/pages/ApartmentList";
import Users from "./Users";
import Tenants from "./Tenants";
import TenantsCreate from "./TenantsCreate";
import TenantsEdit from "./TenantsEdit";
import Invoices from "./Invoices";
import InvoicesCreate from "./InvoicesCreate";
import InvoicesId from "./InvoicesId";
import InvoicesIdSms from "./InvoicesIdSms";
import Login from "./Login";
import Dashboard from "./Dashboard";
import Settings from "./Settings";
import AllInvoices from "./AllInvoices";

import { ProtectedRoute } from "./ProtectedRoute";

// 1. Define your routing tree structure
const router = createBrowserRouter([
  // Public route (accessible without login)
  {
    path: "/login",
    element: <Login />,
  },

  // Protected routes wrapper
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: (
          <Layout>
            <Outlet />
          </Layout>
        ), // Layout is nested INSIDE the router frame here
        children: [
          {
            index: true,
            element: <Dashboard />,
          },
          {
            path: "settings",
            element: <Settings />,
          },
          {
            path: "tenants",
            element: <Tenants />,
          },
          {
            path: "invoices",
            element: <AllInvoices />,
          },
          {
            path: "tenants/create",
            element: <TenantsCreate />,
          },
          {
            path: "tenants/:tenantId/edit",
            element: <TenantsEdit />,
          },
          {
            path: "tenants/:tenantId/invoices",
            element: <Invoices />,
          },
          {
            path: "tenants/:tenantId/invoices/create",
            element: <InvoicesCreate />,
          },
          {
            path: "tenants/:tenantId/invoices/:invoiceNumber",
            element: <InvoicesIdSms />,
          },
          {
            path: "tenants/:tenantId/invoices/:invoiceNumber/edit",
            element: <InvoicesId />,
          },
          {
            path: "apartments",
            element: <ApartmentList />,
          },
          {
            path: "users",
            element: <Users />,
          },
        ],
      },
    ],
  },
]);

// 2. Deliver the application bounded inside the provider wrapper
const App: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default App;
