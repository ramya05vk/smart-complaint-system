from flask import Flask, request, jsonify
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

app = Flask(__name__)

# =======================
# TRAINING DATA (IMPROVED)
# =======================
texts = [
    "dirty room", "room not clean",
    "staff rude", "staff not helpful",
    "bad food", "food spoiled",
    "wifi not working", "internet slow",
    "clean room", "good service",
    "excellent food", "very bad experience",
    "room smells bad", "broken AC",
    "staff very polite", "great service"
]

labels = [
    "Cleanliness", "Cleanliness",
    "Service", "Service",
    "Food", "Food",
    "General", "General",
    "Cleanliness", "Service",
    "Food", "General",
    "Cleanliness", "General",
    "Service", "Service"
]

# =======================
# MODEL (TF-IDF + Logistic Regression)
# =======================
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(texts)

model = LogisticRegression()
model.fit(X, labels)


# =======================
# CATEGORY PREDICTION
# =======================
def predict_category(text):
    vec = vectorizer.transform([text])
    return model.predict(vec)[0]


# =======================
# BETTER PRIORITY LOGIC
# =======================
def get_priority(text):
    text = text.lower()

    if any(word in text for word in ["urgent", "emergency", "sick", "danger", "fire", "injury"]):
        return "High"

    if any(word in text for word in ["bad", "broken", "not working", "issue", "problem"]):
        return "Medium"

    return "Low"


# =======================
# BETTER SENTIMENT
# =======================
def get_sentiment(text):
    text = text.lower()

    if any(word in text for word in ["worst", "terrible", "horrible", "bad", "awful"]):
        return "Negative"

    if any(word in text for word in ["good", "great", "excellent", "nice", "amazing"]):
        return "Positive"

    return "Neutral"


# =======================
# API ENDPOINT
# =======================
@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json
    text = data["text"]

    return jsonify({
        "category": predict_category(text),
        "priority": get_priority(text),
        "sentiment": get_sentiment(text)
    })


# =======================
# RUN SERVER
# =======================
if __name__ == "__main__":
    app.run(port=6000)