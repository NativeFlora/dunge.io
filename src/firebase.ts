// Shared daily board off-Claude: Firestore over REST with anonymous auth, no SDK.
// Mimics the tiny slice of the artifact db API that main.ts uses:
//   db.collection('runs').where('date', '==', DATE).get()  -> { docs: [{ data() }] }
//   db.collection('runs').doc(uid).get()                   -> { exists, data() }
//   db.collection('runs').doc(uid).set(entry)              -> create-only, one doc per player per day
// Config comes from the build (FIREBASE_API_KEY / FIREBASE_PROJECT_ID). Without it the board stays local.

declare const __FIREBASE__: { apiKey: string; projectId: string };
const CFG = typeof __FIREBASE__ !== 'undefined' ? __FIREBASE__ : { apiKey: '', projectId: '' };
const DOCS = `https://firestore.googleapis.com/v1/projects/${CFG.projectId}/databases/(default)/documents`;
const TOKEN_KEY = 'dungeio:fbtoken';

let token: { id: string; uid: string; exp: number } | null = null;

async function post(url: string, body: any, form = false): Promise<any> {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' },
    body: form ? new URLSearchParams(body).toString() : JSON.stringify(body),
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

async function auth(): Promise<{ id: string; uid: string }> {
  if (token && token.exp > Date.now()) return token;
  let refresh: string | null = null;
  try { refresh = localStorage.getItem(TOKEN_KEY); } catch {}
  let id: string, uid: string, rt: string, ttl: number;
  try {
    if (!refresh) throw 0;
    const j = await post(`https://securetoken.googleapis.com/v1/token?key=${CFG.apiKey}`, { grant_type: 'refresh_token', refresh_token: refresh }, true);
    [id, uid, rt, ttl] = [j.id_token, j.user_id, j.refresh_token, +j.expires_in];
  } catch {
    const j = await post(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${CFG.apiKey}`, { returnSecureToken: true });
    [id, uid, rt, ttl] = [j.idToken, j.localId, j.refreshToken, +j.expiresIn];
  }
  try { localStorage.setItem(TOKEN_KEY, rt); } catch {}
  token = { id, uid, exp: Date.now() + (ttl - 60) * 1000 };
  return token;
}

const docId = (date: string, uid: string) => `${date}_${uid}`;
const decode = (doc: any) => { try { return JSON.parse(doc.fields.payload.stringValue); } catch { return null; } };

export function firebaseDb() {
  if (!CFG.apiKey || !CFG.projectId) return null;
  return {
    collection(_name: 'runs') {
      return {
        where(_f: 'date', _op: '==', date: string) {
          return {
            async get() {
              const res = await post(`${DOCS}:runQuery`, {
                structuredQuery: {
                  from: [{ collectionId: 'runs' }],
                  where: { fieldFilter: { field: { fieldPath: 'date' }, op: 'EQUAL', value: { stringValue: date } } },
                  limit: 1000,
                },
              });
              const docs = (res as any[]).filter(x => x.document).map(x => ({ data: () => decode(x.document) }));
              return { docs };
            },
          };
        },
        doc(_uid: string) {
          // Create-only doc keyed by day + auth uid: Firestore rules reject a second run that day.
          return {
            async get() { return { exists: false, data: () => undefined }; },
            async set(e: { date: string }) {
              const t = await auth();
              const r = await fetch(`${DOCS}/runs/${docId(e.date, t.uid)}?currentDocument.exists=false`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t.id}` },
                body: JSON.stringify({ fields: { date: { stringValue: e.date }, payload: { stringValue: JSON.stringify(e) } } }),
              });
              if (!r.ok && r.status !== 409) throw new Error(String(r.status));
            },
          };
        },
      };
    },
  };
}

/** Anonymous player id, created on first need. */
export async function firebaseUid(): Promise<string> {
  return (await auth()).uid;
}
