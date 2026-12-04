from flask import Flask, request, jsonify
from flask_cors import CORS  # 1. Import the CORS tool
import joblib
import pandas as pd

app = Flask(__name__)
CORS(app)  # 2. Enable CORS for the entire app

model = joblib.load("house_price_model.joblib")

@app.route('/', methods=['GET'])
def home():
    return "House Price Prediction API is running!"

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        df_input = pd.DataFrame([data])
        prediction = model.predict(df_input)
        return jsonify({'predicted_price': float(prediction[0])})
    except Exception as e:
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)