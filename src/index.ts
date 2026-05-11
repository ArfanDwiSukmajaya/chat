import 'dotenv/config';
import express, { Request, Response } from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import chatRoutes from './routes/chat.routes';
import userRoutes from './routes/user.routes';
import hierarchyRoutes from './routes/hierarchy.routes';
import { swaggerSpec } from './lib/swagger';

const app = express();
const port = 3000;

// Buat HTTP server untuk Express dan Socket.io
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' } // Izinkan frontend dari mana saja untuk testing
});

// Simpan instance io ke app agar bisa diakses di controller
app.set('io', io);

// Logika koneksi Socket.io
io.on('connection', (socket) => {
  console.log(`[Socket] User connected: ${socket.id}`);

  // Bergabung ke room lokasi (untuk real-time room appearance)
  socket.on('join_locations', (locations: { regionalId?: string, ruasId?: string, gerbangId?: string }) => {
    if (locations.regionalId) socket.join(`location:regional:${locations.regionalId}`);
    if (locations.ruasId)     socket.join(`location:ruas:${locations.ruasId}`);
    if (locations.gerbangId)  socket.join(`location:gerbang:${locations.gerbangId}`);
    console.log(`[Socket] User ${socket.id} joined location rooms:`, locations);
  });

  // User bergabung ke room spesifik (conversationId) untuk chat
  socket.on('join_room', (conversationId: string) => {
    socket.join(conversationId);
    console.log(`[Socket] User ${socket.id} joined conversation: ${conversationId}`);
  });

  // Fitur indikator typing
  socket.on('typing', ({ conversationId, senderName }) => {
    socket.to(conversationId).emit('typing', { senderName });
  });

  socket.on('stop_typing', ({ conversationId }) => {
    socket.to(conversationId).emit('stop_typing');
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] User disconnected: ${socket.id}`);
  });
});


app.use(express.json());

// Health check
app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'Chat server is running!' });
});

// Swagger UI — buka http://localhost:3000/api-docs buat test endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/hierarchy', hierarchyRoutes);
app.use('/api/chat', chatRoutes);

// Sajikan folder public agar file HTML test bisa dibuka
app.use(express.static('public'));

httpServer.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});