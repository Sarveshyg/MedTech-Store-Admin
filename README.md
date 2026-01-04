# MedTech Store Admin

**MedTech Store Admin** is a comprehensive Verified Medicine Platform designed to bridge the gap between users and medical shops. It features a robust admin dashboard for medical shops to manage inventory, verify medicines via QR codes, and track sales, while ensuring users have access to authentic medicines.

## 🚀 Key Features

*   **Medical Shop Dashboard**: Manage shop profile, inventory, and sales.
*   **Medicine Verification**: Unique QR code generation and scanning to verify medicine authenticity.
*   **Inventory Management**: Real-time tracking of medicine stock, batches, and expiry dates.
*   **Authentication**: Secure login/signup for Users and Medical Shops (Email/Password & Google Auth).
*   **Store Locator**: Interactive map to find nearby verified medical shops.
*   **Role-Based Access**: Distinct features for Users and Medical Shop Admins.

## 🛠️ Tech Stack

### Frontend
*   **React.js**: UI Library
*   **Tailwind CSS**: Styling
*   **Firebase**: Authentication & Storage
*   **Leaflet / React-Leaflet**: Maps & Geolocation
*   **Axios**: API Requests

### Backend
*   **Node.js & Express.js**: Server-side runtime and framework
*   **MongoDB & Mongoose**: Database
*   **JWT**: Secure authentication
*   **QRCode**: QR generation logic

---

## 📂 Project Structure

```
medtech-store-admin/
├── backend/            # Express.js Server & Database Logic
│   ├── Models/         # Mongoose Schemas (Medicine, Shop, User)
│   ├── Router/         # API Routes (Auth, Add Medicine, etc.)
│   ├── app.js          # Main Entry Point
│   └── ...
├── frontend/           # React.js Application
│   ├── public/         # Static assets
│   ├── src/            # Components, Pages, Auth logic
│   └── ...
└── README.md           # Project Documentation
```

---

## ⚙️ Setup & Installation

### Prerequisites
*   Node.js installed
*   MongoDB installed or a MongoDB Atlas connection string

### 1. Backend Setup

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the `backend/` directory and add the following:
    ```env
    PORT=8080
    MONGO_URL=your_mongodb_connection_string
    JWT_SECRET=your_super_secret_jwt_key
    ```
4.  Start the server:
    ```bash
    npm start
    ```
    *Server should run on `http://localhost:8080`*

### 2. Frontend Setup

1.  Navigate to the frontend directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  **IMPORTANT:** Create a `.env` file in the `frontend/` directory. This is required for API and Firebase connections.
    ```env
    REACT_APP_API_URL=http://localhost:8080/api
    
    # Google Maps
    REACT_APP_GOOGLE_MAPS_KEY=your_google_maps_key
    
    # Firebase Configuration
    REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
    REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
    REACT_APP_FIREBASE_PROJECT_ID=your_project_id
    REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
    REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    REACT_APP_FIREBASE_APP_ID=your_app_id
    REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id
    ```
4.  Start the application:
    ```bash
    npm start
    ```
    *App should open at `http://localhost:3000`*

---

## 🏃‍♂️ Running the Project

To run the full stack, you need two terminal windows:

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```

## 🔒 Security Note
This project uses environment variables to store sensitive keys. Never commit your `.env` files to version control. They are already added to `.gitignore`.
