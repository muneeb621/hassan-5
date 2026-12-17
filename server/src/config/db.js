import mongoose from 'mongoose';
import { env } from './env.js';

export const dbState = {
  type: 'disconnected',
  uri: null,
  error: null,
};

export function redactUri(uri = '') {
  return uri.replace(/\/\/([^:@/]+):([^@/]+)@/, '//$1:****@');
}

const candidates = [];
if (env.mongodbUri) candidates.push({ type: 'atlas', uri: env.mongodbUri });
candidates.push({ type: 'local', uri: env.localMongoUri });

async function connectMemory() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mongod = await MongoMemoryServer.create();
  globalThis.__EVENTSPHERE_MEMORY_MONGO__ = mongod;
  return mongod.getUri('eventsphere');
}

/**
 * Resilient connection chain: Atlas -> Local MongoDB -> In-memory MongoDB.
 * Returns the active db state and never silently pretends to be connected.
 */
export async function connectDB() {
  for (const candidate of candidates) {
    try {
      await mongoose.connect(candidate.uri, {
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 20,
        autoIndex: true,
      });
      dbState.type = candidate.type;
      dbState.uri = redactUri(candidate.uri);
      dbState.error = null;
      console.log(`[db] connected → ${candidate.type} (${dbState.uri})`);
      return dbState;
    } catch (error) {
      dbState.error = error.message;
      console.warn(`[db] ${candidate.type} unavailable: ${error.message}`);
      await mongoose.disconnect().catch(() => {});
    }
  }

  try {
    console.warn('[db] falling back to in-memory MongoDB…');
    const uri = await connectMemory();
    await mongoose.connect(uri);
    dbState.type = 'memory';
    dbState.uri = 'mongodb-memory-server';
    dbState.error = null;
    console.log('[db] connected → in-memory MongoDB (data is ephemeral)');
    return dbState;
  } catch (error) {
    dbState.error = error.message;
    throw new Error(
      `Could not connect to any MongoDB instance. Start MongoDB locally, set MONGODB_URI, or install mongodb-memory-server. Last error: ${error.message}`,
    );
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  const memory = globalThis.__EVENTSPHERE_MEMORY_MONGO__;
  if (memory) {
    await memory.stop().catch(() => {});
    globalThis.__EVENTSPHERE_MEMORY_MONGO__ = null;
  }
  dbState.type = 'disconnected';
}
