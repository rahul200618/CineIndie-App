import { IFilm, IScreening, IUser, UserRole, FilmStatus, IDonation, ITicket, IReview, ICollection } from '../types';

// Initial Mock Data
const MOCK_FILMS: IFilm[] = [
  {
    _id: 'f1',
    title: 'Galgibaga',
    director: 'Sayantan Acharya',
    directorId: 'u2',
    synopsis: 'A visual poem capturing the serene and untouched beauty of Galgibaga beach in Goa. This film explores the rhythm of nature, the texture of the sand, and the silence of the sea.',
    year: 2022,
    duration: 4,
    genre: ['Documentary', 'Nature', 'Visual Art'],
    vimeoId: '714366215',
    trailerId: '714366215', 
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 1204,
    featured: false,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: [],
    screengrabs: [
      'https://images.unsplash.com/photo-1471922694854-ff1b63b20054?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1519046904884-53103b34b271?q=80&w=800&auto=format&fit=crop'
    ]
  },
  {
    _id: 'f2',
    title: 'The Sadness of Departure',
    director: 'Jean-Pierre',
    directorId: 'u6',
    synopsis: 'A heart-wrenching exploration of grief and the quiet, crushing weight of absence in a city that moves on without you.',
    year: 2024,
    duration: 22,
    genre: ['Drama', 'Melancholy'],
    vimeoId: '35142207', // Symmetry
    trailerId: '35142207',
    thumbnailUrl: 'https://picsum.photos/id/16/800/450',
    status: FilmStatus.APPROVED,
    views: 843,
    featured: false,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: ['English'],
    screengrabs: [
      'https://picsum.photos/id/17/400/225',
      'https://picsum.photos/id/18/400/225'
    ]
  },
  {
    _id: 'f3',
    title: 'Ephemeral',
    director: 'Ingrid Svensson',
    directorId: 'u7',
    synopsis: 'A poetic visual essay on the passage of time, capturing fleeting moments of beauty in everyday life. No narrative, only pure cinema.',
    year: 2023,
    duration: 35,
    genre: ['Documentary', 'Art'],
    vimeoId: '22439234', // The City of Samba
    trailerId: '22439234',
    thumbnailUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=800&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 1567,
    featured: false,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: ['English', 'Swedish'],
  },
  {
    _id: 'f4',
    title: 'Neon Dreams',
    director: 'Ravi Kumar',
    directorId: 'u3', // Changed from u2 to avoid conflict with Sayantan
    synopsis: 'A cyberpunk noir set in the underbelly of a futuristic Mumbai.',
    year: 2022,
    duration: 18,
    genre: ['Thriller', 'Sci-Fi'],
    vimeoId: '60284803', // Sci-Fi short (placeholder)
    trailerId: '60284803',
    thumbnailUrl: 'https://picsum.photos/id/54/800/450',
    status: FilmStatus.APPROVED,
    views: 0,
    featured: false,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: ['English', 'Hindi'],
  },
  {
    _id: 'f5',
    title: 'Geography of Drought',
    director: 'Sayantan Acharya',
    directorId: 'u2',
    synopsis: 'Voices of Marathwada. A piercing documentary exploring the harsh realities of water scarcity, the resilience of the land, and the stories of those living through the geography of drought.',
    year: 2024,
    duration: 12,
    genre: ['Documentary', 'Environment', 'Social'],
    vimeoId: '1100219940',
    trailerId: '1100219940',
    thumbnailUrl: 'https://images.unsplash.com/photo-1533514114760-4389f572ae26?q=80&w=1200&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 230,
    featured: false,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: ['English', 'Marathi'],
    screengrabs: [
        'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop'
    ]
  },
  {
    _id: 'f6',
    title: 'Tungabhadra',
    director: 'Sayantan Acharya',
    directorId: 'u2',
    synopsis: 'A cinematic first look at the Tungabhadra river. This film captures the spiritual flow of water, the ancient stone landscapes, and the timeless relationship between the river and its people.',
    year: 2024,
    duration: 5,
    genre: ['Documentary', 'Nature', 'Cinematic'],
    vimeoId: '1034566882',
    trailerId: '1034566882',
    thumbnailUrl: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=1200&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 89,
    featured: true,
    createdAt: new Date().toISOString(),
    type: 'film',
    subtitles: [],
    screengrabs: [
        'https://images.unsplash.com/photo-1544983053-936357476834?q=80&w=800&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1628062145832-618d3602419c?q=80&w=800&auto=format&fit=crop'
    ]
  },
  // Workshops
  {
    _id: 'w1',
    title: 'Mastering the Indie Look',
    director: 'Sayantan Acharya',
    directorId: 'u2',
    synopsis: 'A 45-minute masterclass on lighting, color grading, and composition for low-budget films.',
    year: 2024,
    duration: 45,
    genre: ['Workshop', 'Cinematography'],
    vimeoId: '121966266', // Cinematography Reel
    trailerId: '121966266',
    thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=800&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 300,
    type: 'workshop',
    subtitles: ['English'],
    createdAt: new Date().toISOString()
  },
  {
    _id: 'w2',
    title: 'Sound Design on a Budget',
    director: 'Jean-Pierre',
    directorId: 'u6',
    synopsis: 'Learn how to capture and mix professional audio using minimal equipment.',
    year: 2023,
    duration: 60,
    genre: ['Workshop', 'Sound'],
    vimeoId: '143714652', // Sound Design Reel
    trailerId: '143714652',
    thumbnailUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop',
    status: FilmStatus.APPROVED,
    views: 150,
    type: 'workshop',
    subtitles: ['English', 'French'],
    createdAt: new Date().toISOString()
  }
];

