import models, database

additional_faqs = [
    # General AI Assistant
    {"question": "What can you help me with?", "answer": "I'm an AI Virtual Assistant! I can help you with a wide range of topics including general knowledge, education guidance, technology questions, career advice, health tips, travel suggestions, and much more. Feel free to ask me anything!", "category": "General"},
    {"question": "Who are you?", "answer": "I'm an AI Virtual Assistant designed to help answer your questions on various topics. I use artificial intelligence to understand your queries and provide helpful, accurate responses.", "category": "General"},

    # Education & Career
    {"question": "How do I choose the right college?", "answer": "When choosing a college, consider factors like accreditation, course offerings, campus facilities, placement records, location, fee structure, and student reviews. Research NIRF rankings and visit campuses if possible.", "category": "Education"},
    {"question": "What are popular career options after engineering?", "answer": "Popular career paths after engineering include software development, data science, AI/ML engineering, product management, consulting, higher studies (M.Tech/MBA/MS abroad), civil services, and entrepreneurship.", "category": "Career"},
    {"question": "How can I prepare for competitive exams?", "answer": "Start early, create a structured study plan, use quality study materials, practice previous year papers, take mock tests regularly, and maintain a healthy routine with proper sleep and exercise.", "category": "Education"},
    {"question": "What skills are in demand in the tech industry?", "answer": "In-demand tech skills include Python, JavaScript, cloud computing (AWS/Azure/GCP), AI & Machine Learning, data analytics, cybersecurity, DevOps, and full-stack web development.", "category": "Career"},

    # Technology
    {"question": "What is Artificial Intelligence?", "answer": "Artificial Intelligence (AI) is a branch of computer science that aims to create systems capable of performing tasks that normally require human intelligence — such as visual perception, speech recognition, decision-making, and language translation.", "category": "Technology"},
    {"question": "What programming language should I learn first?", "answer": "Python is widely recommended as a first programming language due to its simple syntax and versatility. It's used in web development, data science, AI, automation, and more. JavaScript is another great choice if you're interested in web development.", "category": "Technology"},
    {"question": "What is cloud computing?", "answer": "Cloud computing is the delivery of computing services — including servers, storage, databases, networking, software — over the internet (the cloud). Major providers include AWS, Microsoft Azure, and Google Cloud Platform.", "category": "Technology"},
    {"question": "What is machine learning?", "answer": "Machine Learning is a subset of AI where systems learn and improve from experience without being explicitly programmed. It uses algorithms to find patterns in data and make predictions or decisions. Types include supervised, unsupervised, and reinforcement learning.", "category": "Technology"},

    # Health & Wellness
    {"question": "How can I manage stress?", "answer": "Effective stress management includes regular exercise, meditation and deep breathing, maintaining a healthy sleep schedule, staying connected with friends and family, limiting screen time, and seeking professional help when needed.", "category": "Health"},
    {"question": "What are healthy study habits?", "answer": "Good study habits include the Pomodoro Technique (25 min study + 5 min break), active recall, spaced repetition, adequate sleep (7-8 hours), regular exercise, staying hydrated, and studying in a distraction-free environment.", "category": "Health"},

    # General Knowledge
    {"question": "How does the internet work?", "answer": "The internet is a global network of interconnected computers that communicate using standardized protocols (TCP/IP). Data travels through cables, routers, and servers. When you visit a website, your browser sends a request to a server, which responds with the webpage data.", "category": "General Knowledge"},
    {"question": "What are some tips for public speaking?", "answer": "Tips for effective public speaking: practice regularly, know your audience, start with a strong opening, use visual aids, maintain eye contact, speak clearly and at a moderate pace, tell stories, and handle Q&A confidently.", "category": "Personal Development"},
]

existing_faqs = [doc["question"] for doc in database.faqs_collection.find()]
added_count = 0

for faq in additional_faqs:
    if faq["question"] not in existing_faqs:
        database.faqs_collection.insert_one(faq)
        added_count += 1

print(f"Successfully added {added_count} new FAQ items to the knowledge base!")
