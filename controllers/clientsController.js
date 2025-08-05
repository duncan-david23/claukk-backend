import { createClient } from '@supabase/supabase-js';

// fetching client data from Supabase

export const getClientsData = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    // 🧠 Get logged-in user
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error(authError?.message || 'Unable to authenticate user');
    }

    const userId = authData.user.id;

    // 🗂️ Fetch client's data scoped to user
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching client data:', error.message || error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};



// Fetching client profile data from Supabase
// This function retrieves a specific client's profile data based on the client ID and user authentication token.

export const getClientProfileData = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const clientId = req.params.id;

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    // 🔒 Authenticate user
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error(authError?.message || 'Unable to authenticate user');
    }

    const userId = authData.user.id;

    // 🎯 Fetch client profile for this user
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .match({ id: clientId, user_id: userId })
      .single();

    if (error) {
      if (error.details?.includes('Row not found')) {
        return res.status(404).json({ error: 'Client not found or unauthorized access' });
      }
      throw error;
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching client profile:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};


// Fetching client invoice data from Supabase
// This function retrieves all invoices associated with a specific client ID.

;

export const getClientInvoiceData = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const clientId = req.params.id;

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    // 🔒 Verify user identity
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error(authError?.message || 'Unable to authenticate user');
    }

    const userId = authData.user.id;

    // 📄 Fetch invoices for client, scoped to owner
    const { data, error } = await supabase
      .from('invoice_details')
      .select('*')
      .match({ client_id: clientId, user_id: userId });

    if (error) throw error;

    return res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching client invoices:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Updating client data in Supabase
// This function updates a client's profile data or creates a new client if it doesn't exist.

export const updateClientData = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const clientId = req.params.id;
  const formData = req.body;

  if (!token) {
    return res.status(401).json({ error: 'Missing or invalid token' });
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  try {
    // 🔐 Validate user identity
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error(authError?.message || 'Unable to authenticate user');
    }

    const userId = authData.user.id;

    // 🔎 Check if client exists for this user
    const { data: existingClient, error: fetchError } = await supabase
      .from('clients')
      .select('*')
      .match({ id: clientId, user_id: userId })
      .single();

    if (fetchError && fetchError.details?.includes('Row not found')) {
      // 🆕 Create new client
      const { data: newClient, error: insertError } = await supabase
        .from('clients')
        .insert({
          name: formData.cName,
          email: formData.cEmail,
          phone: formData.cPhone,
          address: formData.cAddress,
          user_id: userId,
        })
        .select()
        .single();
      if (insertError) throw insertError;

      return res.status(201).json({
        message: 'Profile created successfully',
        data: newClient,
      });
    }

    if (fetchError) throw fetchError;

    // ✏️ Merge and update existing client
    const { data: updatedClient, error: updateError } = await supabase
      .from('clients')
      .update({
        name: formData.cName || existingClient.name,
        email: formData.cEmail || existingClient.email,
        phone: formData.cPhone || existingClient.phone,
        address: formData.cAddress || existingClient.address,
      })
      .match({ id: clientId, user_id: userId })
      .select()
      .single();

    if (updateError) throw updateError;

    return res.status(200).json({
      message: 'Profile updated successfully',
      data: updatedClient,
    });

  } catch (error) {
    console.error('Error updating client data:', error.message);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
    




export const deleteClient = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const clientId = req.params.id;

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
      .from('clients')
      .delete()
      .match({ id: clientId, user_id: userId });

    if (deleteError) throw deleteError;

    return res.status(200).json({
      success: true,
      message: 'Client deleted successfully',
    });

  } catch (error) {
    console.error('Error deleting client:', error.message);
    return res.status(500).json({
      success: false,
      message: 'An error occurred while deleting the client',
      error: error.message,
    });
  }
};