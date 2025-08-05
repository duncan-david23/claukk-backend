import express from 'express';
import {createBsProfile, getBsProfile, getCurrency} from '../controllers/bsProfileController.js'


    const router = express.Router();

    router.put('/bsprofile/:id', createBsProfile);
    router.get('/bsprofile/:id', getBsProfile);
    router.get('/currency/:id', getCurrency);
    


export default router;