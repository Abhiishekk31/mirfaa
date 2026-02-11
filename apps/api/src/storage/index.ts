import { TxSecureRecord } from '@mirfa/crypto';

/**
 * Simple in-memory storage for secure transaction records
 * In production, this would be replaced with a database (PostgreSQL, MongoDB, etc.)
 */
class InMemoryStorage {
  private records: Map<string, TxSecureRecord> = new Map();

  /**
   * Store a new transaction record
   */
  async save(record: TxSecureRecord): Promise<void> {
    this.records.set(record.id, record);
  }

  /**
   * Retrieve a transaction record by ID
   */
  async get(id: string): Promise<TxSecureRecord | null> {
    return this.records.get(id) || null;
  }

  /**
   * Get all records (for debugging/admin purposes)
   */
  async getAll(): Promise<TxSecureRecord[]> {
    return Array.from(this.records.values());
  }

  /**
   * Delete a record
   */
  async delete(id: string): Promise<boolean> {
    return this.records.delete(id);
  }

  /**
   * Clear all records (for testing)
   */
  async clear(): Promise<void> {
    this.records.clear();
  }

  /**
   * Get storage stats
   */
  async getStats(): Promise<{ count: number }> {
    return { count: this.records.size };
  }
}

// Singleton instance
export const storage = new InMemoryStorage();
