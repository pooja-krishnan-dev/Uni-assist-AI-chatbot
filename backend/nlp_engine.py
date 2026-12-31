import os
import re
from dotenv import load_dotenv
from groq import Groq
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

load_dotenv()

groq_api_key = os.environ.get("GROQ_API_KEY")

# Initialize the Groq client
client = None
if groq_api_key and groq_api_key != "your_groq_api_key_here":
    client = Groq(api_key=groq_api_key)


def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', '', text)
    return text


def get_best_match(query, faqs):
    if not faqs:
        return "I'm sorry, my knowledge base is currently empty. Please try again later."

    # --- Try Groq first ---
    if client:
        try:
            context = "Here is the knowledge base:\n"
            for faq in faqs:
                context += f"Q: {faq.question}\nA: {faq.answer}\n\n"

            prompt = f"""You are a helpful and friendly AI Virtual Assistant.
Use the provided knowledge base as a reference to answer the user's question naturally and conversationally.
If the answer is not in the knowledge base, use your general knowledge to provide a helpful response.
Do not assume or focus on any specific college or university. Be a general-purpose assistant that can help with any topic.

Knowledge Base:
{context}

User Question: {query}"""

            response = client.chat.completions.create(
                model=os.environ.get("GROQ_MODEL", "openai/gpt-oss-120b"),
                messages=[
                    {"role": "system", "content": "You are a helpful AI Virtual Assistant that can answer questions on a wide variety of topics including education, technology, career guidance, health, general knowledge, and more. You are NOT tied to any specific institution or university."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.7,
                max_tokens=1024,
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            print(f"Error calling Groq API: {e}")
            # Fall through to TF-IDF fallback

    # --- TF-IDF Fallback ---
    questions = [faq.question for faq in faqs]
    answers = [faq.answer for faq in faqs]

    clean_questions = [clean_text(q) for q in questions]
    clean_query = clean_text(query)

    clean_questions.append(clean_query)

    vectorizer = TfidfVectorizer()
    tfidf_matrix = vectorizer.fit_transform(clean_questions)

    cosine_sim = cosine_similarity(tfidf_matrix[-1], tfidf_matrix[:-1])

    best_idx = cosine_sim[0].argmax()
    best_score = cosine_sim[0][best_idx]

    if best_score > 0.2:
        return answers[best_idx]
    else:
        return "I'm sorry, I couldn't find an exact answer to your question. Please try rephrasing or ask me something else!"
