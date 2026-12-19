import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';

const port = Number(process.env.PORT ?? 5000);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('MONGODB_URI is required. Copy server/.env.example to server/.env and configure MongoDB.');
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(mongoUri);
    const server = createApp().listen(port, () => {
      console.log(`Trailhead API listening on http://localhost:${port}`);
    });

    async function shutdown() {
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
    }

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exitCode = 1;
  }
}
