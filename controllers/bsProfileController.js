import db from '../configs/db.js'
import { createClient } from '@supabase/supabase-js';




export const createBsProfile = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  // 🧠 Use token-scoped Supabase client so auth.uid() resolves during RLS
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const { data: authUser, error: authError } = await supabase.auth.getUser();

  if (authError || !authUser) {
    return res.status(401).json({ message: 'Invalid token', error: authError?.message });
  }

  const userId = authUser.user.id;
  const formData = req.body;

  try {
    const { data: existingData, error: fetchError } = await supabase
      .from('business_profile')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError && fetchError.code !== 'PGRST116') {
      throw fetchError;
    }

    if (existingData) {
      const updatedData = {
        bsname: formData.bsname || existingData.bsname,
        bsindustry: formData.bsindustry || existingData.bsindustry,
        bsmail: formData.bsmail || existingData.bsmail,
        bsnumber: formData.bsnumber || existingData.bsnumber,
        bsnumber2: formData.bsnumber2 || existingData.bsnumber2,
        bsaddress: formData.bsaddress || existingData.bsaddress,
        bswebsite_url: formData.bswebsite_url || existingData.bswebsite_url,
        currency: formData.currency || existingData.currency,
        bs_id: formData.bs_id || existingData.bs_id,
        bscolor: formData.bscolor || existingData.bscolor
      };

      const { data, error } = await supabase
        .from('business_profile')
        .update(updatedData)
        .eq('user_id', userId)
        .select()
        .maybeSingle();

      if (error) throw error;

      return res.status(200).json({
        message: 'Profile updated successfully',
        data,
      });
    } else {
      const { data, error } = await supabase
        .from('business_profile')
        .insert({
          user_id: userId,
          bsname: formData.bsname,
          bsindustry: formData.bsindustry,
          bsmail: formData.bsmail,
          bsnumber: formData.bsnumber,
          bsnumber2: formData.bsnumber2,
          bsaddress: formData.bsaddress,
          bswebsite_url: formData.bswebsite_url,
          currency: formData.currency,
          bs_id: formData.bs_id,
          bscolor: formData.bscolor
        })
        .select()
        .single();

      if (error) throw error;

      return res.status(201).json({
        message: 'Profile created successfully',
        data,
      });
    }
  } catch (error) {
    console.error('Profile error:', error.message);
    return res.status(500).json({
      message: 'An error occurred',
      error: error.message,
    });
  }
};


// controller to get the business profile
// This is used to get the business profile of the user

export const getBsProfile = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) return res.status(401).json({ message: 'No token provided' });

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    const { data, error } = await supabase
      .from('business_profile')
      .select('*')
     .maybeSingle();

    // if (error) throw error;

    res.status(200).json({ data });
  } catch (error) {
    console.error('Error fetching business profile:', error.message);
    res.status(500).json({
      message: 'Error fetching business profile',
      error: error.message,
    });
  }
};

// controller to get the business profile currency
// This is used to get the currency of the business profile


export const getCurrency = async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) return res.status(401).json({ message: 'No token provided' });

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    const { data, error } = await supabase
      .from('business_profile')
      .select('currency')
     .maybeSingle();

    // if (error) throw error;

    res.status(200).json({ data });
  } catch (error) {
    console.error('Error fetching currency:', error.message);
    res.status(500).json({
      message: 'Error fetching currency',
      error: error.message,
    });
  }
};