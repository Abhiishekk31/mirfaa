'use client';

import { useState } from 'react';
import { TxSecureRecord } from '@mirfa/crypto';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export default function Home() {
  const [partyId, setPartyId] = useState('party_123');
  const [payload, setPayload] = useState('{\n  "amount": 100,\n  "currency": "AED"\n}');
  const [encryptedRecord, setEncryptedRecord] = useState<TxSecureRecord | null>(null);
  const [fetchedRecord, setFetchedRecord] = useState<TxSecureRecord | null>(null);
  const [decryptedPayload, setDecryptedPayload] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEncrypt = async () => {
    setLoading(true);
    setError(null);
    setEncryptedRecord(null);
    setDecryptedPayload(null);

    try {
      // Parse JSON payload
      const parsedPayload = JSON.parse(payload);

      // Call API to encrypt
      const response = await fetch(`${API_URL}/tx/encrypt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ partyId, payload: parsedPayload }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to encrypt');
      }

      const data = await response.json();
      setEncryptedRecord(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFetch = async () => {
    if (!encryptedRecord) {
      setError('Please encrypt a transaction first');
      return;
    }

    setLoading(true);
    setError(null);
    setFetchedRecord(null);

    try {
      const response = await fetch(`${API_URL}/tx/${encryptedRecord.id}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch');
      }

      const data = await response.json();
      setFetchedRecord(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDecrypt = async () => {
    if (!encryptedRecord) {
      setError('Please encrypt a transaction first');
      return;
    }

    setLoading(true);
    setError(null);
    setDecryptedPayload(null);

    try {
      const response = await fetch(`${API_URL}/tx/${encryptedRecord.id}/decrypt`, {
        method: 'POST',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to decrypt');
      }

      const data = await response.json();
      setDecryptedPayload(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🔐 Mirfa Secure Transactions</h1>
        <p>Envelope Encryption with AES-256-GCM</p>
      </header>

      <main>
        {/* Input Section */}
        <section className="card">
          <h2>1️⃣ Create Transaction</h2>
          
          <div className="form-group">
            <label htmlFor="partyId">Party ID</label>
            <input
              id="partyId"
              type="text"
              value={partyId}
              onChange={(e) => setPartyId(e.target.value)}
              placeholder="party_123"
            />
          </div>

          <div className="form-group">
            <label htmlFor="payload">Payload (JSON)</label>
            <textarea
              id="payload"
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              rows={8}
              placeholder='{"amount": 100, "currency": "AED"}'
            />
          </div>

          <button onClick={handleEncrypt} disabled={loading}>
            {loading ? '⏳ Encrypting...' : '🔒 Encrypt & Save'}
          </button>
        </section>

        {/* Error Display */}
        {error && (
          <div className="error">
            <strong>❌ Error:</strong> {error}
          </div>
        )}

        {/* Encrypted Record */}
        {encryptedRecord && (
          <section className="card">
            <h2>2️⃣ Encrypted Record</h2>
            <div className="result">
              <p><strong>ID:</strong> {encryptedRecord.id}</p>
              <p><strong>Party ID:</strong> {encryptedRecord.partyId}</p>
              <p><strong>Created:</strong> {encryptedRecord.createdAt}</p>
              <details>
                <summary>View Encrypted Data</summary>
                <pre>{JSON.stringify(encryptedRecord, null, 2)}</pre>
              </details>
            </div>

            <div className="button-group">
              <button onClick={handleFetch} disabled={loading}>
                {loading ? '⏳ Fetching...' : '📥 Fetch Record'}
              </button>
              <button onClick={handleDecrypt} disabled={loading} className="primary">
                {loading ? '⏳ Decrypting...' : '🔓 Decrypt'}
              </button>
            </div>
          </section>
        )}

        {/* Fetched Record */}
        {fetchedRecord && (
          <section className="card">
            <h2>3️⃣ Fetched Record</h2>
            <div className="result">
              <p className="success">✅ Successfully retrieved encrypted record</p>
              <pre>{JSON.stringify(fetchedRecord, null, 2)}</pre>
            </div>
          </section>
        )}

        {/* Decrypted Payload */}
        {decryptedPayload && (
          <section className="card">
            <h2>4️⃣ Decrypted Payload</h2>
            <div className="result success-box">
              <p className="success">✅ Successfully decrypted!</p>
              <p><strong>Party ID:</strong> {decryptedPayload.partyId}</p>
              <p><strong>Created:</strong> {decryptedPayload.createdAt}</p>
              <details open>
                <summary>Original Payload</summary>
                <pre>{JSON.stringify(decryptedPayload.payload, null, 2)}</pre>
              </details>
            </div>
          </section>
        )}

        {/* Info Box */}
        <section className="info-box">
          <h3>ℹ️ How It Works</h3>
          <ol>
            <li><strong>Generate DEK:</strong> Random 32-byte Data Encryption Key</li>
            <li><strong>Encrypt Payload:</strong> Use DEK with AES-256-GCM</li>
            <li><strong>Wrap DEK:</strong> Encrypt DEK with Master Key</li>
            <li><strong>Store:</strong> Save encrypted payload + wrapped DEK</li>
            <li><strong>Decrypt:</strong> Unwrap DEK, then decrypt payload</li>
          </ol>
        </section>
      </main>

      <style jsx>{`
        .container {
          max-width: 900px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        header {
          text-align: center;
          margin-bottom: 40px;
        }

        h1 {
          font-size: 2.5rem;
          margin-bottom: 10px;
          color: #1a1a1a;
        }

        header p {
          color: #666;
          font-size: 1.1rem;
        }

        .card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        h2 {
          margin-top: 0;
          color: #1a1a1a;
          font-size: 1.5rem;
        }

        .form-group {
          margin-bottom: 20px;
        }

        label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #333;
        }

        input, textarea {
          width: 100%;
          padding: 12px;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 14px;
          font-family: 'Monaco', 'Courier New', monospace;
          transition: border-color 0.2s;
        }

        input:focus, textarea:focus {
          outline: none;
          border-color: #007bff;
        }

        textarea {
          resize: vertical;
        }

        button {
          background: #007bff;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
          width: 100%;
        }

        button:hover:not(:disabled) {
          background: #0056b3;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        button.primary {
          background: #28a745;
        }

        button.primary:hover:not(:disabled) {
          background: #218838;
        }

        .button-group {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .result {
          background: #f8f9fa;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .result p {
          margin: 8px 0;
        }

        .result strong {
          color: #333;
        }

        pre {
          background: #1e1e1e;
          color: #d4d4d4;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 13px;
          line-height: 1.5;
        }

        details {
          margin-top: 12px;
        }

        summary {
          cursor: pointer;
          font-weight: 600;
          color: #007bff;
          padding: 8px 0;
        }

        summary:hover {
          color: #0056b3;
        }

        .error {
          background: #f8d7da;
          color: #721c24;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 24px;
          border: 1px solid #f5c6cb;
        }

        .success {
          color: #155724;
        }

        .success-box {
          background: #d4edda;
          border: 1px solid #c3e6cb;
        }

        .info-box {
          background: #e7f3ff;
          border: 1px solid #b3d9ff;
          border-radius: 12px;
          padding: 24px;
          margin-top: 24px;
        }

        .info-box h3 {
          margin-top: 0;
          color: #004085;
        }

        .info-box ol {
          margin: 0;
          padding-left: 20px;
        }

        .info-box li {
          margin: 8px 0;
          color: #004085;
        }

        @media (max-width: 768px) {
          .button-group {
            grid-template-columns: 1fr;
          }

          h1 {
            font-size: 2rem;
          }
        }
      `}</style>
    </div>
  );
}
