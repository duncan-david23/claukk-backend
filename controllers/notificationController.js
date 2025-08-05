import { createClient } from '@supabase/supabase-js';

export const getNotification = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Missing or invalid token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    // 🔐 Authenticate user
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error(authError?.message || 'Unable to authenticate user');
    }

    const userId = authData.user.id;

    // 🧾 Fetch unpaid invoices scoped to user
    const { data: invoices, error: fetchError } = await supabase
      .from('invoice_details')
      .select('invoice_number, client_name, invoice_status, due_date, invoice_amount, part_payment_amount')
      .eq('user_id', userId)
      .not('invoice_status', 'ilike', 'paid');

    if (fetchError) throw fetchError;

    // 📆 Calculate days_remaining and filter within 3 days
    const today = new Date();

    const upcoming = invoices
      .map(inv => {
        const dueDate = new Date(inv.due_date);
        const timeDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        return { ...inv, days_remaining: timeDiff };
      })
      .filter(inv => inv.days_remaining <= 3)
      .sort((a, b) => a.days_remaining - b.days_remaining); // Closest due date first

    return res.status(200).json({
      message: 'Successfully fetched notification data',
      data: upcoming,
    });

  } catch (error) {
    console.error('Error fetching notification data:', error.message);
    return res.status(500).json({
      message: 'An error occurred while fetching notification data',
      error: error.message,
    });
  }
};