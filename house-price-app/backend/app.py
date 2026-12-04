from flask import Flask, jsonify, request
from flask_cors import CORS
import pandas as pd

from prayagraj_model import FEATURES, LOCALITY_RATES, train_model

app = Flask(__name__)
CORS(app)

# Always train from the Prayagraj synthetic data generator. This deliberately
# avoids accidentally loading the repository's old California model artifact.
model = train_model()

@app.get("/")
def home():
    return jsonify({
        "message": "Prayagraj House Price Prediction API is running",
        "data_notice": "Predictions use a synthetic academic demo model, not verified market listings.",
        "currency": "INR",
    })

@app.get("/localities")
def localities():
    return jsonify({"localities": list(LOCALITY_RATES)})

@app.post("/predict")
def predict():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be a JSON object."}), 400

    required = FEATURES
    missing = [field for field in required if field not in data]
    if missing:
        return jsonify({"error": "Missing required fields: " + ", ".join(missing)}), 400

    if data["locality"] not in LOCALITY_RATES:
        return jsonify({"error": "Select a supported Prayagraj locality."}), 400
    if data["property_type"] not in ("Apartment", "Independent house", "Villa"):
        return jsonify({"error": "Select a supported property type."}), 400
    if data["furnishing"] not in ("Unfurnished", "Semi-furnished", "Furnished"):
        return jsonify({"error": "Select a supported furnishing status."}), 400

    try:
        values = {field: float(data[field]) for field in ("area_sqft", "bedrooms", "bathrooms", "age_years")}
        if any(not pd.notna(value) for value in values.values()):
            raise ValueError("Numeric inputs must be finite numbers.")
        if not all(value == value and abs(value) != float("inf") for value in values.values()):
            raise ValueError("Numeric inputs must be finite numbers.")
        if not 300 <= values["area_sqft"] <= 10000:
            raise ValueError("Built-up area must be between 300 and 10,000 sq ft.")
        if not 1 <= values["bedrooms"] <= 10 or not 1 <= values["bathrooms"] <= 10:
            raise ValueError("Bedrooms and bathrooms must be between 1 and 10.")
        if not 0 <= values["age_years"] <= 100:
            raise ValueError("Property age must be between 0 and 100 years.")

        record = {**data, **values}
        estimate = float(model.predict(pd.DataFrame([record], columns=FEATURES))[0])
        return jsonify({
            "predicted_price": round(estimate),
            "currency": "INR",
            "estimate_notice": "Illustrative estimate from synthetic data; verify against current local listings.",
        })
    except (TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 400
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({"error": "The model could not calculate an estimate for this property."}), 400

if __name__ == "__main__":
    app.run(debug=False, port=5000)
