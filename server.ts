import path from 'path';
import dns from 'dns';
import express, { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import userRouter from './routers/routersuser';
import productRouter from './routers/productrouter';
import payrouter from './routers/payrouter';


import cartRouter from './routers/cartrouter';
import orderRouter from './routers/orderrouter';

dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });
dns.setServers(['8.8.8.8', '1.1.1.1']);
dns.setDefaultResultOrder('ipv4first');

type HttpError = Error & {
  status?: number;
  statusCode?: number;
};

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const DATABASE_URL = process.env.DATABASE_URL;
const isDatabaseReady = () => mongoose.connection.readyState === 1;


////////////////rate limiters///////////////////

import rateLimit from "express-rate-limit";

const limiter = rateLimit({
   windowMs: 15 * 60 * 1000, // 15 دقيقة
   limit: 100, // 100 request لكل IP
   message: "Too many requests, try again later",
});

app.use(limiter);

const loginLimiter = rateLimit({
   windowMs: 10 * 60 * 1000,
   limit: 5,
   message: "Too many login attempts, try again later",
});

app.set("trust proxy", 1);



////////////////rate limiters///////////////////






app.use(
"/api/checkout/webhook",
express.raw({
type:"application/json"}
)
);








app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ message: 'API is running' });
});



app.use(
  cors({
    origin: "https://my-store.vercel.app",
  })
);



app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    database: isDatabaseReady() ? 'connected' : 'disconnected',
  });
});

app.use('/api/users', (_req: Request, res: Response, next: NextFunction) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database is not connected yet' });
  }

  return next();
}, userRouter ,loginLimiter);

app.use('/api/carts', (_req: Request, res: Response, next: NextFunction) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database is not connected yet' });
  }

  return next();
}, cartRouter);


app.use(
   '/api/products',

   (_req: Request, res: Response, next: NextFunction) => {

      if (!isDatabaseReady()) {
         return res.status(503).json({
            message: 'Database is not connected yet',
         });
      }

      return next();

   },

   productRouter
);


app.use('/api/orders', (_req: Request, res: Response, next: NextFunction) => {
  if (!isDatabaseReady()) {
    return res.status(503).json({ message: 'Database is not connected yet' });
  }

  return next();
}, orderRouter);




// =====================
// ❌ payrouter (بدون webhook هنا)
// =====================
app.use(
  '/api/checkout',
  (_req: Request, res: Response, next: NextFunction) => {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        message: 'Database is not connected yet',
      });
    }
    return next();
  },
  payrouter
);






// debug route to list registered routes
app.get('/routes-list', (_req: Request, res: Response) => {
  // @ts-ignore
  const routes = app._router.stack
    .filter((r: any) => r.route)
    .map((r: any) => ({ path: r.route.path, methods: r.route.methods }));
  res.json(routes);
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((error: HttpError, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = error.statusCode || error.status || 500;

  console.error(error);
  res.status(statusCode).json({
    message: statusCode === 500 ? 'Internal server error' : error.message,
  });
});




const connectDatabase = async () => {
  if (!DATABASE_URL) {
    console.error('DATABASE_URL is not defined in backend/.env');
    return;
  }

  await mongoose.connect(DATABASE_URL);
  console.log('Connected to MongoDB');
};







app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  // debug: list route paths
  // @ts-ignore
  const routes = app._router && app._router.stack
    ? app._router.stack.filter((r: any) => r.route).map((r: any) => ({ path: r.route.path, methods: r.route.methods }))
    : [];
  console.log('Registered routes:', routes);
  // debug: list stack layers
  // @ts-ignore
  const layers = app._router && app._router.stack ? app._router.stack.map((l: any) => ({ name: l.name, regexp: l.regexp && l.regexp.source })) : [];
  console.log('Router stack layers:', layers);
});

connectDatabase().catch((error) => {
  console.error('Error connecting to MongoDB:', error);
});
