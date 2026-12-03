import { MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'artofict';
const COLLECTION_NAME = 'lpr_marks';

export async function getLprCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  if (!globalThis.__artofictMongoPromise) {
    const client = new MongoClient(uri);
    globalThis.__artofictMongoPromise = client.connect();
  }

  const client = await globalThis.__artofictMongoPromise;
  const db = client.db(DB_NAME);
  return db.collection(COLLECTION_NAME);
}
