import express from 'express';
import { sendReminderMessage } from '../controllers/sendMailController.js';


const router = express.Router();

router.post('/send-reminder/:id', sendReminderMessage )



export default router;