require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const PORT = process.env.PORT || 5004;
const server = http.createServer(app);

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`\n======================================================`);
      console.log(`🎮 GAMEPORTAL 3D RETRO & MODERN CONSOLE HUB`);
      console.log(`🌐 Server aktif di port: http://localhost:${PORT}`);
      console.log(`📡 Ready for Rumahweb / cPanel & Local Development`);
      console.log(`======================================================\n`);
    });
  } catch (err) {
    console.error('Gagal menjalankan server GamePortal:', err);
    process.exit(1);
  }
};

startServer();

