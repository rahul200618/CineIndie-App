# CineIndie - Indie Cinema Ecosystem

![CineIndie Hero](https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=1200)

A curated, director-first cinema platform for streaming independent films, booking offline screenings, and supporting filmmakers directly.

## 🚀 Live Links

- **Production App:** [https://ais-pre-e3anrpiwhn5vqo3ouedm3z-911443542773.asia-southeast1.run.app](https://ais-pre-e3anrpiwhn5vqo3ouedm3z-911443542773.asia-southeast1.run.app)
- **Development Preview:** [https://ais-dev-e3anrpiwhn5vqo3ouedm3z-911443542773.asia-southeast1.run.app](https://ais-dev-e3anrpiwhn5vqo3ouedm3z-911443542773.asia-southeast1.run.app)

## 🛠️ Infrastructure & Database

- **Firebase Console:** [https://console.firebase.google.com/project/gen-lang-client-0751715631/overview](https://console.firebase.google.com/project/gen-lang-client-0751715631/overview)
- **Firestore Database:** [Explore Data](https://console.firebase.google.com/project/gen-lang-client-0751715631/firestore/databases/ai-studio-1b24c53a-ffd1-437d-b432-0d211f70be2a/data)

---

## 💻 Tech Stack

- **Frontend:** React 18 (Vite), Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend:** Node.js (Express), MongoDB (via Mongoose), Firebase Auth/Firestore.
- **Languages:** TypeScript.

## ✨ Key Features

- **Director Portfolios:** Dedicated spaces for filmmakers to showcase their journey and work.
- **Offline Screenings:** Integrated booking system for community-hosted cinema events.
- **Workshops & Masterclasses:** Interactive learning sessions led by indie industry veterans.
- **Film Streaming:** High-quality playback of independent short films and features.
- **Watchlist & Profiles:** Personalized dashboard for users to track their favorite films and bookings.
- **AI-Powered Discovery:** Smart recommendations for films and filmmakers.

## 📂 Project Structure

```text
├── src/
│   ├── backend/          # Express backend (Models & Routes)
│   │   ├── models/       # Mongoose Schemas (Film, Director, Ticket)
│   │   └── routes/       # API endpoints (/api/films, /api/tickets, etc.)
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page-level React components
│   ├── services/         # API & Firebase service layers
│   └── types.ts          # TypeScript global interfaces
├── server.ts             # Main Express server entry point
├── firestore.rules       # Security rules for Firestore
├── firebase-blueprint.json # Database structure IR
└── package.json          # Project dependencies and scripts
```

## 🔨 Setup & Deployment

### 💳 Payments: Stripe vs Razorpay
For this project, we have implemented a **Razorpay simulation** because:
- **UPI Support:** Critical for the Indian indie cinema market.
- **Local Compliance:** Easier integration for local cinema hosts.
- **Currency:** Native support for ₹ (INR) transactions.
*Note: If you plan to go global, Stripe is an easy 1-to-1 swap in the `paymentService.ts`.*

### Local Development
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server (runs both Vite and Express):
   ```bash
   npm run dev
   ```

### Seeding
To initialize the database with curated content:
1. Navigate to the **Admin Dashboard** in the app.
2. Click **"Initialize Secure Repository"**.
3. This will populate directors, films, and screenings across Firestore and MongoDB.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
