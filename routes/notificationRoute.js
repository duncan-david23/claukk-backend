import express from 'express'
import { getNotification } from '../controllers/notificationController.js'


const router = express.Router();

router.get('/notification-data/:id', getNotification);


export default router;