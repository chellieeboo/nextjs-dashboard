'use server';

import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

// Import Zod for data validation
import { z } from 'zod';

// Import PostgreSQL to communicate with the database
import postgres from 'postgres';

// Import revalidatePath to refresh cached page data
import { revalidatePath } from 'next/cache';

// Import redirect to navigate the user to another page
import { redirect } from 'next/navigation';

// Connect to the database using the environment variable
const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

// Define the expected format of an invoice
const FormSchema = z.object({
  id: z.string(),
  customerId: z.string({
    invalid_type_error: 'Please select a customer.',
  }),
  amount: z.coerce
    .number()
    .gt(0, { message: 'Please enter an amount greater than $0.' }),
  status: z.enum(['pending', 'paid'], {
    invalid_type_error: 'Please select an invoice status.',
  }),
  date: z.string(),
});

// Define the form state
export type State = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string | null;
};

// Remove id and date because these will be generated automatically
const CreateInvoice = FormSchema.omit({ id: true, date: true });

// Remove id and date for updating an invoice too
const UpdateInvoice = FormSchema.omit({ id: true, date: true });

// This function runs when the invoice form is submitted
export async function createInvoice(prevState: State, formData: FormData) {
  // Validate the submitted form data
  const validatedFields = CreateInvoice.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  // If validation fails, return the errors
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  // Get the validated values
  const { customerId, amount, status } = validatedFields.data;

  // Convert the amount from dollars to cents
  const amountInCents = amount * 100;

  // Get today's date in YYYY-MM-DD format
  const date = new Date().toISOString().split('T')[0];

  // Try to insert the new invoice into the database
  try {
    await sql`
      INSERT INTO invoices (customer_id, amount, status, date)
      VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `;
  } catch (error) {
    // Handle a database error
    return {
      message: 'Database Error: Failed to Create Invoice.',
    };
  }

  // Refresh the invoices page with the latest database data
  revalidatePath('/dashboard/invoices');

  // Redirect the user back to the invoices page
  redirect('/dashboard/invoices');
}

// This function updates an existing invoice
export async function updateInvoice(
  id: string,
  prevState: State,
  formData: FormData,
) {
  // Validate the submitted form data
  const validatedFields = UpdateInvoice.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  // If validation fails, return the errors
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  // Get the validated values
  const { customerId, amount, status } = validatedFields.data;

  // Convert the amount from dollars to cents
  const amountInCents = amount * 100;

  // Try to update the invoice in the database
  try {
    await sql`
      UPDATE invoices
      SET customer_id = ${customerId},
          amount = ${amountInCents},
          status = ${status}
      WHERE id = ${id}
    `;
  } catch (error) {
    // Handle a database error
    return {
      message: 'Database Error: Failed to Update Invoice.',
    };
  }

  // Refresh the invoices page with the latest database data
  revalidatePath('/dashboard/invoices');

  // Redirect the user back to the invoices page
  redirect('/dashboard/invoices');
}

// This function deletes an invoice
export async function deleteInvoice(id: string) {
  // Delete the selected invoice from the database
  await sql`
    DELETE FROM invoices
    WHERE id = ${id}
  `;

  // Refresh the invoices page with the latest database data
  revalidatePath('/dashboard/invoices');
}

// This function authenticates a user during login
export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}