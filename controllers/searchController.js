import { createClient } from '@supabase/supabase-js';


// Search invoices by number or client name
// This function allows users to search for invoices based on invoice number or client name

export const searchInvoice = async (req, res) => {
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
    const { term } = req.query;

     if (!term) {
      const term = req.query.term?.trim();

      if (!term) {
        return res.status(400).json({ message: 'Search term is missing or invalid' });
      }
    }

    // 🧾 Search invoices scoped to user & term
    const { data: invoices, error: fetchError } = await supabase
      .from('invoice_details')
      .select('*')
      .eq('user_id', userId)
      .or(`client_name.ilike.%${term}%,invoice_number.ilike.%${term}%`)

    if (fetchError) throw fetchError;

    if (!invoices || invoices.length === 0) {
      return res.json({ msg: 'No data available for the search term or keyword' });
    }

    return res.json(invoices);

  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).send('Server error');
  }
};

// Search clients by name or phone
// This function is similar to the searchInvoice but focuses on client records

export const searchClient = async (req, res) => {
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
    const { term } = req.query;

    if (!term) {
      const term = req.query.term?.trim();

      if (!term) {
        return res.status(400).json({ message: 'Search term is missing or invalid' });
      }
    }

    
    // 🧠 Search client records for matches in name or phone
    const { data: clients, error: fetchError } = await supabase
     .from('clients')
      .select('*')
      .eq('user_id', userId)
      .or(`name.ilike.%${term}%,phone.ilike.%${term}%`)

    if (fetchError) throw fetchError;

    if (!clients || clients.length === 0) {
      return res.json({ msg: 'No data available for the search term or keyword' });
    }

    return res.json(clients);

  } catch (err) {
    console.error('Search client error:', err.message);
    res.status(500).send('Server error');
  }
};