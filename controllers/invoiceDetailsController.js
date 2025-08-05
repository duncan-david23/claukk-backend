import db from '../configs/db.js'
import { createClient } from '@supabase/supabase-js';

export const createInvoiceDetails = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ success: false, message: 'Missing token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  const { data: authUser, error: authError } = await supabase.auth.getUser();
  if (authError || !authUser) {
    return res.status(401).json({ success: false, message: 'Invalid token', error: authError?.message });
  }

  const userId = authUser.user.id;
  const { invoice_amount, invoiceData, invoice_number } = req.body;
  const {
  date_issued,
  due_date,
  client_name,
  client_details,
  invoice_status,
  client_email,
  client_phone,
} = invoiceData;

// ✨ Clean date fields
const cleanDateIssued = date_issued?.trim() ? date_issued : null;
const cleanDueDate = due_date?.trim() ? due_date : null;

  try {
    // 🔍 Check if client exists
    const { data: existingClient, error: clientFetchError } = await supabase
      .from('clients')
      .select('id')
      .eq('user_id', userId)
      .ilike('name', client_name)
      .single();

    let clientId;

    if (clientFetchError && clientFetchError.code !== 'PGRST116') throw clientFetchError;

    if (!existingClient) {
      // 🆕 Create client
      const { data: newClient, error: insertClientError } = await supabase
        .from('clients')
        .insert([{
          name: client_name,
          email: client_email,
          phone: client_phone,
          address: client_details,
          user_id: userId,
        }])
        .select('id')
        .single();

      if (insertClientError) throw insertClientError;

      clientId = newClient.id;
    } else {
      clientId = existingClient.id;
    }

    // 🧾 Create invoice
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoice_details')
      .insert([{
        invoice_number,
        date_issued: cleanDateIssued,
        due_date: cleanDueDate,
        client_name,
        client_details,
        invoice_amount,
        invoice_status,
        user_id: userId,
        client_email,
        client_phone,
        client_id: clientId,
      }])
      .select('invoice_number')
      .single();

    if (invoiceError) throw invoiceError;

    return res.status(201).json({
      success: true,
      message: 'Invoice saved successfully',
      data: invoice,
    });

  } catch (error) {
    console.error('Invoice creation error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while saving the invoice.',
      error: error.message,
    });
  }
};








// controller to fetch invoice details
// This is used to fetch all invoice details for a user


export const getInvoiceDetails = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Missing token',
    });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  try {
    // 🧠 Authenticated user context
    const { data: authUser, error: authError } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        error: authError?.message,
      });
    }

    const userId = authUser.user.id;

    // 📄 Fetch all invoice details for this user
    const { data: invoices, error: invoiceError } = await supabase
      .from('invoice_details')
      .select('*')
      .eq('user_id', userId);

    if (invoiceError) throw invoiceError;

    return res.status(200).json({
      success: true,
      data: invoices,
    });

  } catch (error) {
    console.error('Error fetching invoice data:', error.message);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while fetching invoice data',
      error: error.message,
    });
  }
};





// This is used to update the status of an invoice

export const updateInvoiceDetails = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const invoiceId = req.params.id;
  const { status_value } = req.body;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Missing token',
    });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  try {
    // 🔐 Confirm user identity
    const { data: authUser, error: authError } = await supabase.auth.getUser();

    if (authError || !authUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        error: authError?.message,
      });
    }

    const userId = authUser.user.id;

    // ✏️ Update invoice if it belongs to this user
    const { error: updateError, count } = await supabase
      .from('invoice_details')
      .update({ invoice_status: status_value })
      .match({ id: invoiceId, user_id: userId })
      .select()
      .single();

    if (updateError) throw updateError;

    return res.status(200).json({
      success: true,
      message: 'Status updated successfully',
    });

  } catch (error) {
    console.error('Error updating invoice status:', error.message);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while updating invoice status',
      error: error.message,
    });
  }
};


// controller to update invoice partial payment
// This is used to update the partial payment of an invoice


export const updatePartPayment = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const invoiceId = req.params.id;
  const { part_payment } = req.body;

  if (!token) {
    return res.status(401).json({ message: 'Missing token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    // 🔐 Get authenticated user
    const { data: authUser, error: authError } = await supabase.auth.getUser();
    if (authError || !authUser) {
      return res.status(401).json({ message: 'Invalid token', error: authError?.message });
    }

    const userId = authUser.user.id;

    // 💰 Fetch current invoice amount for this invoice
    const { data: invoice, error: fetchError } = await supabase
      .from('invoice_details')
      .select('invoice_amount')
      .match({ id: invoiceId, user_id: userId })
      .single();

    if (fetchError) throw fetchError;
    if (!invoice) return res.status(404).json({ message: 'Invoice not found or access denied' });

    const amount_due = parseFloat(invoice.invoice_amount - part_payment);

    // 🛠️ Update part payment & amount due
    const { error: updateError } = await supabase
      .from('invoice_details')
      .update({
        part_payment_amount: part_payment,
        amount_due,
      })
      .match({ id: invoiceId, user_id: userId });

    if (updateError) throw updateError;

    return res.status(200).json({ message: 'Part Payment updated successfully' });

  } catch (error) {
    console.error('Error updating invoice partial payment:', error.message);
    return res.status(500).json({
      message: 'An error occurred while updating partial payment',
      error: error.message,
    });
  }
};


// To delete invoice


export const deleteInvoice = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const invoiceId = req.params.id;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Missing token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  try {
    // 🧠 Authenticate user
    const { data: authUser, error: authError } = await supabase.auth.getUser();
    if (authError || !authUser?.user?.id) {
      return res.status(401).json({ success: false, message: 'Invalid token', error: authError?.message });
    }

    const userId = authUser.user.id;

    // 🗑️ Attempt to delete invoice scoped to user
    const { error: deleteError } = await supabase
      .from('invoice_details')
      .delete()
      .match({ id: invoiceId, user_id: userId });

    if (deleteError) throw deleteError;

    return res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
    });

  } catch (error) {
    console.error('Error deleting invoice:', error.message);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while deleting the invoice',
      error: error.message,
    });
  }
};


