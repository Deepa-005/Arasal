# Arasal – Madurai Civic Intelligence Platform

### Smart Waste Management System

Arasal is a web-based smart waste management platform designed to improve municipal waste collection and complaint management. It connects citizens, waste cleaners, and municipal officers through a centralized platform to support efficient waste management.

## 🚀 Features

### 1. Citizen Module
- User registration and login.
- Report waste-related complaints.
- Upload images of waste issues.
- Share complaint location using GPS.
- Track complaint status.
- Earn reward points for reporting complaints.

### 2. Cleaner Module
- Cleaner registration and login.
- View assigned complaints.
- Accept and update task status.
- Upload after-cleaning proof images.
- Track completed tasks and reward points.

### 3. Officer Module
- View and manage citizen complaints.
- Assign complaints to cleaners.
- Monitor complaint status.
- Verify completed cleaning tasks.
- View dashboard statistics.

### 4. Priority-Based Waste Management
- Categorize complaints based on priority.
- Identify high, medium, and low-priority complaints.
- Support zone-based complaint management.
- Provide flood-planning priority mode.

### 5. Dashboard and Rewards
- Monitor complaint statistics.
- Track cleaner performance.
- Citizen and cleaner leaderboards.
- Reward points for completed activities.

## 🛠️ Technologies Used

**Frontend**
- React.js
- HTML
- CSS
- JavaScript
- Vite

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB Atlas

**Other Tools**
- Leaflet
- OpenStreetMap
- JWT Authentication
- Multer
- Axios

## 📂 Project Structure

```text
Arasal/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/Deepa-005/Arasal.git
cd Arasal
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

Configure the backend `.env` file with the MongoDB connection string and other environment variables required by the application.

### Step 3: Run the Backend

```bash
npm run dev
```

### Step 4: Install Frontend Dependencies

Open another terminal:

```bash
cd Arasal/frontend
npm install
```

### Step 5: Run the Frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🎯 Project Objective

The main objective of Arasal is to bridge the gap between citizens and municipal waste management services by providing a digital platform for complaint reporting, task assignment, cleaning verification, and waste management monitoring.

## 👩‍💻 Developed By

**Deepa L.**

B.E. Computer Science and Engineering

St. Joseph's College of Engineering, Chennai

## 🔗 GitHub Repository

[https://github.com/Deepa-005/Arasal](https://github.com/Deepa-005/Arasal)=
