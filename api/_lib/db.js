import { MongoClient } from 'mongodb';

const DB_NAME = process.env.MONGODB_DB || 'artofict';

async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  if (!globalThis.__artofictMongoPromise) {
    const client = new MongoClient(uri);
    globalThis.__artofictMongoPromise = client.connect();
  }

  const client = await globalThis.__artofictMongoPromise;
  return client.db(DB_NAME);
}

export async function getLprCollection() {
  const db = await getDb();
  return db.collection('lpr_marks');
}

export async function getPaperClassCollection() {
  const db = await getDb();
  return db.collection('paper_class_records');
}
