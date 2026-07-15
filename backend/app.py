from flask import Flask, request, jsonify
app = Flask(__name__)

@app.route("/")
def home():
    return jsonify({
        "message": "Backend running"
    })

@app.route("/detect", methods=["POST"])
def detect():
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = request.files["image"]

    # Placeholder response
    return jsonify({
        "filename": image.filename,
        "detections": []
    })

if __name__ == "__main__":
    app.run(debug=True)