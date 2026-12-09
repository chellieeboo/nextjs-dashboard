import { Metadata } from "next";

// Import the invoice edit form
import Form from "@/app/ui/invoices/edit-form";
import { notFound } from "next/navigation";

// Import the breadcrumbs component
import Breadcrumbs from "@/app/ui/invoices/breadcrumbs";

// Import functions to fetch invoice and customer data
import { fetchInvoiceById, fetchCustomers } from "@/app/lib/data";

export const metadata: Metadata = {
  title: "Edit Invoice",
};

// This is an async Server Component
export default async function Page(props: { params: Promise<{ id: string }> }) {
  // Check whether this page is running
  console.log("EDIT PAGE IS RUNNING");

  // Get the dynamic route parameters
  const params = await props.params;

  // Extract the invoice ID
  const id = params.id;

  // Fetch invoice and customer data simultaneously
  const [invoice, customers] = await Promise.all([
    fetchInvoiceById(id),
    fetchCustomers(),
  ]);
  if (!invoice) {
    notFound();
  }

  return (
    <main>
      {/* Display navigation breadcrumbs */}
      <Breadcrumbs
        breadcrumbs={[
          { label: "Invoices", href: "/dashboard/invoices" },
          {
            label: "Edit Invoice",
            href: `/dashboard/invoices/${id}/edit`,
            active: true,
          },
        ]}
      />

      {/* Display the invoice editing form */}
      <Form invoice={invoice} customers={customers} />
    </main>
  );
}
