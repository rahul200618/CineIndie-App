import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, deleteDoc } from 'firebase/firestore';
import * as fs from 'fs';

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));

// Initialize old app
const oldConfig = { ...firebaseConfig, firestoreDatabaseId: "ai-studio-a627d7e7-ac07-487e-93d0-7cfe96920742" };
const oldApp = initializeApp(oldConfig, "oldApp");
const oldDb = getFirestore(oldApp, "ai-studio-a627d7e7-ac07-487e-93d0-7cfe96920742");

// Initialize new app
const newConfig = { ...firebaseConfig, firestoreDatabaseId: "ai-studio-1b24c53a-ffd1-437d-b432-0d211f70be2a" };
const newApp = initializeApp(newConfig, "newApp");
const newDb = getFirestore(newApp, "ai-studio-1b24c53a-ffd1-437d-b432-0d211f70be2a");

const COLLECTIONS = [
  // we successfully migrated films, directors, screenings, collections previously,
  // but let's migrate all just in case, writing over the new ones is fine.
  'films', 'directors', 'screenings', 'users', 'admins', 
  'reviews', 'donations', 'chat', 'bookings', 'partners', 'collections'
];

async function migrate() {
  console.log("Starting Migration...");

  for (const collName of COLLECTIONS) {
    try {
      console.log(`Migrating collection: ${collName}`);
      const snap = await getDocs(collection(oldDb, collName));
      if (snap.empty) {
        console.log(`  - No docs in ${collName}`);
        continue;
      }
      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        await setDoc(doc(newDb, collName, docSnap.id), data);
      }
      console.log(`  - Migrated ${snap.size} docs from ${collName}`);
    } catch (e) {
      console.error(`  - Failed to migrate ${collName}`, e);
    }
  }

  console.log("Migration finished.");

  // Delete everything from old db
  console.log("Deleting old database data...");
  for (const collName of COLLECTIONS) {
    try {
      console.log(`Deleting collection: ${collName}`);
      const snap = await getDocs(collection(oldDb, collName));
      let count = 0;
      for (const docSnap of snap.docs) {
        await deleteDoc(doc(oldDb, collName, docSnap.id));
        count++;
      }
      console.log(`  - Deleted ${count} docs from ${collName}`);
    } catch (e) {
      console.error(`  - Failed to delete ${collName}`, e);
    }
  }
}

migrate().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
