import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = firebaseConfig.apiKey !== "PASTE_API_KEY_HERE" &&
  firebaseConfig.projectId !== "PASTE_PROJECT_ID";

let db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export function isFirebaseConfigured() { return Boolean(db); }

export async function loadEvents() {
  if (!db) return null;
  const snapshot = await getDocs(query(collection(db, "events"), orderBy("date", "asc")));
  return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
}

export async function saveRegistration({ eventId, name, email }) {
  if (!db) throw new Error("Firebase тохиргоо хийгдээгүй байна.");
  await addDoc(collection(db, "registrations"), {
    eventId: String(eventId),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    createdAt: serverTimestamp(),
    status: "pending"
  });
}
