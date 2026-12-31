import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URL = os.environ.get("MONGODB_URL", "mongodb://localhost:27017")

client = MongoClient(MONGODB_URL)
db = client["college_assistant"]
faqs_collection = db["faqs"]
users_collection = db["users"]
colleges_collection = db["colleges"]
