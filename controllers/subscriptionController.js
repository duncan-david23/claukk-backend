import db from "../configs/db.js";
import axios from 'axios'


export const subscribe = async (req, res)=> {
        const userId = req.params.id;
        const {name, user_email, plan_code, price} = req.body
        console.log('user_id:',userId, 'user_email:', user_email, 'name:', name, 'plan_code:', plan_code)

       try {
    // // 1️⃣ Find user
    // let userRes = await db.query("SELECT * FROM user_profile WHERE email = $1", [user_email]);
    // let user = userRes.rows[0];

    // if (!user) {
    //   userRes = await db.query("INSERT INTO user_profile (email) VALUES ($1) RETURNING *", [user_email]);
    //   user = userRes.rows[0];
    // }

    // // 2️⃣ Find plan in DB (always trust backend data, not frontend price)
    // const planRes = await db.query("SELECT * FROM plans WHERE name = $1", [name]);
    // const plan = planRes.rows[0];

    // if (!plan) return res.status(400).json({ error: "Plan not found" });

    // // 3️⃣ Initialize transaction with Paystack
    // const paystackRes = await axios.post(
    //   "https://api.paystack.co/transaction/initialize",
    //   {
    //     email: user_email,
    //     plan: plan.plan_code,
    //     amount: plan.monthly_price * 100, // amount in kobo/pesewas
    //   },
    //   {
    //     headers: {
    //       Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    //     },
    //   }
    // );

    // const authorization_url = paystackRes.data.data.authorization_url;

    // // 4️⃣ Return payment URL to frontend
    // res.json({ url: authorization_url });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "Subscription failed" });
  }
}