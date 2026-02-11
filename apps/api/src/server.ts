import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import { transactionRoutes } from './routes/transactions';

// Load environment variables
dotenv.config();

// Validate required environment variables
if (!process.env.MASTER_KEY) {
  console.error('ERROR: MASTER_KEY environment variable is required');
  console.error('Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}

const PORT = parseInt(process.env.PORT || '3001', 10);
const HOST = process.env.HOST || '0.0.0.0';

/**
 * Build and configure Fastify app
 */
async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  });

  // Register CORS
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Register routes
  await fastify.register(transactionRoutes);

  // 404 handler
  fastify.setNotFoundHandler((request, reply) => {
    reply.status(404).send({
      error: 'Not Found',
      message: `Route ${request.method} ${request.url} not found`,
    });
  });

  // Error handler
  fastify.setErrorHandler((error, request, reply) => {
    fastify.log.error(error);
    reply.status(500).send({
      error: 'Internal Server Error',
      message: error.message,
    });
  });

  return fastify;
}

/**
 * Start the server
 */
async function start() {
  try {
    const fastify = await buildApp();

    await fastify.listen({
      port: PORT,
      host: HOST,
    });

    console.log(`
╔═══════════════════════════════════════════════════╗
║   🚀 Mirfa Secure Transactions API                ║
║                                                    ║
║   Server running at: http://${HOST}:${PORT}      ║
║   Environment: ${process.env.NODE_ENV || 'development'}                      ║
║                                                    ║
║   Endpoints:                                       ║
║   - POST /tx/encrypt                               ║
║   - GET  /tx/:id                                   ║
║   - POST /tx/:id/decrypt                           ║
║   - GET  /health                                   ║
╚═══════════════════════════════════════════════════╝
    `);
  } catch (err) {
    console.error('Error starting server:', err);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down gracefully...');
  process.exit(0);
});

// Start the server
start();
