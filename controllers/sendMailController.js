import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

export const sendReminderMessage = async (req, res) => {
  const userId = req.params.id;
  const { message, clientName, clientEmail } = req.body;

  console.log(subject, message, clientName, clientEmail);

  if (!userId || !clientEmail || !clientName) {
    return res.status(400).json({
      success: false,
      message: 'Missing userId or valid client info',
    });
  }

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.PASSWORD_USER,
    },
    tls: { rejectUnauthorized: false },
  });

  const mailOptions = {
    from: '"Claukk" <claukk600@gmail.com>',
    to: clientEmail,
    subject: 'Invoice Reminder',
    text: message,
    replyTo: 'noreply@claukk.com',
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Reminder sent to ${clientEmail}: ${info.messageId}`);

    await supabase.from('reminder_log').insert([
      {
        user_id: userId,
        client_email: clientEmail,
        sent_at: new Date().toISOString(),
      },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Reminder sent',
      client: clientEmail,
    });
  } catch (error) {
    console.error(`❌ Failed to send reminder:`, error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to send reminder',
      error: error.message,
    });
  }
};
