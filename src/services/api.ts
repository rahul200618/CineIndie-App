import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  addDoc, 
  query, 
  where, 
  serverTimestamp,
  setDoc,
  type DocumentData,
  onSnapshot
} from 'firebase/firestore';
import { db, auth, isOfflineError, notifyOfflineMode, isBrowserOffline } from './firebase';

export { isOfflineError, notifyOfflineMode, isBrowserOffline };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  if (isOfflineError(error)) {
    notifyOfflineMode();
    return;
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const mapDoc = (doc: any) => ({
  _id: doc.id,
  ...doc.data()
});

export const cineApi = {
  films: {
    getByUserId: async (userId: string) => {
      const path = 'films';
      try {
        const q = query(collection(db, path), where('userId', '==', userId));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    getAll: async () => {
      const path = 'films';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    getApproved: async (lastVisible: any = null, pageSize: number = 20) => {
      const path = 'films';
      try {
        const { limit, startAfter } = await import('firebase/firestore');
        let q = query(
          collection(db, path), 
          where('status', '==', 'approved'),
          limit(pageSize)
        );
        
        if (lastVisible) {
          q = query(q, startAfter(lastVisible));
        }

        const snapshot = await getDocs(q);
        const results = snapshot.docs.map(mapDoc);
        const lastDoc = snapshot.docs[snapshot.docs.length - 1];

        return { data: results, lastDoc };
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return { data: [], lastDoc: null };
      }
    },
    getById: async (id: string) => {
      const path = `films/${id}`;
      try {
        const snapshot = await getDoc(doc(db, 'films', id));
        if (!snapshot.exists()) return null;
        return mapDoc(snapshot);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
        return null;
      }
    },
    getWorkshops: async () => {
      const path = 'films';
      try {
        const q = query(collection(db, path), where('status', '==', 'approved'), where('type', '==', 'workshop'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    create: async (data: any) => {
      const path = 'films';
      try {
        const res = await addDoc(collection(db, path), {
          ...data,
          createdAt: serverTimestamp()
        });
        return { _id: res.id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    update: async (id: string, data: any) => {
      const path = `films/${id}`;
      try {
        await setDoc(doc(db, 'films', id), data, { merge: true });
        return { _id: id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    delete: async (id: string) => {
      const path = `films/${id}`;
      try {
        // In this environment we use as any for deleteDoc if not imported
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(doc(db, 'films', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  },
  directors: {
    getAll: async () => {
      const path = 'directors';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    getById: async (id: string) => {
      const path = `directors/${id}`;
      try {
        const snapshot = await getDoc(doc(db, 'directors', id));
        if (!snapshot.exists()) return null;
        return mapDoc(snapshot);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
        return null;
      }
    },
    findByName: async (name: string) => {
      const path = 'directors';
      try {
        const q = query(collection(db, path), where('name', '==', name));
        const snapshot = await getDocs(q);
        if (snapshot.empty) return null;
        return mapDoc(snapshot.docs[0]);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
        return null;
      }
    },
    create: async (data: any) => {
      const path = 'directors';
      try {
        const res = await addDoc(collection(db, path), {
          ...data,
          createdAt: serverTimestamp()
        });
        return { _id: res.id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    delete: async (id: string) => {
      const path = `directors/${id}`;
      try {
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(doc(db, 'directors', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  },
  partners: {
    submit: async (data: { name: string, email: string, message: string }) => {
      const path = 'partners';
      try {
        await addDoc(collection(db, path), {
          ...data,
          createdAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    getAll: async () => {
      const path = 'partners';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    }
  },
  screenings: {
    getAll: async () => {
      const path = 'screenings';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    getApproved: async () => {
      const path = 'screenings';
      try {
        const q = query(collection(db, path), where('status', '==', 'approved'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    create: async (data: any) => {
      const path = 'screenings';
      try {
        const res = await addDoc(collection(db, path), {
          ...data,
          bookedSeats: 0,
          createdAt: serverTimestamp()
        });
        return { _id: res.id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    update: async (id: string, data: any) => {
      const path = `screenings/${id}`;
      try {
        await setDoc(doc(db, 'screenings', id), data, { merge: true });
        return { _id: id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    delete: async (id: string) => {
      const path = `screenings/${id}`;
      try {
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(doc(db, 'screenings', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    book: async (
      screeningId: string,
      seats: number,
      userId: string,
      metadata?: { seatNumbers?: string[]; transactionId?: string; totalPrice?: number }
    ) => {
      const path = `screenings/${screeningId}`;
      try {
        const { runTransaction, doc, collection, serverTimestamp } = await import('firebase/firestore');
        const screeningRef = doc(db, 'screenings', screeningId);
        
        const ticketId = await runTransaction(db, async (transaction) => {
          const sfDoc = await transaction.get(screeningRef);
          if (!sfDoc.exists()) {
            throw new Error("Screening does not exist!");
          }

          const sData = sfDoc.data();
          const newBookedSeats = (sData.bookedSeats || 0) + seats;
          if (newBookedSeats > sData.totalSeats) {
            throw new Error("Not enough seats available!");
          }

          const existingTaken: string[] = Array.isArray(sData.takenSeats) ? sData.takenSeats : [];
          const updatedTaken = metadata?.seatNumbers
            ? Array.from(new Set([...existingTaken, ...metadata.seatNumbers]))
            : existingTaken;

          transaction.update(screeningRef, {
            bookedSeats: newBookedSeats,
            ...(metadata?.seatNumbers ? { takenSeats: updatedTaken } : {})
          });
          
          let bookingId = '';
          const newBookingRef = doc(collection(db, 'bookings'));
          bookingId = newBookingRef.id;
          transaction.set(newBookingRef, {
            screeningId,
            userId,
            seats,
            seatNumbers: metadata?.seatNumbers || [],
            transactionId: metadata?.transactionId || bookingId,
            totalPrice: metadata?.totalPrice ?? (sData.price || 0) * seats,
            filmTitle: sData.filmTitle || 'Indie Screening',
            venue: sData.venue || '',
            city: sData.city || '',
            date: sData.date || '',
            userName: auth.currentUser?.displayName || 'Unknown',
            userEmail: auth.currentUser?.email || '',
            createdAt: serverTimestamp(),
            checkedIn: false
          });
          return bookingId;
        });
        
        return { success: true, ticketId };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    checkInTicket: async (ticketId: string) => {
      const trimmedId = (ticketId || '').trim();
      const lowerId = trimmedId.toLowerCase();
      if (
        !trimmedId ||
        trimmedId.length < 5 ||
        trimmedId.includes('/') ||
        lowerId === 'http' ||
        lowerId === 'generate' ||
        lowerId.startsWith('http') ||
        lowerId === 'undefined' ||
        lowerId === 'null'
      ) {
        throw new Error('Ticket not found.');
      }
      const path = `bookings/${trimmedId}`;
      let ticketSnap: any;
      try {
        const { doc, getDoc } = await import('firebase/firestore');
        const ticketRef = doc(db, 'bookings', trimmedId);
        ticketSnap = await getDoc(ticketRef);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
        throw error;
      }

      if (!ticketSnap || !ticketSnap.exists()) {
        throw new Error('Ticket not found.');
      }
      
      const ticketData = ticketSnap.data();
      const screeningId = ticketData.screeningId;
      
      // Fetch screening details
      let screeningData: any = null;
      if (screeningId) {
        try {
          const { doc, getDoc } = await import('firebase/firestore');
          const screeningRef = doc(db, 'screenings', screeningId);
          const screeningSnap = await getDoc(screeningRef);
          if (screeningSnap.exists()) {
            screeningData = screeningSnap.data();
          }
        } catch (err) {
          if (isOfflineError(err)) {
            notifyOfflineMode();
          } else {
            console.error("Could not fetch screening info", err);
          }
        }
      }

      // Fetch all bookings for this screening to get stats
      let totalCheckedInSeats = 0;
      let totalBookedSeats = 0;
      if (screeningId) {
        try {
          const { query, collection, where, getDocs } = await import('firebase/firestore');
          const bookingsQuery = query(collection(db, 'bookings'), where('screeningId', '==', screeningId));
          const bookingsSnap = await getDocs(bookingsQuery);
          bookingsSnap.forEach(bDoc => {
            const bData = bDoc.data();
            const seatsCount = Number(bData.seats || 0);
            totalBookedSeats += seatsCount;
            if (bDoc.id === trimmedId) {
              if (bData.checkedIn) {
                totalCheckedInSeats += seatsCount;
              }
            } else if (bData.checkedIn) {
              totalCheckedInSeats += seatsCount;
            }
          });
        } catch (err) {
          if (isOfflineError(err)) {
            notifyOfflineMode();
          } else {
            console.error("Could not calculate screening stats", err);
          }
        }
      }

      const ticketObj = {
        id: trimmedId,
        userName: ticketData.userName || 'Unknown',
        userEmail: ticketData.userEmail || '',
        seats: Number(ticketData.seats || 1),
        checkedIn: ticketData.checkedIn,
        filmTitle: screeningData?.filmTitle || ticketData.filmTitle || 'Indie Screening',
        date: screeningData?.date || ticketData.date || '',
        venue: screeningData?.venue || ticketData.venue || ''
      };

      if (ticketData.checkedIn) {
        return {
          success: false,
          status: 'already_scanned',
          message: 'Ticket has already been used.',
          ticket: ticketObj,
          stats: {
            totalCheckedInSeats,
            totalBookedSeats,
            totalSeats: screeningData?.totalSeats || totalBookedSeats || 100
          }
        };
      }
      
      try {
        const { doc, updateDoc } = await import('firebase/firestore');
        const ticketRef = doc(db, 'bookings', trimmedId);
        await updateDoc(ticketRef, { checkedIn: true });
        
        // Add current ticket seats to verified count
        ticketObj.checkedIn = true;
        totalCheckedInSeats += ticketObj.seats;

        return {
          success: true,
          status: 'verified',
          message: 'Ticket successfully checked in!',
          ticket: ticketObj,
          stats: {
            totalCheckedInSeats,
            totalBookedSeats,
            totalSeats: screeningData?.totalSeats || totalBookedSeats || 100
          }
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
        throw error;
      }
    }
  },
  access: {
    verify: async (_filmId: string, _userId: string): Promise<boolean> => {
      // CineIndie Beta: All films are free to watch for everyone
      return true;
    }
  },
  users: {
    getAll: async () => {
      const path = 'users';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    toggleWatchlist: async (userId: string, filmId: string) => {
      if (!userId) {
        return [];
      }
      const path = `users/${userId}`;
      try {
        const userRef = doc(db, 'users', userId);
        const userSnap = await getDoc(userRef);
        let watchlist = [];
        if (userSnap.exists()) {
          watchlist = userSnap.data().watchlist || [];
        }
        
        if (watchlist.includes(filmId)) {
          watchlist = watchlist.filter((id: string) => id !== filmId);
        } else {
          watchlist.push(filmId);
        }
        
        await setDoc(userRef, { watchlist }, { merge: true });
        return watchlist;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
        return [];
      }
    },
    getWatchlist: async (userId: string) => {
      if (!userId) return [];
      const path = `users/${userId}`;
      try {
        const userSnap = await getDoc(doc(db, 'users', userId));
        if (!userSnap.exists()) return [];
        return userSnap.data().watchlist || [];
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
        return [];
      }
    },
    updateProfile: async (userId: string, data: { name: string }) => {
       const path = `users/${userId}`;
       try {
         await setDoc(doc(db, 'users', userId), data, { merge: true });
       } catch (error) {
         handleFirestoreError(error, OperationType.UPDATE, path);
       }
    },
    recordDonation: async (userId: string, data: any) => {
      const pathSub = `users/${userId}/donations`;
      try {
        const donationData = {
          ...data,
          userId,
          createdAt: serverTimestamp()
        };
        // 1. Save to user's private history if logged in
        if (userId && userId !== 'anonymous') {
          await addDoc(collection(db, 'users', userId, 'donations'), donationData);
        }
        // 2. Save to global ledger for admins
        await addDoc(collection(db, 'donations'), donationData);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, pathSub);
      }
    },
    getDonations: async (userId: string) => {
      if (!userId) return [];
      const path = `users/${userId}/donations`;
      try {
        const q = query(collection(db, 'users', userId, 'donations'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    updatePlaybackProgress: async (userId: string, filmId: string, time: number) => {
      if (!userId) return;
      try {
        await setDoc(doc(db, 'users', userId), {
          progress: {
            [filmId]: time
          }
        }, { merge: true });
      } catch (err) {
        if (isOfflineError(err)) {
          notifyOfflineMode();
        } else {
          console.error("Failed to save progress", err);
        }
      }
    }
  },
  newsletter: {
    subscribe: async (email: string) => {
      const path = 'newsletter';
      try {
        const docRef = doc(collection(db, path));
        await setDoc(docRef, {
          email,
          createdAt: new Date().toISOString()
        });
        
        // Trigger email through our backend service
        await fetch('/api/emails/send-newsletter', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    }
  },
  bookings: {
    getAll: async () => {
      const path = 'bookings';
      try {
        const { getDocs, collection } = await import('firebase/firestore');
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(doc => ({ _id: doc.id, ...doc.data() }));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    toggleCheckIn: async (bookingId: string, checkedIn: boolean) => {
      const path = `bookings/${bookingId}`;
      try {
        const { updateDoc, doc } = await import('firebase/firestore');
        await updateDoc(doc(db, 'bookings', bookingId), { checkedIn });
        return { _id: bookingId, checkedIn };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  },
  donations: {
    getAll: async () => {
      const path = 'donations';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    }
  },
  admins: {
    getAll: async () => {
      const path = 'admins';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    add: async (uid: string, email: string) => {
      const path = `admins/${uid}`;
      try {
        await setDoc(doc(db, 'admins', uid), {
          email,
          role: 'admin',
          assignedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    remove: async (uid: string) => {
      const path = `admins/${uid}`;
      try {
        const { deleteDoc } = await import('firebase/firestore');
        await deleteDoc(doc(db, 'admins', uid));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    }
  },
  reviews: {
    getByFilmId: async (filmId: string) => {
      const path = 'reviews';
      try {
        const q = query(collection(db, path), where('filmId', '==', filmId));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    getByUserId: async (userId: string) => {
      const path = 'reviews';
      try {
        const q = query(collection(db, path), where('userId', '==', userId));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(mapDoc).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    },
    create: async (data: any) => {
      const path = 'reviews';
      try {
        const res = await addDoc(collection(db, path), {
          ...data,
          helpfulCount: 0,
          likedByUserId: [],
          comments: [],
          date: new Date().toISOString()
        });
        return { _id: res.id, ...data };
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    like: async (reviewId: string, userId: string) => {
      const path = `reviews/${reviewId}`;
      try {
        const { getDoc, setDoc, doc } = await import('firebase/firestore');
        const reviewRef = doc(db, 'reviews', reviewId);
        const reviewSnap = await getDoc(reviewRef);
        let likedBy: string[] = [];
        if (reviewSnap.exists()) {
          likedBy = reviewSnap.data().likedByUserId || [];
        }

        if (likedBy.includes(userId)) {
          likedBy = likedBy.filter((id: string) => id !== userId);
        } else {
          likedBy.push(userId);
        }

        await setDoc(reviewRef, { likedByUserId: likedBy, helpfulCount: likedBy.length }, { merge: true });
        return { likedByUserId: likedBy, helpfulCount: likedBy.length };
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    addComment: async (reviewId: string, comment: any) => {
      const path = `reviews/${reviewId}`;
      try {
        const { getDoc, setDoc, doc } = await import('firebase/firestore');
        const reviewRef = doc(db, 'reviews', reviewId);
        const reviewSnap = await getDoc(reviewRef);
        let comments = []; 
        if (reviewSnap.exists()) {
          comments = reviewSnap.data().comments || [];
        }
        
        const newComment = {
           _id: Math.random().toString(36).substring(2, 9),
           ...comment,
           date: new Date().toISOString()
        };

        comments.push(newComment);

        await setDoc(reviewRef, { comments }, { merge: true });
        return comments;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    }
  },
  collections: {
    getAll: async () => {
      const path = 'collections';
      try {
        const snapshot = await getDocs(collection(db, path));
        return snapshot.docs.map(mapDoc);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    }
  },
  tickets: {
    getByUserId: async (userId: string) => {
      const path = 'bookings';
      try {
        const q = query(collection(db, path), where('userId', '==', userId));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
          _id: doc.id,
          ...doc.data()
        }));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
        return [];
      }
    }
  },
  emails: {
    sendWelcome: async (email: string, name?: string) => {
      try {
        const response = await fetch('/api/emails/send-welcome', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name })
        });
        return await response.json();
      } catch (error) {
        if (isOfflineError(error)) {
          notifyOfflineMode();
        } else {
          console.error("Welcome email error:", error);
        }
      }
    },
    sendTicket: async (email: string, name: string, ticketDetails: any) => {
      try {
        const response = await fetch('/api/emails/send-ticket', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name, ticketDetails })
        });
        return await response.json();
      } catch (error) {
        if (isOfflineError(error)) {
          notifyOfflineMode();
        } else {
          console.error("Ticket email error:", error);
        }
      }
    },
    sendDonation: async (email: string, name: string, amount: number) => {
      try {
        const response = await fetch('/api/emails/send-donation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name, amount })
        });
        return await response.json();
      } catch (error) {
        if (isOfflineError(error)) {
          notifyOfflineMode();
        } else {
          console.error("Donation email error:", error);
        }
      }
    }
  }
};


