import express from 'express';
import {createUser, loginUser, refreshToken, logoutUser } from '../controllers/userAuthController.js'




    const router = express.Router();

    router.post('/signup', createUser);
    router.post('/login', loginUser)
    router.post('/refresh-token', refreshToken)
    router.post('/logout', logoutUser)

export default router;