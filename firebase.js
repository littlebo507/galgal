import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, query, orderBy, serverTimestamp, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId) &&
  !["ТАНЫ_API_KEY","PASTE_API_KEY_HERE"].includes(firebaseConfig.apiKey) &&
  !["ТАНЫ_PROJECT_ID","PASTE_PROJECT_ID"].includes(firebaseConfig.projectId);

let db = null, auth = null, storage = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
}

const adminEmail = (firebaseConfig.adminEmail || "").trim().toLowerCase();
export function isFirebaseConfigured() { return Boolean(db); }
export function isAdminConfigured() { return Boolean(auth && adminEmail && adminEmail !== "admin_email_here"); }
export function getCurrentUser() { return auth?.currentUser || null; }
export function watchAuth(callback) {
  if (!auth) { callback(null); return () => {}; }
  return onAuthStateChanged(auth, callback);
}
export async function signInAdmin(username, password) {
  if (!isAdminConfigured()) throw new Error("firebase-config.js файлд adminEmail тохируулна уу.");
  if (username.trim() !== "123") throw new Error("Нэвтрэх нэр буруу байна.");
  const credential = await signInWithEmailAndPassword(auth, adminEmail, password);
  if (credential.user.email?.toLowerCase() !== adminEmail) {
    await signOut(auth);
    throw new Error("Энэ бүртгэл админы эрхгүй байна.");
  }
  return credential.user;
}
export async function signOutAdmin() { if (auth) await signOut(auth); }
export async function loadEvents() {
  if (!db) return null;
  const snapshot = await getDocs(query(collection(db, "events"), orderBy("date", "asc")));
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
}
export async function saveRegistration({ eventId, name, email }) {
  if (!db) throw new Error("Firebase тохиргоо хийгдээгүй байна.");
  await addDoc(collection(db, "registrations"), {
    eventId: String(eventId), name: name.trim(), email: email.trim().toLowerCase(),
    createdAt: serverTimestamp(), status: "pending"
  });
}
function requireAdmin() {
  if (!auth?.currentUser || auth.currentUser.email?.toLowerCase() !== adminEmail || !adminEmail || adminEmail === "admin_email_here") {
    throw new Error("Админ эрхээр нэвтэрнэ үү.");
  }
}
export async function uploadEventImage(file) {
  requireAdmin();
  if (!storage) throw new Error("Firebase Storage тохируулаагүй байна.");
  if (!file || !file.type.startsWith("image/")) throw new Error("Зөвхөн зураг сонгоно уу.");
  if (file.size > 5 * 1024 * 1024) throw new Error("Зургийн хэмжээ 5MB-аас бага байх ёстой.");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const imageRef = ref(storage, `events/${Date.now()}_${safeName}`);
  await uploadBytes(imageRef, file, { contentType: file.type });
  return getDownloadURL(imageRef);
}
export async function createEvent(data) {
  requireAdmin();
  const { imageFile, ...eventData } = data;
  if (imageFile) eventData.imageUrl = await uploadEventImage(imageFile);
  await addDoc(collection(db, "events"), { ...eventData, attendees: Number(eventData.attendees || 0), createdAt: serverTimestamp() });
}
export async function updateEvent(id, data) {
  requireAdmin();
  const { imageFile, ...eventData } = data;
  if (imageFile) eventData.imageUrl = await uploadEventImage(imageFile);
  await updateDoc(doc(db, "events", id), { ...eventData, attendees: Number(eventData.attendees || 0), updatedAt: serverTimestamp() });
}
export async function deleteEvent(id, imageUrl) {
  requireAdmin();
  await deleteDoc(doc(db, "events", id));
  if (imageUrl && storage) {
    try {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    } catch (error) { console.warn("Зургийг устгахад алдаа гарлаа:", error); }
  }
}
