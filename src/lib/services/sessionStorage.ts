import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

const DATA_DIR = path.join(process.cwd(), 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

export interface Session {
  id: string;
  userId: string;
  email: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

// Ensure data directory exists
async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

// Read sessions from file
async function readSessions(): Promise<Session[]> {
  try {
    await ensureDataDir();
    const data = await fs.readFile(SESSIONS_FILE, 'utf-8');
    const sessions = JSON.parse(data);
    return sessions.map((session: any) => ({
      ...session,
      expiresAt: new Date(session.expiresAt),
      createdAt: new Date(session.createdAt)
    }));
  } catch (error) {
    return [];
  }
}

// Write sessions to file
async function writeSessions(sessions: Session[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

export class SessionStorage {
  async createSession(userId: string, email: string): Promise<Session> {
    const sessions = await readSessions();
    
    const session: Session = {
      id: uuidv4(),
      userId,
      email,
      token: uuidv4(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      createdAt: new Date()
    };

    sessions.push(session);
    await writeSessions(sessions);
    
    return session;
  }

  async getSession(token: string): Promise<Session | null> {
    const sessions = await readSessions();
    const session = sessions.find(s => s.token === token);
    
    if (!session) {
      return null;
    }

    // Check if session is expired
    if (new Date() > session.expiresAt) {
      await this.deleteSession(token);
      return null;
    }

    return session;
  }

  async deleteSession(token: string): Promise<boolean> {
    const sessions = await readSessions();
    const filtered = sessions.filter(s => s.token !== token);
    
    if (filtered.length === sessions.length) {
      return false; // Session not found
    }

    await writeSessions(filtered);
    return true;
  }

  async deleteUserSessions(userId: string): Promise<void> {
    const sessions = await readSessions();
    const filtered = sessions.filter(s => s.userId !== userId);
    await writeSessions(filtered);
  }

  async cleanupExpiredSessions(): Promise<void> {
    const sessions = await readSessions();
    const now = new Date();
    const active = sessions.filter(s => s.expiresAt > now);
    await writeSessions(active);
  }
}

export const sessionStorage = new SessionStorage();
