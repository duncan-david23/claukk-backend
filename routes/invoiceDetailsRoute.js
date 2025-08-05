import express from 'express';
import {createInvoiceDetails, getInvoiceDetails, updateInvoiceDetails, updatePartPayment, deleteInvoice  } from '../controllers/invoiceDetailsController.js';


const router = express.Router();

router.post('/invoice-details/:id', createInvoiceDetails)
router.get('/invoice-details/:id', getInvoiceDetails)
router.put('/invoice-details/:id', updateInvoiceDetails)
router.put('/invoice-details/part-payment/:id', updatePartPayment)
router.delete('/invoice-details/deleteInvoice/:id', deleteInvoice)


export default router;