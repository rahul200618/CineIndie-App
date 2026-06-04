import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from './firebase';

export const FILMS = [
  {
    title: "Shadows of the Ghats",
    director: "Ananya Sharma",
    directorId: "system",
    year: 2024,
    synopsis: "A visually stunning exploration of the silent lives of boatmen in Varanasi under the cover of night. This experimental documentary captures the spiritual and mechanical pulse of the ancient city.",
    thumbnailUrl: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    vimeoId: "706505072",
    duration: 18,
    genre: ["Documentary", "Experimental"],
    status: "approved",
    featured: true,
    userId: "system",
    views: 1240,
    createdAt: new Date().toISOString(),
    type: "film"
  },
  {
    title: "The Concrete Garden",
    director: "Arjun Mehta",
    directorId: "system",
    year: 2023,
    synopsis: "In the heart of Mumbai's densest chawls, a young girl discovers a rare sapling that becomes a symbol of hope and resistance for her entire community facing redevelopment.",
    thumbnailUrl: "https://images.unsplash.com/photo-1449156001933-46834468f74a?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    vimeoId: "445610531",
    duration: 12,
    genre: ["Social Drama", "Realism"],
    status: "approved",
    featured: true,
    userId: "system",
    views: 850,
    createdAt: new Date().toISOString(),
    type: "film"
  },
  {
    title: "Luminous",
    director: "Priya Nair",
    directorId: "system",
    year: 2024,
    synopsis: "An abstract piece exploring the intersection of light and memory in the decaying single-screen theaters of Kolkata. A poetic tribute to a dying era of cinema.",
    thumbnailUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    vimeoId: "512345678",
    duration: 8,
    genre: ["Experimental", "Art"],
    status: "approved",
    featured: false,
    userId: "system",
    views: 420,
    createdAt: new Date().toISOString(),
    type: "film"
  },
  {
    title: "Geography of Drought - Voices of Marathwada",
    director: "Sayantan Acharya",
    directorId: "sayantan",
    year: 2023,
    synopsis: "A poignant documentary charting the arid landscapes of Marathwada. It highlights the voices and resilience of those deeply affected by the changing climate, showing their enduring hope.",
    thumbnailUrl: "https://images.unsplash.com/photo-1541819077241-d30f3a61cdbd?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    vimeoId: "847291122",
    duration: 22,
    genre: ["Documentary"],
    status: "approved",
    featured: false,
    userId: "system",
    views: 650,
    createdAt: new Date().toISOString(),
    type: "film"
  },
  {
    title: "TUNGABHADRA (FIRST LOOK)",
    director: "Sayantan Acharya",
    directorId: "sayantan",
    year: 2024,
    synopsis: "A mesmerizing first look into the culture and mythos surrounding the Tungabhadra river. This film captures the essence of life flowing beside the enduring waters of the historic river.",
    thumbnailUrl: "https://images.unsplash.com/photo-1606112529241-76c2438686e0?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    vimeoId: "912304855",
    duration: 15,
    genre: ["Art", "Documentary"],
    status: "approved",
    featured: true,
    userId: "system",
    views: 1200,
    createdAt: new Date().toISOString(),
    type: "film"
  },
  {
    title: "Galgibaga",
    director: "Sayantan Acharya",
    directorId: "sayantan",
    year: 2023,
    synopsis: "An exploration of the quiet, pristine shores of Galgibaga beach. Known for its turtle nesting sites, this film beautifully captures the delicate balance between nature and those who protect it.",
    thumbnailUrl: "https://images.unsplash.com/photo-1610486800720-e4b7b3c8f1aa?auto=format&fit=crop&q=80&w=2000",
    heroVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    videoSnippetUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    vimeoId: "812398555",
    duration: 20,
    genre: ["Documentary", "Nature"],
    status: "approved",
    featured: false,
    userId: "system",
    views: 890,
    createdAt: new Date().toISOString(),
    type: "film"
  }
];

const DIRECTORS = [
  {
    name: "Ananya Sharma",
    bio: "Ananya is a National Award-winning documentary filmmaker focused on the anthropocene and spiritual ecologies of modern India.",
    photoUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
    verified: true,
    userId: "system"
  },
  {
    name: "Arjun Mehta",
    bio: "Arjun's work blends neorealism with urban surrealism, capturing the chaotic beauty of Indian metropolises.",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150",
    verified: true,
    userId: "system"
  },
  {
    name: "Sayantan Acharya",
    bio: "Sayantan Acharya is an independent filmmaker with a focus on human stories intersecting with nature. See more on Vimeo: https://vimeo.com/sayantanacharya?fl=pp&fe=sh",
    photoUrl: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150",
    verified: true,
    userId: "sayantan"
  }
];

const SCREENINGS = [
  {
    filmTitle: "Shadows of the Ghats",
    venue: "Varanasi Cultural Centre",
    city: "Varanasi",
    date: new Date(Date.now() + 86400000 * 7).toISOString(),
    totalSeats: 150,
    bookedSeats: 45,
    status: "approved",
    price: 150,
    thumbnailUrl: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&q=80&w=2000",
    userId: "system"
  },
  {
    filmTitle: "The Concrete Garden",
    venue: "Liberty Cinema",
    city: "Mumbai",
    date: new Date(Date.now() + 86400000 * 14).toISOString(),
    totalSeats: 300,
    bookedSeats: 110,
    status: "approved",
    price: 250,
    thumbnailUrl: "https://images.unsplash.com/photo-1449156001933-46834468f74a?auto=format&fit=crop&q=80&w=2000",
    userId: "system"
  }
];

export const seedDatabase = async () => {
    console.log("🚀 Starting database seeding...");
    
    try {
        // Clear existing data (optional, but good for reset)
        // Note: For large datasets you shouldn't do this, but for seeding small sets it's fine
        const clearCollection = async (colPath: string) => {
            console.log(`Cleaning ${colPath}...`);
            const snap = await getDocs(collection(db, colPath));
            console.log(`Found ${snap.docs.length} items to remove in ${colPath}`);
            for (const d of snap.docs) {
                try {
                    await deleteDoc(doc(db, colPath, d.id));
                } catch (e) {
                    console.warn(`Failed to delete ${d.id} from ${colPath}:`, e);
                    // Continue even if one delete fails
                }
            }
        };

        console.log("Cleaning collections...");
        await clearCollection('films');
        await clearCollection('directors');
        await clearCollection('screenings');

        console.log("Seeding films...");
        for (const film of FILMS) {
            try {
                await addDoc(collection(db, 'films'), film);
            } catch (e) {
                console.error(`Failed to add film ${film.title}:`, e);
                throw e; // Rethrow on add failures as it's critical
            }
        }

        console.log("Seeding directors...");
        for (const dir of DIRECTORS) {
            try {
                await addDoc(collection(db, 'directors'), dir);
            } catch (e) {
                console.error(`Failed to add director ${dir.name}:`, e);
                // Continue
            }
        }

        console.log("Seeding screenings...");
        for (const screening of SCREENINGS) {
            try {
                await addDoc(collection(db, 'screenings'), screening);
            } catch (e) {
                console.error(`Failed to add screening for ${screening.filmTitle}:`, e);
                // Continue
            }
        }

        console.log("✅ Database seeded successfully!");
    } catch (error) {
        console.error("❌ Seed error:", error);
        throw error;
    }
};
