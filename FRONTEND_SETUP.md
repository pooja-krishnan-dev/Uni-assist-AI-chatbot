# Frontend Setup & Testing Guide

## ✅ What's Been Fixed

1. **Admin Token Consistency** - Admin panel now uses the same `uniassist_token` as the login system
2. **FAQ Update Endpoint** - Backend now has PUT `/api/admin/faqs/{faq_id}` for updating FAQs
3. **Error Handling** - Better session expiration messages

## 🚀 Quick Start

### Backend Setup (First)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt

# Make sure MongoDB is running
# Then start the backend:
python -m uvicorn main:app --reload
```

Server will run on `http://localhost:8000`

### Frontend Setup (Second)
```bash
cd frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🧪 Testing Flow

### 1. **Login/Register Page**
- Go to http://localhost:5173
- Click "Create Account" or login with existing credentials
- This saves token in localStorage as `uniassist_token`

### 2. **Chat Page** 
- Click "Chatbot" in sidebar
- Type a question like: "What is Srinivas University?"
- Backend will search FAQs and AI will respond
- Try voice input with the microphone button

### 3. **Admin Panel**
- Click "Admin Dashboard" in sidebar  
- Add new FAQ: Type question/answer → Click "Add Entry"
- Edit FAQ: Click edit icon → Change text → Click "Update Entry"
- Delete FAQ: Click trash icon

## 📊 Current Features

| Feature | Status | Notes |
|---------|--------|-------|
| Login/Register | ✅ Working | JWT-based auth |
| Chat Interface | ✅ Working | Text & voice input/output |
| Admin CRUD | ✅ Fixed | Now supports Create, Read, Update, Delete |
| NLP Matching | ✅ Working | Uses Spacy for semantic search |
| AI Enhancement | ⚠️ Partial | Uses Groq API (needs integration) |

## 🔧 Environment Variables Needed

**Backend (.env)**
```
GROQ_API_KEY=your_groq_key_here
MONGODB_URL=mongodb://localhost:27017
JWT_SECRET=your_secret_key_here
```

**Frontend (No .env needed - hardcoded to localhost:8000)**

## 💡 Next Steps (Optional Enhancements)

### For Better AI Responses
- [ ] Implement RAG (Retrieval-Augmented Generation) with Groq/OpenAI
- [ ] Add college data model (Name, Location, Courses, Fees)
- [ ] Create college comparison feature
- [ ] Add smart search with filters

### For Production
- [ ] Add admin authentication verification in backend
- [ ] Use environment-based API URL (not hardcoded localhost)
- [ ] Add error boundaries in React
- [ ] Set up proper CORS for production domain
- [ ] Add rate limiting to API endpoints

## 🐛 Troubleshooting

**"Cannot POST /api/chat"**
- Backend not running? Start it with `python -m uvicorn main:app --reload`

**"Cannot connect to MongoDB"**
- MongoDB not running? Install & start MongoDB locally

**"Admin panel not loading FAQs"**
- Check browser console for errors
- Verify token is stored: Open DevTools → Application → localStorage

**Voice not working**
- Only works in HTTPS or localhost
- Browser must have microphone permission
