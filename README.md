# MedAssist

## Smart Medication Adherence Platform

MedAssist is a healthcare-focused web application designed to help users manage medications, track schedules, monitor adherence, and organize medication records through a centralized dashboard.

The platform enables users to schedule medications, maintain dosage information, receive reminder updates, and track medication completion status through a simple and user-friendly interface.

---

## Problem Statement

Medication non-adherence is a common healthcare challenge that can lead to missed doses, treatment inefficiencies, and poor health outcomes. Managing multiple medications and schedules can be difficult, especially for patients undergoing long-term treatment.

MedAssist aims to simplify medication management through scheduling, reminder tracking, and adherence monitoring.

---

## Features

### User Authentication

* User Registration
* User Login
* Protected Routes
* Secure User Access Management

### Medication Management

* Add and manage medications
* Store dosage information and instructions
* Maintain treatment duration details
* Manage multiple medications

### Medication Scheduling

* Schedule medications by date and time
* Configure medication frequency
* Track medication duration
* Organize daily medication plans

### Medication Tracking

* Monitor upcoming medications
* Identify due medications
* Detect missed medications
* Mark medications as taken

### Dashboard

* Centralized medication overview
* Medication schedule management
* Adherence tracking
* Medication status monitoring


---

## Tech Stack

### Frontend

* Next.js
* React.js
* TypeScript
* CSS

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas

### Tools

* GitHub
* Postman
* VS Code

---

## Project Structure

```text
MedAssist
│
├── frontend
│   ├── app
│   ├── dashboard
│   ├── login
│   ├── register
│   ├── profile
│   └── schedule
│
├── medassist-backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── services
│   └── server.js
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/ktanuja08/MedAssist.git
cd MedAssist
```

### Backend Setup

```bash
cd medassist-backend
npm install
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

---

## Configuration

Create a `.env` file inside the `medassist-backend` directory and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

---

## Future Enhancements

* Push notifications
* Mobile application support
* Medication analytics
* Prescription upload support


```
```
