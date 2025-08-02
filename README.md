# FairPay - Voice-First Worker Empowerment Platform

A comprehensive full-stack application that empowers workers with voice-based job matching, grievance support, and fair wage protection. Built with React Native (frontend) and Node.js/Express (backend).

## 🌟 Features

### Frontend (React Native + Expo)
- **🌐 Multilingual Support**: 10+ Indian languages with voice-first design
- **📱 Phone Authentication**: OTP-based secure login
- **👤 Multi-step Profile Creation**: Progressive form with voice input
- **📍 Smart Job Matching**: Location and skill-based job recommendations
- **🎤 Voice-First Interface**: Speech recognition and text-to-speech
- **📋 Contract Consent**: Voice-based agreement acceptance
- **🆔 KYC Integration**: Government-verified identity verification
- **💬 Grievance Support**: Voice complaint filing and tracking
- **💰 Wallet System**: Earnings tracking and referral bonuses

### Backend (Node.js + Express)
- **🔐 Secure Authentication**: JWT-based token system
- **📡 Real-time Communication**: Socket.IO for live updates
- **💳 Payment Processing**: Transaction management and withdrawals
- **📧 Communication Services**: SMS (Twilio) and Email (Nodemailer)
- **🗄️ Database Management**: MongoDB with geospatial queries
- **🎤 Voice Processing**: Audio transcription and synthesis

## 🏗️ Architecture

```
FairPay/
├── frontend/                    # React Native App
│   └── FairPayApp/
│       ├── screens/            # App screens
│       ├── components/         # Reusable components
│       ├── services/           # API services
│       ├── hooks/              # Custom React hooks
│       ├── constants/          # App constants
│       └── types/              # TypeScript definitions
├── backend/                    # Node.js API Server
│   ├── controllers/            # Business logic
│   ├── models/                # Database models
│   ├── routes/                # API endpoints
│   ├── services/              # External services
│   ├── middleware/            # Request processing
│   └── config/                # Configuration files
└── README.md                  # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB (local or cloud)
- Expo CLI (for frontend)

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend/FairPayApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Scan QR code with Expo Go app
   - Press 'a' for Android emulator
   - Press 'i' for iOS simulator
   - Press 'w' for web version

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

## 🔧 Environment Configuration

### Frontend Environment
Create a `.env` file in `frontend/FairPayApp/`:
```env
API_URL=http://localhost:5000
SOCKET_URL=http://localhost:5000
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

### Backend Environment
Create a `.env` file in `backend/`:
```env
# Server Configuration
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
MONGODB_URI=mongodb://localhost:27017/fairpay

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Twilio (SMS)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Cloudinary (File Storage)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=FairPay <noreply@fairpay.com>

# Payment Gateway
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret

# Voice Recognition
GOOGLE_SPEECH_API_KEY=your-google-speech-key
```

## 📱 App Flow

1. **Language Selection** → Choose from 10+ Indian languages
2. **Phone Authentication** → OTP verification (demo: 123456)
3. **Profile Creation** → 5-step progressive form with voice input
4. **Dashboard** → Job matching with voice features
5. **Contract Consent** → Voice-based agreement acceptance
6. **KYC Verification** → Identity verification process
7. **Grievance Support** → Voice complaint filing
8. **Wallet** → Earnings and referral management

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and authenticate
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/me` - Get current user profile

### Jobs
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/search` - Search jobs
- `POST /api/jobs` - Create new job
- `GET /api/jobs/:id` - Get job details

### Applications
- `GET /api/applications` - Get user applications
- `POST /api/applications` - Apply for job
- `PUT /api/applications/:id` - Update application status

### Transactions
- `GET /api/transactions` - Get user transactions
- `POST /api/transactions/withdraw` - Request withdrawal

### Complaints
- `GET /api/complaints` - Get user complaints
- `POST /api/complaints` - File new complaint

### KYC
- `GET /api/kyc/status` - Get KYC status
- `POST /api/kyc/verify` - Submit KYC verification

### Voice
- `POST /api/voice/transcribe` - Transcribe voice message
- `POST /api/voice/synthesize` - Text to speech

## 🗄️ Database Models

### User Model
- Phone number, name, email
- Skills and job preferences
- KYC status and verification
- Wallet balance and referral system
- Language preferences

### Job Model
- Title, company, location
- Salary range and job type
- Required skills and description
- Voice-enabled features
- Geospatial coordinates

### Transaction Model
- Payment types (earning, referral, withdrawal)
- Amount and currency
- Status tracking
- Bank details for withdrawals

### Complaint Model
- Complaint type and priority
- Voice notes and attachments
- Status tracking and resolution
- Assignment to support staff

## 🔒 Security Features

### Authentication
- JWT-based token system
- Refresh token rotation
- Phone number verification
- Rate limiting on auth endpoints

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CORS configuration

### File Security
- Secure file upload validation
- Cloudinary integration
- Access control for files

## 🚀 Deployment

### Frontend (Expo)
```bash
# Build for production
expo build:android
expo build:ios

# Deploy to app stores
expo publish
```

### Backend (Node.js)
```bash
# Build for production
npm run build

# Start production server
npm start

# Docker deployment
docker build -t fairpay-backend .
docker run -p 5000:5000 fairpay-backend
```

## 🧪 Testing

### Frontend
```bash
cd frontend/FairPayApp
npm test
```

### Backend
```bash
cd backend
npm test
npm run test:integration
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🎉 Acknowledgments

- **Expo Team**: For the amazing development platform
- **React Native Community**: For the excellent ecosystem
- **Node.js Community**: For the robust backend ecosystem
- **MongoDB**: For the scalable database solution
- **Socket.IO**: For real-time communication
- **Twilio**: For SMS services
- **Cloudinary**: For file storage

---

**FairPay** - Empowering workers with voice-first technology for fair wages and better working conditions.


---

*Built with ❤️ for worker empowerment and fair wages* 