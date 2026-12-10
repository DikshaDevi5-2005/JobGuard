# 🛡️ JobGuard – Job Scam Detection System

**An intelligent platform to detect fraudulent job postings and suspicious recruiter messages using Rule-Based Detection and Machine Learning.**

JobGuard helps students and job seekers identify potential job scams before responding to suspicious opportunities. It analyzes job descriptions and recruiter messages, generates a risk score, highlights suspicious phrases, and provides safety recommendations.

> **Project Status:** Work in Progress 🚧

## 📌 Features

- User registration and login
- Job description and recruiter message analysis
- Optional recruiter email and job URL analysis
- Risk score generation (0–100)
- Risk classification: Low, Medium, and High
- Suspicious phrase detection and highlighting
- Rule-based scam detection
- Naive Bayes text classification
- Personalized safety recommendations
- Private analysis history for each user
- Frontend demo mode without backend connectivity

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Detection Engine | JavaScript Rule Engine |
| Machine Learning | Naive Bayes Classifier |
| Authentication | JWT (HS256) |
| Password Security | scrypt Hashing |
| API Security | Rate Limiting, Security Headers |
| Storage | In-Memory Storage |

## ⚙️ How It Works

JobGuard uses a hybrid detection approach combining rule-based analysis and machine learning.

### 1. Rule-Based Detection

The system checks for suspicious indicators such as:

- Registration fees and upfront payment requests
- Requests for bank details or sensitive identity information
- Unusual payment methods
- Unrealistic salary offers
- Urgency and immediate joining pressure
- WhatsApp or Telegram contact requests
- Personal email addresses
- Suspicious or shortened URLs
- Mismatched email and website domains
- Vague job descriptions

### 2. Machine Learning Detection

A Naive Bayes classifier analyzes the text patterns of submitted job postings and recruiter messages using a sample dataset of genuine and fraudulent postings.

### 3. Final Risk Score

The final score combines:

- Rule-Based Score: 60%
- Machine Learning Score: 40%

High-severity warnings also enforce minimum risk thresholds:

- One high-severity warning: Minimum score of 50
- Two or more high-severity warnings: Minimum score of 70

## 📊 Risk Classification

| Risk Score | Risk Level |
|---|---|
| 0–33 | 🟢 Low |
| 34–66 | 🟡 Medium |
| 67–100 | 🔴 High |

## 🚀 Getting Started

### Prerequisites

- Node.js v20.12 or newer
- npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR_USERNAME/JobGuard.git
```

**2. Navigate to the project directory**

```bash
cd JobGuard
```

**3. Install dependencies**

```bash
npm run install:all
```

**4. Start the development servers**

```bash
npm run dev
```

**5. Open the application**

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

Create an account to start analyzing job postings.

## 🔐 Environment Variables

### Backend – `backend/.env`

```env
PORT=5000
JWT_SECRET=your_secure_random_secret
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
TRUST_PROXY=0
```

### Frontend – `frontend/.env`

```env
VITE_API_URL=http://localhost:5000
```

For frontend demo mode, leave `VITE_API_URL` empty.

**Important:** Never commit `backend/.env` or expose your JWT secret publicly.

## 📁 Project Structure

```text
JobGuard/
├── backend/       # Express API, authentication and analysis
├── frontend/      # React and Vite application
├── scripts/       # Setup and development scripts
├── package.json
└── README.md
```

## 🔗 API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Create an account | No |
| POST | `/api/auth/login` | User login | No |
| GET | `/api/auth/me` | Get current user | Yes |
| POST | `/api/analyze` | Analyze job posting | Yes |
| GET | `/api/history` | Get analysis history | Yes |
| GET | `/api/analysis/:id` | Get specific analysis | Yes |
| GET | `/api/health` | API health check | No |

## 🛡️ Security Features

- Secure password hashing using scrypt
- JWT-based authentication (HS256)
- API rate limiting
- Security headers
- Environment-based configuration
- User-specific analysis history

## ⚠️ Current Limitations

- Data is stored in memory and resets when the server restarts.
- The Naive Bayes model is trained on a small sample dataset.
- Report and Admin pages exist in the frontend, but their backend routes are not implemented yet.
- Detection results may contain false positives or false negatives.
- JobGuard does not independently verify companies or recruiters.

## 🗺️ Future Enhancements

- [ ] MongoDB integration for persistent storage
- [ ] Improved machine learning model using Python and Scikit-learn
- [ ] Report-a-Scam functionality
- [ ] Admin dashboard and backend routes
- [ ] Model retraining using admin-approved reports
- [ ] Automated testing
- [ ] Improved detection accuracy with larger datasets
- [ ] Application deployment

## ⚖️ Disclaimer

JobGuard provides a risk estimate, not a definitive verdict. Users should independently verify companies, recruiters, and job opportunities before sharing sensitive personal information or making payments.

## 👩‍💻 Project Details

| Detail | Information |
|---|---|
| Project Name | JobGuard |
| Category | Cybersecurity & Machine Learning |
| Application Type | Full-Stack Web Application |
| Detection Approach | Rule-Based + Naive Bayes |
| Project Status | Work in Progress |

