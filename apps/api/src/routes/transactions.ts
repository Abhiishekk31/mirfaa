import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import {
  encryptTransaction,
  decryptTransaction,
  EncryptRequest,
  ValidationError,
  DecryptionError,
} from '@mirfa/crypto';
import { storage } from '../storage';

/**
 * Request body for POST /tx/encrypt
 */
interface EncryptRequestBody {
  partyId: string;
  payload: Record<string, any>;
}

/**
 * Route parameters for GET /tx/:id and POST /tx/:id/decrypt
 */
interface TxIdParams {
  id: string;
}

/**
 * Transaction routes
 */
export async function transactionRoutes(fastify: FastifyInstance) {
  /**
   * POST /tx/encrypt
   * Encrypts and stores a new transaction
   */
  fastify.post<{ Body: EncryptRequestBody }>(
    '/tx/encrypt',
    async (request: FastifyRequest<{ Body: EncryptRequestBody }>, reply: FastifyReply) => {
      try {
        const { partyId, payload } = request.body;

        // Validate input
        if (!partyId || typeof partyId !== 'string') {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'partyId is required and must be a string',
          });
        }

        if (!payload || typeof payload !== 'object') {
          return reply.status(400).send({
            error: 'Bad Request',
            message: 'payload is required and must be an object',
          });
        }

        // Encrypt the transaction
        const encryptRequest: EncryptRequest = { partyId, payload };
        const encryptedRecord = encryptTransaction(encryptRequest);

        // Store the encrypted record
        await storage.save(encryptedRecord);

        // Return the encrypted record
        return reply.status(201).send(encryptedRecord);
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        fastify.log.error({ error: errorMessage }, 'Failed to encrypt transaction');
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to encrypt transaction',
        });
      }
    }
  );

  /**
   * GET /tx/:id
   * Retrieves an encrypted transaction by ID
   */
  fastify.get<{ Params: TxIdParams }>(
    '/tx/:id',
    async (request: FastifyRequest<{ Params: TxIdParams }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;

        const record = await storage.get(id);

        if (!record) {
          return reply.status(404).send({
            error: 'Not Found',
            message: `Transaction with id ${id} not found`,
          });
        }

        return reply.status(200).send(record);
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        fastify.log.error({ error: errorMessage }, 'Failed to retrieve transaction');
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to retrieve transaction',
        });
      }
    }
  );

  /**
   * POST /tx/:id/decrypt
   * Decrypts a transaction and returns the original payload
   */
  fastify.post<{ Params: TxIdParams }>(
    '/tx/:id/decrypt',
    async (request: FastifyRequest<{ Params: TxIdParams }>, reply: FastifyReply) => {
      try {
        const { id } = request.params;

        const record = await storage.get(id);

        if (!record) {
          return reply.status(404).send({
            error: 'Not Found',
            message: `Transaction with id ${id} not found`,
          });
        }

        // Decrypt the transaction
        const decrypted = decryptTransaction(record);

        return reply.status(200).send(decrypted);
      } catch (error: unknown) {
        if (error instanceof ValidationError) {
          return reply.status(400).send({
            error: 'Bad Request',
            message: error.message,
          });
        }

        if (error instanceof DecryptionError) {
          return reply.status(400).send({
            error: 'Decryption Failed',
            message: error.message,
          });
        }

        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        fastify.log.error({ error: errorMessage }, 'Failed to decrypt transaction');
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to decrypt transaction',
        });
      }
    }
  );

  /**
   * GET /tx
   * Get all transactions (for debugging)
   */
  fastify.get('/tx', async (request, reply) => {
    try {
      const records = await storage.getAll();
      return reply.status(200).send({
        count: records.length,
        transactions: records,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      fastify.log.error({ error: errorMessage }, 'Failed to retrieve transactions');
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to retrieve transactions',
      });
    }
  });
}
