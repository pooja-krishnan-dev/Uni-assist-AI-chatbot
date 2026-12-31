class FAQ:
    def __init__(self, question: str, answer: str, category: str = "General", _id=None, id=None, **kwargs):
        self.question = question
        self.answer = answer
        self.category = category
        self.id = str(_id) if _id else (str(id) if id else None)