const MOCK_USERS: IUser[] = [
  { _id: 'u1', name: 'Admin User', email: 'admin@cineindie.com', role: UserRole.ADMIN, avatar: 'https://i.pravatar.cc/150?u=a', watchlist: ['f1'] },
  { 
    _id: 'u2', 
    name: 'Sayantan Acharya', 
    email: 'sayantan@film.com', 
    role: UserRole.FILMMAKER, 
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=200&auto=format&fit=crop', 
    bio: 'Filmmaker and Visual Artist. Documenting the intersection of land, water, and human existence through visual storytelling.',
    socialLinks: { instagram: 'https://instagram.com/sayantanacharya', website: 'https://vimeo.com/sayantanacharya' },
    curatedFilmIds: ['f1', 'f5'] // Curates his own older works or inspirations
  },
  { _id: 'u3', name: 'Alex M.', email: 'joe@watcher.com', role: UserRole.USER, avatar: 'https://i.pravatar.cc/150?u=j', watchlist: [] },
  { _id: 'u4', name: 'Sarah K.', email: 'sarah@watcher.com', role: UserRole.USER, avatar: 'https://i.pravatar.cc/150?u=s', watchlist: [] },
  { _id: 'u5', name: 'James N.', email: 'james@watcher.com', role: UserRole.USER, avatar: 'https://i.pravatar.cc/150?u=n', watchlist: [] },
  { 
    _id: 'u6', 
    name: 'Jean-Pierre', 
    email: 'jp@film.com', 
    role: UserRole.FILMMAKER, 
    avatar: 'https://i.pravatar.cc/150?u=jp',
    bio: 'Jean-Pierre is a visual storyteller focusing on the human condition in modern urban environments.',
    curatedFilmIds: ['f4']
  },
  { 
    _id: 'u7', 
    name: 'Ingrid Svensson', 
    email: 'ingrid@film.com', 
    role: UserRole.FILMMAKER, 
    avatar: 'https://i.pravatar.cc/150?u=is',
    bio: 'Ingrid explores the intersection of nature and technology through experimental cinema.'
  }
];

const MOCK_SCREENINGS: IScreening[] = [
  {
    _id: 's1',
    filmId: 'f4',
    filmTitle: 'The Wanderer',
    venue: 'Independent Cinema Hall',
    city: 'Mumbai',
    date: '2024-04-20T18:30:00Z',
    price: 250,
    totalSeats: 80,
    bookedSeats: 45,
    thumbnailUrl: 'https://images.unsplash.com/photo-1517604931442-71053e68cc23?q=80&w=800&auto=format&fit=crop'
  },
  {
    _id: 's2',
    filmId: 'f2',
    filmTitle: 'Neon Dreams',
    venue: 'Art House Cinema',
    city: 'Delhi',
    date: '2024-04-22T19:00:00Z',
    price: 300,
    totalSeats: 100,
    bookedSeats: 78,
    thumbnailUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'
  },
  {
    _id: 's3',
    filmId: 'f3',
    filmTitle: 'Mumbai Monsoon',
    venue: 'Metro Theatre',
    city: 'Bangalore',
    date: '2024-04-25T17:00:00Z',
    price: 200,
    totalSeats: 120,
    bookedSeats: 90,
    thumbnailUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop'
  },
   {
    _id: 's4',
    filmId: 'f1',
    filmTitle: 'In Bloom',
    venue: 'Cultural Centre',
    city: 'Kolkata',
    date: '2024-04-28T19:30:00Z',
    price: 220,
    totalSeats: 60,
    bookedSeats: 12,
    thumbnailUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e63?q=80&w=800&auto=format&fit=crop'
  }
];

