# AI-Powered Intelligent Virtual Assistant for College Enquiry

## 🌟 Project Overview
The **AI College Assistant** is an intelligent, full-stack web application designed to handle college enquiries seamlessly. Utilizing cutting-edge natural language processing capabilities via the **Google Gemini API (Gemini 1.5 Flash)**, it provides dynamic, conversational answers to students or parents regarding admissions, academic programs, fees, placements, and campus facilities. 

In the event of an API or internet issue, the system gracefully fully falls back to a custom-built local **TF-IDF Machine Learning** approach using scikit-learn, ensuring robust offline-like intelligence.

## 🚀 Key Features

1. **Conversational AI Chatbot**  
   - Integrates with the **Google Gemini API** for complex, context-aware responses.
   - Leverages a custom knowledge base stored in a local database to ground AI responses (RAG-like behavior).
   - Local TF-IDF Fallback system guarantees 100% uptime even if the API key fails.

2. **Admin Control Dashboard**  
   - Dedicated Admin interface for College Administrators.
   - Adds, Edits, and Deletes custom FAQ (Frequently Asked Questions) items from the database in real-time.
   - Any changes are instantly injected into the AI's contextual knowledge base.

3. **Voice Interaction Capabilities (Prepared)**  
   - Python backend is configured with `SpeechRecognition` and `gTTS` (Google Text-to-Speech) for processing voice-based chatbot queries.

4. **Sentiment Analysis** 
   - A built-in basic sentiment tracker tags negative interactions automatically and prompts human-admin escalation.

## 🛠️ Technology Stack

### Frontend
- **React.js (v19)** with **Vite** for blazing fast performance.
- **Lucide-React** for premium SVG icons.
- **Axios** for API requests & state management.
- **React Router DOM** for navigation between the Chatbot and Admin Dashboard.

### Backend
- **Python 3.x**
- **FastAPI**: A high-performance async framework for building the server.
- **Uvicorn**: Asynchronous Server Gateway Interface (ASGI) server.
- **MongoDB & PyMongo**: NoSQL database and Python driver to natively store college data.
- **Google Generative AI Python SDK**: Used to bridge communication with Google Gemini's API endpoints.
- **Scikit-Learn**: Utilized for TF-IDF Vectorization and Cosine Similarity (Fallback system).
- **python-dotenv**: Environment variable management.

---

## 📂 Project Structure

```
Ai chat bot/
├── backend/
│   ├── .env               # Stores the GEMINI_API_KEY and MONGODB_URL
│   ├── database.py        # MongoDB connection setup
│   ├── main.py            # FastAPI Application & REST Endpoints
│   ├── models.py          # Python standard data models
│   ├── nlp_engine.py      # Core AI Logic (Gemini API & TF-IDF Fallback)
│   ├── seed_db.py         # Script to seed the MongoDB database
│   └── requirements.txt   # Python Dependencies
└── frontend/
    ├── src/
    │   ├── App.jsx        # Root Component & Routes
    │   ├── Home.jsx       # Chat Interface
    │   ├── Admin.jsx      # Admin Dashboard (FAQ Management)
    │   └── index.css      # Custom UI Styling
    ├── package.json       # React Dependencies
    └── vite.config.js     # Vite builder configuration
```

---

## 🏃 How to Run the Project Locally

To run this application, you will need two separate terminal windows (one for the backend, one for the frontend).

### 1. Starting the Backend (FastAPI Web Server)
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Activate your Virtual Environment:
   - On Windows: `.\venv\Scripts\activate`
   - On Mac/Linux: `source venv/bin/activate`
3. Install Python dependencies (only required the first time):
   ```bash
   pip install -r requirements.txt
   ```
4. Ensure your `.env` file in the `backend` folder has your API key and MongoDB URL:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   MONGODB_URL=mongodb://localhost:27017
   ```
5. Seed the MongoDB database directly with FAQs (Run this anytime you want to restore defaults):
   ```bash
   python seed_db.py
   ```
6. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

### 2. Starting the Frontend (React Vite App)
1. Open a **new** terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install Node modules (only required the first time):
   ```bash
   npm install
   ```
3. Start the Vite Development Server:
   ```bash
   npm run dev
   ```

### 3. Usage
- 🌐 **Chat Interface:** Open up your browser and visit `http://localhost:5173/` inside your browser. Ask the chatbot questions about admissions, fees, or placements.
- ⚙️ **Admin Dashboard:** Access the admin control panel using the links in the application. Any FAQs you add here train the chatbot immediately. 
- 🔗 **Backend API Swagger:** Access the automatic documentation at `http://localhost:8000/docs`.

---

## 📄 Generating A PDF Report
If you need to submit this document as a PDF to your university:
1. Open this file (`README.md`) inside **Visual Studio Code**.
2. Install the **Markdown PDF** extension by `yzane` via the extensions tab.
3. Right-click anywhere in this file and select **Markdown PDF: Export (pdf)**.
4. Your formal Project PDF will be generated instantly in the project folder! Alternatively, you can copy the contents of this file into an online Markdown-to-PDF converter like *markdowntopdf.com*.
