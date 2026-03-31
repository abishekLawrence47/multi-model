from flask import Flask, request, jsonify
import joblib

app = Flask(__name__)

# Load trained model
model = joblib.load("router_model.pkl")

@app.route("/classify", methods=["POST"])
def classify():
    data = request.json
    prompt = data.get("prompt", "")

    if not prompt:
        return jsonify({"error": "Prompt is empty"}), 400

    prediction = model.predict([prompt])[0]
    probabilities = model.predict_proba([prompt])[0]

    confidence = max(probabilities)

    return jsonify({
        "category": prediction,
        "confidence": float(confidence)
    })

if __name__ == "__main__":
    app.run(port=5000)