const MOCK_REVIEWS: IReview[] = [
  { _id: 'r1', filmId: 'f3', userId: 'u3', userName: 'Alex M.', rating: 5, content: 'Absolutely captivating. The cinematography is breathtaking and the narrative is deeply moving. A must-watch for any cinema enthusiast.', date: '3/15/2024', helpfulCount: 24 },
  { _id: 'r2', filmId: 'f3', userId: 'u4', userName: 'Sarah K.', rating: 4, content: 'Beautiful film with excellent direction. Some parts were a bit slow, but overall a wonderful experience.', date: '3/10/2024', helpfulCount: 12 },
  { _id: 'r3', filmId: 'f3', userId: 'u5', userName: 'James N.', rating: 5, content: 'Masterpiece. The way the director tells this story is simply brilliant. Highly recommend to everyone.', date: '3/05/2024', helpfulCount: 18 },
  // Review for testing user dashboard
  { _id: 'r4', filmId: 'f1', userId: 'u1', userName: 'Admin User', rating: 5, content: 'This documentary changed how I see urban spaces. Essential viewing.', date: '5/01/2024', helpfulCount: 5 },
];

const MOCK_COLLECTIONS: ICollection[] = [
  { _id: 'c1', title: 'Documentary Journeys', description: 'Real stories from real filmmakers exploring the world', filmCount: 4, slug: 'doc-journeys', thumbnailUrl: 'https://images.unsplash.com/photo-1460881680858-30d872d5b530?q=80&w=800&auto=format&fit=crop' },
  { _id: 'c2', title: 'Experimental Cinema', description: 'Breaking boundaries with innovative storytelling', filmCount: 3, slug: 'experimental', thumbnailUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=800&auto=format&fit=crop' },
  { _id: 'c3', title: 'Coming of Age', description: 'Stories of growth, change, and self-discovery', filmCount: 2, slug: 'coming-of-age', thumbnailUrl: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?q=80&w=800&auto=format&fit=crop' },
  { _id: 'c4', title: 'Asian Cinema', description: 'Diverse voices from across Asia', filmCount: 5, slug: 'asian-cinema', thumbnailUrl: 'https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?q=80&w=800&auto=format&fit=crop' }
];

let donations: IDonation[] = [];
let tickets: ITicket[] = [];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  auth: {
    login: async (email: string): Promise<IUser> => {
      await delay(500);
      const user = MOCK_USERS.find(u => u.email === email);
      if (user) return user;
      return { _id: 'new', name: 'New User', email, role: UserRole.USER, watchlist: [] };
    }
  },
  users: {
    getById: async (id: string): Promise<IUser | undefined> => {
      await delay(300);
      return MOCK_USERS.find(u => u._id === id);
    },
    toggleWatchlist: async (userId: string, filmId: string): Promise<string[]> => {
       await delay(300);
       const user = MOCK_USERS.find(u => u._id === userId);
       if (user) {
         if (!user.watchlist) user.watchlist = [];
         if (user.watchlist.includes(filmId)) {
           user.watchlist = user.watchlist.filter(id => id !== filmId);
         } else {
           user.watchlist.push(filmId);
         }
         return user.watchlist;
       }
       return [];
    },
    getDashboardData: async (userId: string) => {
       await delay(500);
       const userTickets = tickets.filter(t => t.userId === userId).map(t => {
           const screening = MOCK_SCREENINGS.find(s => s._id === t.screeningId);
           return { ...t, filmTitle: screening?.filmTitle, venue: screening?.venue, date: screening?.date };
       });
       
       const userDonations = donations.filter(d => d.userId === userId).map(d => {
           const film = MOCK_FILMS.find(f => f._id === d.filmId);
           return { ...d, filmTitle: film?.title || 'General Support' };
       });

       const userReviews = MOCK_REVIEWS.filter(r => r.userId === userId).map(r => {
           const film = MOCK_FILMS.find(f => f._id === r.filmId);
           return { ...r, filmTitle: film?.title || 'Unknown Film' };
       });

       const user = MOCK_USERS.find(u => u._id === userId);
       const watchlistFilms = user?.watchlist ? MOCK_FILMS.filter(f => user.watchlist?.includes(f._id)) : [];

       return { tickets: userTickets, donations: userDonations, watchlist: watchlistFilms, reviews: userReviews };
    },
    getDirectors: async (): Promise<IUser[]> => {
      await delay(400);
      return MOCK_USERS.filter(u => u.role === UserRole.FILMMAKER);
    }
  },
  films: {
    getAll: async (): Promise<IFilm[]> => {
      await delay(600);
      return MOCK_FILMS.filter(f => f.status === FilmStatus.APPROVED && f.type === 'film');
    },
    getWorkshops: async (): Promise<IFilm[]> => {
      await delay(400);
      return MOCK_FILMS.filter(f => f.status === FilmStatus.APPROVED && f.type === 'workshop');
    },
    getById: async (id: string): Promise<IFilm | undefined> => {
      await delay(300);
      return MOCK_FILMS.find(f => f._id === id);
    },
    getByDirectorId: async (directorId: string): Promise<IFilm[]> => {
      await delay(400);
      return MOCK_FILMS.filter(f => f.directorId === directorId && f.status === FilmStatus.APPROVED);
    },
    getByIds: async (ids: string[]): Promise<IFilm[]> => {
      await delay(400);
      return MOCK_FILMS.filter(f => ids.includes(f._id));
    },
    getPending: async (): Promise<IFilm[]> => {
      await delay(400);
      return MOCK_FILMS.filter(f => f.status === FilmStatus.PENDING);
    },
    submit: async (filmData: Partial<IFilm>): Promise<void> => {
      await delay(800);
      const newFilm: IFilm = {
        ...filmData as IFilm,
        _id: Math.random().toString(36).substr(2, 9),
        status: FilmStatus.PENDING,
        views: 0,
        createdAt: new Date().toISOString()
      };
      MOCK_FILMS.push(newFilm);
    },
    approve: async (id: string): Promise<void> => {
      await delay(400);
      const idx = MOCK_FILMS.findIndex(f => f._id === id);
      if (idx !== -1) MOCK_FILMS[idx].status = FilmStatus.APPROVED;
    }
  },
  screenings: {
    getAll: async (): Promise<IScreening[]> => {
      await delay(500);
      return MOCK_SCREENINGS;
    },
    book: async (screeningId: string, seats: number, userId: string): Promise<void> => {
      await delay(1000);
      const screening = MOCK_SCREENINGS.find(s => s._id === screeningId);
      if (screening) {
        screening.bookedSeats += seats;
        tickets.push({
          _id: Math.random().toString(),
          screeningId,
          userId,
          seats,
          totalAmount: seats * screening.price,
          status: 'confirmed'
        });
      }
    }
  },
  donations: {
    create: async (filmId: string, amount: number, message: string, userId: string): Promise<void> => {
      await delay(800);
      donations.push({
        _id: Math.random().toString(),
        filmId,
        amount,
        message,
        userId,
        createdAt: new Date().toISOString()
      });
    },
    getAnalytics: async () => {
      await delay(400);
      const map: Record<string, number> = {};
      donations.forEach(d => {
        map[d.filmId] = (map[d.filmId] || 0) + d.amount;
      });
      return Object.keys(map).map(filmId => ({
        name: MOCK_FILMS.find(f => f._id === filmId)?.title || 'Unknown',
        amount: map[filmId]
      }));
    }
  },
  reviews: {
    getByFilmId: async (filmId: string): Promise<IReview[]> => {
      await delay(400);
      return MOCK_REVIEWS.filter(r => r.filmId === filmId);
    },
    add: async (filmId: string, userId: string, content: string, rating: number) => {
        await delay(500);
        const user = MOCK_USERS.find(u => u._id === userId);
        const newReview: IReview = {
            _id: Math.random().toString(36).substr(2, 9),
            filmId,
            userId,
            userName: user ? user.name : 'Anonymous',
            rating,
            content,
            date: new Date().toLocaleDateString(),
            helpfulCount: 0
        };
        MOCK_REVIEWS.push(newReview);
    }
  },
  collections: {
    getAll: async (): Promise<ICollection[]> => {
      await delay(400);
      return MOCK_COLLECTIONS;
    }
  }
};