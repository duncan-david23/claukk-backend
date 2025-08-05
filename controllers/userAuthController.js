import bcrypt from 'bcrypt';
import db from '../configs/db.js'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'


export const createUser = async (req,res)=> {
  const {email, password} = req.body;
  const saltRounds = 10;
    
    try {
      
      let userExist = await db.query(`SELECT * FROM user_profile WHERE email=$1`, [email]);
      
      if(userExist.rows.length > 0){
        return res.send('User with this email already exists.')
      }

    //   if(!username){
    //     return res.status(401).json({message:"user does not exist"});
    //   }
      const uniqueUserId = crypto.randomBytes(32).toString('hex'); 
      
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      
      const userResult = await db.query('INSERT INTO user_profile (user_id, email, password) VALUES($1, $2, $3) RETURNING user_id', [uniqueUserId, email, hashedPassword]);

      const usrId = uniqueUserId;

      res.status(201).json({message:'user has been successfully registered', user_id: usrId});
      

    } catch (error) {
       // Rollback in case of an error
        await db.query('ROLLBACK');
      console.error('An error occurred during signup:', error);
      res.status(401).json({message:'An error occurred during signup'})
    }
    
}

export const loginUser = async (req, res)=> {
    const {email, password} = req.body;

    try {
      let userExist = await db.query('SELECT * FROM user_profile WHERE email=$1', [email]);
      if(userExist.rows.length === 0){
        return res.send('Invalid login details or incorrect email')
      }

      const user = userExist.rows[0];
      const usrId = user.user_id;
      
      
      const matchedPassword = await bcrypt.compare(password, user.password);
      if(!matchedPassword){
        return res.send('Incorrect password');
      }

       // create jwt token
       const accessToken = jwt.sign({id: user.user_id, email: user.email}, process.env.ACCESS_SECRET, {expiresIn: "15m"})
       const refreshToken = jwt.sign({ id: user.user_id }, process.env.REFRESH_SECRET, { expiresIn: "7d" });
      
       res.json({
        success: true,
        accessToken: accessToken,
        refreshToken: refreshToken,
        user: {
            id: user.user_id,
            email: user.email,
        },
        msg: 'Login successfully'
    })
      
    } catch (error) {
      console.error('error during login:', error)
      res.send('An error occurred during login.')
    }


  }

  // Route to request a new access token using the refresh token
  export const refreshToken = async (req, res) => {
    // const refreshToken = req.cookies.refreshToken; // Get refresh token from cookies.. +> only when in production

  const  refreshToken = req.body.refToken

   if (!refreshToken) {
    return res.status(403).json({ message: "No refresh token" });
  }
  
    try {

        jwt.verify(refreshToken, process.env.REFRESH_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid refresh token" });
        
        const newAccessToken = jwt.sign({ userId: user.user_id }, process.env.ACCESS_SECRET, { expiresIn: "15m" });
        
        res.json({ accessToken: newAccessToken });
     
    }) 
    
    } catch (err) {
      res.status(403).json({ message: "Invalid refresh token" });
    }
  };


  // Route to logout by clearing cookies from the browser
  export const logoutUser = (req, res)=> {
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out successfully" });
}