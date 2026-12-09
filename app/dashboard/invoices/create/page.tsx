import { Metadata } from "next";

// Import the invoice form component
import Form from "@/app/ui/invoices/create-form";

// Import the breadcrumbs navigation component
import Breadcrumbs from "@/app/ui/invoices/breadcrumbs";

// Import the function that fetches customers from the database
import { fetchCustomers } from "@/app/lib/data";

export const metadata: Metadata = {
  title: "Create Invoice",
};

// This is an async Server Component
export default async function Page() {
  // Get the list of customers
  const customers = await fetchCustomers();

  return (
    <main>
      {/* Show the navigation path */}
      <Breadcrumbs
        breadcrumbs={[
          { label: "Invoices", href: "/dashboard/invoices" },
          {
            label: "Create Invoice",
            href: "/dashboard/invoices/create",
            active: true,
          },
        ]}
      />

      {/* Pass the customer list to the invoice form */}
      <Form customers={customers} />
    </main>
  );
}
