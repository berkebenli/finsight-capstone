# Finsight 📊🤖
> **An AI-Powered Financial Companion & Spending Sentiment Tracker**

Finsight is a modern personal finance companion that goes beyond traditional expense tracking. By combining a React Native/Expo mobile app, a FastAPI backend, Supabase backend-as-a-service, and Google Gemini AI, Finsight analyzes your spending descriptions to assess the emotional context (sentiment) and nature of your transactions.

---

## 🌟 Core Features

*   **🤖 AI-Powered Spending Analysis:** Every transaction description is analyzed using the `gemini-3.1-flash-lite` model to determine:
    *   **Sentiment Score:** Evaluates the emotional weight of a purchase.
    *   **Spending Nature:** Classifies whether a purchase is emotional, essential, a luxury, or an impulse buy.
    *   **Auto-Suggestions:** Recommends appropriate titles, categories, and mood tags dynamically.
*   **🎭 Mood-Correlated Finance:** Track how your mood (mood tags) affects your wallet. Identify patterns in emotional spending.
*   **📱 Modern Mobile Experience:** Built with React Native & Expo using file-based routing, robust offline-first authentication storage (via Expo SecureStore), and polished UI components.
*   **⚡ Secure & Lightweight Backend:** FastAPI Python server providing high-performance endpoints, structured Pydantic validations, and seamless integration with Supabase.
*   **🔐 Cloud-Backed Auth & Database:** Powered by Supabase for authentication, real-time database syncing (PostgreSQL), and secure profile image storage.

---

## 🛠 Tech Stack

### Mobile Client (`/finsight-mobile`)
*   **Framework:** [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (Expo Router v3)
*   **Language:** TypeScript
*   **Authentication & State:** Supabase JS Client, Expo Secure Store
*   **Styling:** Vanilla StyleSheet with CSS custom variables

### Backend Services (`/backend`)
*   **Framework:** [FastAPI](https://fastapi.tiangolo.com/) (Python)
*   **AI Integration:** [Google GenAI SDK](https://github.com/google/generative-ai-python) (`gemini-3.1-flash-lite`)
*   **Database Client:** Supabase Python Client
*   **Data Validation:** Pydantic v2

### Database & Infrastructure
*   **Database:** PostgreSQL (hosted on [Supabase](https://supabase.com/))
*   **Auth:** Supabase Auth (JWT based session management)
*   **Storage:** Supabase Storage (for user profile avatars)

---

## 🏗 Project Architecture

```mermaid
graph TD
    User([User App]) -->|React Native / Expo| Mobile[finsight-mobile]
    Mobile -->|Sends Request with JWT| Backend[FastAPI Backend]
    Mobile -->|Direct Auth & Storage| Supabase[Supabase Platform]
    Backend -->|Analyze Text| Gemini[Google Gemini AI]
    Backend -->|Verify Token & Fetch Data| Supabase
```

---

## ⚙️ Getting Started

### Prerequisites
*   Python 3.10+
*   Node.js 18+ (npm or yarn)
*   A Supabase project setup
*   A Google Gemini API Key

---

### 1. Backend Setup (`/backend`)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Create a `.env` file in the `backend` folder (you can copy `.env.example` as a template):
   ```ini
   SUPABASE_URL=your-supabase-project-url
   SUPABASE_KEY=your-supabase-service-key-or-anon-key
   GEMINI_API_KEY=your-gemini-api-key
   ```
5. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload
   ```
   *The backend documentation will be accessible at: `http://127.0.0.1:8000/docs`*

---

### 2. Mobile App Setup (`/finsight-mobile`)

1. Navigate to the mobile directory:
   ```bash
   cd finsight-mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `finsight-mobile` folder (using `.env.example` as a template):
   ```ini
   EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
4. Start the Expo development server:
   ```bash
   npx expo start
   ```
5. Run on your physical device via the **Expo Go** app (by scanning the QR code) or boot up an Android/iOS emulator.

---

## 🔒 Security & Exclusions

This repository has been configured with a root `.gitignore` to prevent any local credentials, secrets, or temporary files from being leaked:
*   🔑 No hardcoded API keys or passwords.
*   🚫 Local configuration files (`.env`, `.env.local`, etc.) are explicitly ignored.
*   📚 All academic drafts and personal thesis notes (`thesis_chapters/`) are safely excluded.
