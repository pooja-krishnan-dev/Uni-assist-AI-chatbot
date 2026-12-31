from fastapi import FastAPI, Depends, UploadFile, File, Form, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import io
from bson import ObjectId

import models, database, nlp_engine, auth

app = FastAPI(title="AI Virtual Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic schemas
class FAQBase(BaseModel):
    question: str
    answer: str
    category: str = "General"

class FAQCreate(FAQBase):
    pass

class FAQOut(FAQBase):
    id: str

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

@app.get("/")
def read_root():
    return {"message": "Welcome to AI Virtual Assistant API"}

# ── Auth Routes ──────────────────────────────────────────────
@app.post("/api/auth/register")
def register(req: RegisterRequest):
    # Check if user already exists
    existing = database.users_collection.find_one({"email": req.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered.")

    hashed_pw = auth.hash_password(req.password)
    user_doc = {
        "name": req.name,
        "email": req.email,
        "password": hashed_pw,
    }
    result = database.users_collection.insert_one(user_doc)
    token = auth.create_access_token({"sub": req.email, "name": req.name})
    return {
        "token": token,
        "user": {"id": str(result.inserted_id), "name": req.name, "email": req.email},
    }


@app.post("/api/auth/login")
def login(req: LoginRequest):
    user = database.users_collection.find_one({"email": req.email})
    if not user or not auth.verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = auth.create_access_token({"sub": user["email"], "name": user["name"]})
    return {
        "token": token,
        "user": {"id": str(user["_id"]), "name": user["name"], "email": user["email"]},
    }

@app.post("/api/chat")
def chat(request: ChatRequest):
    docs = list(database.faqs_collection.find())
    
    # Dummy data if none exists
    if not docs:
        dummy_faqs = [
            # General AI Assistant
            {"question": "What can you help me with?", "answer": "I'm an AI Virtual Assistant! I can help you with a wide range of topics including general knowledge, education guidance, technology questions, career advice, health tips, travel suggestions, and much more. Feel free to ask me anything!", "category": "General"},
            {"question": "Who are you?", "answer": "I'm an AI Virtual Assistant designed to help answer your questions on various topics. I use artificial intelligence to understand your queries and provide helpful, accurate responses.", "category": "General"},
            {"question": "What topics can you answer?", "answer": "I can assist with education & career guidance, technology & programming, health & wellness tips, travel & lifestyle, science & general knowledge, and much more. Just ask away!", "category": "General"},
            
            # Education & Career
            {"question": "How do I choose the right college?", "answer": "When choosing a college, consider factors like accreditation, course offerings, campus facilities, placement records, location, fee structure, and student reviews. Research NIRF rankings and visit campuses if possible.", "category": "Education"},
            {"question": "What are popular career options after engineering?", "answer": "Popular career paths after engineering include software development, data science, AI/ML engineering, product management, consulting, higher studies (M.Tech/MBA/MS abroad), civil services, and entrepreneurship.", "category": "Career"},
            {"question": "How can I prepare for competitive exams?", "answer": "Start early, create a structured study plan, use quality study materials, practice previous year papers, take mock tests regularly, and maintain a healthy routine with proper sleep and exercise.", "category": "Education"},
            {"question": "What skills are in demand in the tech industry?", "answer": "In-demand tech skills include Python, JavaScript, cloud computing (AWS/Azure/GCP), AI & Machine Learning, data analytics, cybersecurity, DevOps, and full-stack web development.", "category": "Career"},
            
            # Technology
            {"question": "What is Artificial Intelligence?", "answer": "Artificial Intelligence (AI) is a branch of computer science that aims to create systems capable of performing tasks that normally require human intelligence — such as visual perception, speech recognition, decision-making, and language translation.", "category": "Technology"},
            {"question": "What programming language should I learn first?", "answer": "Python is widely recommended as a first programming language due to its simple syntax and versatility. It's used in web development, data science, AI, automation, and more. JavaScript is another great choice if you're interested in web development.", "category": "Technology"},
            {"question": "What is cloud computing?", "answer": "Cloud computing is the delivery of computing services — including servers, storage, databases, networking, software — over the internet (the cloud). Major providers include AWS, Microsoft Azure, and Google Cloud Platform.", "category": "Technology"},
            
            # Health & Wellness
            {"question": "How can I manage stress?", "answer": "Effective stress management includes regular exercise, meditation and deep breathing, maintaining a healthy sleep schedule, staying connected with friends and family, limiting screen time, and seeking professional help when needed.", "category": "Health"},
            {"question": "What are healthy study habits?", "answer": "Good study habits include the Pomodoro Technique (25 min study + 5 min break), active recall, spaced repetition, adequate sleep (7-8 hours), regular exercise, staying hydrated, and studying in a distraction-free environment.", "category": "Health"},
            
            # General Knowledge
            {"question": "How does the internet work?", "answer": "The internet is a global network of interconnected computers that communicate using standardized protocols (TCP/IP). Data travels through cables, routers, and servers. When you visit a website, your browser sends a request to a server, which responds with the webpage data.", "category": "General Knowledge"},
            {"question": "What is machine learning?", "answer": "Machine Learning is a subset of AI where systems learn and improve from experience without being explicitly programmed. It uses algorithms to find patterns in data and make predictions or decisions. Types include supervised, unsupervised, and reinforcement learning.", "category": "Technology"},
            {"question": "What are some tips for public speaking?", "answer": "Tips for effective public speaking: practice regularly, know your audience, start with a strong opening, use visual aids, maintain eye contact, speak clearly and at a moderate pace, tell stories, and handle Q&A confidently.", "category": "Personal Development"}
        ]
        database.faqs_collection.insert_many(dummy_faqs)
        docs = list(database.faqs_collection.find())
        
    faqs = [models.FAQ(**doc) for doc in docs]

    # Super simple sentiment check (simulated)
    negative_words = ['complain', 'angry', 'terrible', 'bad', 'frustrated', 'help', 'issue', 'problem', 'worst']
    sentiment_prefix = ""
    if any(word in request.message.lower() for word in negative_words):
        sentiment_prefix = "[System: Negative sentiment detected. Flagged for Human Admin.]\n"

    answer = nlp_engine.get_best_match(request.message, faqs)
    return {"response": sentiment_prefix + answer}

# Admin Routes
@app.get("/api/admin/faqs", response_model=List[FAQOut])
def get_faqs():
    docs = list(database.faqs_collection.find())
    return [{"id": str(doc["_id"]), "question": doc["question"], "answer": doc["answer"], "category": doc.get("category", "General")} for doc in docs]

@app.post("/api/admin/faqs", response_model=FAQOut)
def create_faq(faq: FAQCreate):
    faq_dict = faq.dict()
    result = database.faqs_collection.insert_one(faq_dict)
    faq_dict["id"] = str(result.inserted_id)
    return faq_dict

@app.put("/api/admin/faqs/{faq_id}", response_model=FAQOut)
def update_faq(faq_id: str, faq: FAQCreate):
    faq_dict = faq.dict()
    result = database.faqs_collection.update_one({"_id": ObjectId(faq_id)}, {"$set": faq_dict})
    if result.matched_count > 0:
        faq_dict["id"] = faq_id
        return faq_dict
    raise HTTPException(status_code=404, detail="FAQ not found")

@app.delete("/api/admin/faqs/{faq_id}")
def delete_faq(faq_id: str):
    result = database.faqs_collection.delete_one({"_id": ObjectId(faq_id)})
    if result.deleted_count > 0:
        return {"success": True}
    return {"success": False, "error": "Not found"}
