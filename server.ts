import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { EnglishLevel, RegistrationRecord } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TOTAL_INVITATIONS = 650;
const INITIAL_REMAINING_INVITATIONS = 54;
const COURSE_DATE = 'December 25';
const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');

const ALLOWED_LEVELS = new Set<EnglishLevel>([
  'Beginner',
  'Intermediate',
  'Upper-Intermediate',
  'Advanced',
]);

// Unambiguous uppercase alphanumeric alphabet (excludes 0, O, 1, I)
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

interface StoreData {
  totalInvitations: number;
  remainingInvitations: number;
  courseDate: string;
  usedCodes: string[];
  registrations: RegistrationRecord[];
}

let writeQueue: Promise<unknown> = Promise.resolve();

function withStoreLock<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.catch(() => {});
  return next;
}

async function ensureStore(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoreData;
    if (
      typeof parsed.remainingInvitations === 'number' &&
      Array.isArray(parsed.usedCodes) &&
      Array.isArray(parsed.registrations)
    ) {
      return parsed;
    }
  } catch {
    // Initialize fresh store if missing or unreadable
  }

  const initialStore: StoreData = {
    totalInvitations: TOTAL_INVITATIONS,
    remainingInvitations: INITIAL_REMAINING_INVITATIONS,
    courseDate: COURSE_DATE,
    usedCodes: [],
    registrations: [],
  };
  await fs.writeFile(DATA_FILE, JSON.stringify(initialStore, null, 2), 'utf8');
  return initialStore;
}

async function saveStore(store: StoreData): Promise<void> {
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tempFile, DATA_FILE);
}

function generateUniqueCode(existingCodes: Set<string>): string {
  const randomSegment = (length: number) => {
    const bytes = crypto.randomBytes(length);
    let out = '';
    for (let i = 0; i < length; i++) {
      out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return out;
  };

  for (let attempt = 0; attempt < 200; attempt++) {
    const candidate = `FSL-${randomSegment(4)}-${randomSegment(3)}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  throw new Error('Failed to generate a unique invitation code.');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/status', async (_req, res) => {
    try {
      const store = await withStoreLock(() => ensureStore());
      res.json({
        totalInvitations: store.totalInvitations,
        remainingInvitations: store.remainingInvitations,
        courseDate: store.courseDate,
      });
    } catch (error) {
      console.error('Failed to load campaign status:', error);
      res.status(500).json({ error: 'Unable to load invitation availability.' });
    }
  });

  app.post('/api/register', async (req, res) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const englishLevel = body.englishLevel as EnglishLevel;

    if (fullName.length < 2 || fullName.length > 80) {
      res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const cleanDigits = phone.replace(/[^\d]/g, '');
    if (cleanDigits.length < 8 || cleanDigits.length > 15 || phone.length > 25) {
      res.status(400).json({ error: 'Please enter a valid phone or WhatsApp number.' });
      return;
    }

    if (!ALLOWED_LEVELS.has(englishLevel)) {
      res.status(400).json({ error: 'Please select your current English level.' });
      return;
    }

    try {
      const result = await withStoreLock(async () => {
        const store = await ensureStore();
        if (store.remainingInvitations <= 0) {
          return { soldOut: true as const };
        }

        const usedSet = new Set(store.usedCodes);
        const code = generateUniqueCode(usedSet);
        usedSet.add(code);

        const registration: RegistrationRecord = {
          id: crypto.randomUUID(),
          code,
          fullName,
          email,
          phone,
          englishLevel,
          courseDate: store.courseDate,
          createdAt: new Date().toISOString(),
        };

        store.remainingInvitations = Math.max(0, store.remainingInvitations - 1);
        store.usedCodes = Array.from(usedSet);
        store.registrations.push(registration);

        await saveStore(store);

        return {
          soldOut: false as const,
          registration,
          totalInvitations: store.totalInvitations,
          remainingInvitations: store.remainingInvitations,
          courseDate: store.courseDate,
        };
      });

      if (result.soldOut) {
        res.status(409).json({ error: 'All 650 limited invitations have now been claimed.' });
        return;
      }

      res.status(201).json({
        registration: result.registration,
        totalInvitations: result.totalInvitations,
        remainingInvitations: result.remainingInvitations,
        courseDate: result.courseDate,
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Could not complete your registration. Please try again.' });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FASLa Invitation Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
