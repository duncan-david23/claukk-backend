import express from 'express';
import { searchInvoice, searchClient } from '../controllers/searchController.js';


const router = express.Router();

router.get('/search-invoice/:id', searchInvoice)
router.get('/search-client/:id', searchClient)

export default router;