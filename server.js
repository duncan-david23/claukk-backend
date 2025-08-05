import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser'
import db from './configs/db.js'
import userAuthRoute from './routes/userAuthRoute.js'
import bsProfileRoute from './routes/bsProfileRoute.js'
import invoiceDetailsRoute from './routes/invoiceDetailsRoute.js'
import clientsRoute from './routes/clientsRoute.js'
import sendMailRoute from './routes/sendMailRoute.js'
import notificationRoute from './routes/notificationRoute.js'
import searchRoute from './routes/searchRoute.js'
import subscriptionRoute from './routes/subscriptionRoute.js'





    const app = express();
    const port = process.env.PORT || 5000;

    app.use(bodyParser.json());
    app.use(cors());
    app.use(bodyParser.urlencoded({extended:true}));


    app.get('/', (req,res)=> {
        res.send('hello world')
    });


    // middlewares to access routes
    app.use('/api/users', userAuthRoute)
    app.use('/api/users', bsProfileRoute)
    app.use('/api/users', invoiceDetailsRoute)
    app.use('/api/users', clientsRoute)
    app.use('/api/users', sendMailRoute)
    app.use('/api/users', notificationRoute)
    app.use('/api/users', searchRoute)
    app.use('/api/users', subscriptionRoute)
    
    


    db.connect((err)=> {
        if(err){
            console.error('error connecting to the database', err.stack);
        } else{
            console.log('database connected successfully');
        }
      })





    app.listen(port, ()=> {
        console.log(`server is listening on port ${port}`)
    })