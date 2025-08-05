import express from 'express';
import { getClientsData, getClientProfileData, getClientInvoiceData, updateClientData, deleteClient } from "../controllers/clientsController.js";


const router = express.Router();

router.get('/clients-data/:id', getClientsData);
router.get('/client-profile-data/:id', getClientProfileData);
router.get('/client-invoice-data/:id', getClientInvoiceData);
router.put('/update-client-profile-data/:id', updateClientData);
router.delete('/delete-client/:id', deleteClient);




export default router;