# CineIndie: Product Requirements Document (PRD)

## 1. Project Overview
**Vision**: To create a "director-first" ecosystem where independent filmmakers can showcase their work, and cinema enthusiasts can discover curated indie films without the noise of mainstream blockbusters.

**Problem**: Indie films often get buried on giant streaming platforms. Directors struggle to find direct support from their audience.
**Solution**: A niche, high-aesthetic platform that prioritizes curation, filmmaker profiles, and direct community engagement.

---

## 2. Target Audience
1.  **The Cinephile**: Users looking for "slow cinema," documentaries, and experimental shorts.
2.  **The Indie Director**: Filmmakers needing a professional space to host their portfolio.
3.  **University Film Clubs**: Groups looking for curated catalogues to host campus screenings.

---

## 3. Technical Requirements (The Stack)

| Layer | Technology | Reason |
| :--- | :--- | :--- |
| **Frontend** | React 18 (Vite) | High performance, modern developer experience. |
| **Backend** | Express + Firebase | Flexible API routing combined with Firebase Realtime/Firestore capabilities. |
| **Database** | Firebase Firestore | NoSQL structure perfect for film metadata, with built-in Auth and Security Rules. |
| **SEO** | React Helmet Async | Essential for "Search Engine Optimization" so films appear in Google results. |
| **Styling** | Tailwind CSS | Utility-first approach for the "Technical/Brutalist" cinema aesthetic. |
| **Animations** | Framer Motion | Smooth cinematic transitions between pages. |

---

## 4. Core Features (MVP)

### 4.1. Curated Film Discovery
- **Home Page**: A bento-grid or horizontal-scroll layout showcasing "Featured" and "New" indie shorts.
- **Film Detail Page**: Rich metadata including synopsis, year, genre, and a built-in Vimeo/YouTube player.
- **SEO Optimization**: Every film page must have dynamic `<title>` and `<meta>` tags for Google indexability.

### 4.2. Director Profiles
- Dedicated pages for directors showcasing their biography and full filmography on the platform.
- "Verified" badges for award-winning indie creators.

### 4.3. Support System (Donations)
- Integration for users to "Buy a Coffee" or donate directly to the director of a film they enjoyed.

### 4.4. University/Community Portal
- A section for universities to sign up as partners.
- Access to "Discussion Guides" for hosted films.

---

## 5. Data Schema (Firestore)

### 5.1. Films Collection (`films`)
- `title`: String
- `director`: String (Denormalized)
- `directorId`: String (Reference to directors collection)
- `synopsis`: String
- `year`: Number
- `duration`: Number
- `vimeoId`: String (Video ID)
- `genre`: Array [String]
- `featured`: Boolean
- `status`: String ('pending' | 'approved' | 'rejected')
- `createdAt`: Timestamp

### 5.2. Directors Collection (`directors`)
- `name`: String
- `bio`: String
- `verified`: Boolean
- `socialLinks`: Map
- `createdAt`: Timestamp

---

## 6. Success Metrics
- **Discoverability**: 50% of traffic coming from organic search (Google).
- **Engagement**: Average session time of >5 minutes per film discovery.
- **Support**: Number of direct donations sent to filmmakers.

---

## 7. Roadmap
- **Phase 1**: Core platform + SEO setup (Completed ✅).
- **Phase 2**: MongoDB Atlas integration and Film Dashboard (In Progress 🛠️).
- **Phase 1**: Authentication (User Favorites & Notifications).
- **Phase 4**: Real-time screening events via WebSocket.
