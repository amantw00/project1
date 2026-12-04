
# House Price Prediction (Local)

A small end-to-end demo project that trains a house-price regression model and serves it via a minimal Flask API. A React + Vite frontend scaffold is included to build a UI for sending prediction requests.

---

## Table of Contents

- [House Price Prediction (Local)](#house-price-prediction-local)
  - [Table of Contents](#table-of-contents)
  - [Repository Structure](#repository-structure)
  - [Quickstart](#quickstart)
    - [Backend](#backend)
    - [Frontend](#frontend)
  - [API](#api)
    - [Endpoints](#endpoints)
    - [Example Request Body](#example-request-body)
    - [Example Curl](#example-curl)
    - [Responses](#responses)
  - [Model and Dataset](#model-and-dataset)
  - [Retraining the Model](#retraining-the-model)
  - [Testing](#testing)
  - [Troubleshooting](#troubleshooting)
  - [Production Recommendations](#production-recommendations)
  - [License](#license)
  - [Acknowledgements](#acknowledgements)
  - [Contact](#contact)

---

## Repository Structure

```text
project/
├─ Dataset/              # Raw dataset used for training (housing.csv)
├─ Notebook/             # Jupyter notebooks for exploration and training
│  └─ 15_4_house_price_prediction.ipynb
├─ house-price-app/
│  ├─ backend/           # Flask API + saved model + test script
│  │  ├─ app.py
│  │  ├─ house_price_model.joblib
│  │  └─ test_api.py
│  └─ frontend/          # React + Vite scaffold (UI)
│     ├─ package.json
│     └─ README.md
└─ Documentation/
   └─ documentation.txt
```

---

## Quickstart

### Backend

**Prerequisites:** Python 3.8+ and pip.

1. Open PowerShell and change to the backend folder:

```powershell
cd "C:\Users\amant\Downloads\project\house-price-app\backend"
```

2. (Recommended) Create and activate a virtual environment:

```powershell
python -m venv env
.\env\Scripts\Activate.ps1    # PowerShell
# On cmd.exe: env\Scripts\activate.bat
```

3. Install dependencies:

```powershell
pip install --upgrade pip
pip install flask flask-cors pandas joblib scikit-learn requests
```

4. Start the API (development server):

```powershell
python app.py
```

The API will listen on [http://127.0.0.1:5000](http://127.0.0.1:5000) by default.

---

### Frontend

**Prerequisites:** Node.js (16+) and npm.

1. Change to the frontend folder:

```powershell
cd "C:\Users\amant\Downloads\project\house-price-app\frontend"
```

2. Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

1. Open the local URL shown by Vite (e.g. [http://localhost:5173](http://localhost:5173)), and ensure the frontend points to the backend API ([http://localhost:5000/predict](http://localhost:5000/predict)) if necessary.

---

## API

### Endpoints

- **GET /**  
  Returns a simple health string: `House Price Prediction API is running!`.

- **POST /predict**  
  Accepts `application/json` with the features expected by the trained model and returns a predicted price.

### Example Request Body

```json
{
  "longitude": -122.23,
  "latitude": 37.88,
  "housing_median_age": 41.0,
  "total_rooms": 880.0,
  "total_bedrooms": 129.0,
  "population": 322.0,
  "households": 126.0,
  "median_income": 8.3252,
  "ocean_proximity": "NEAR BAY"
}
```

### Example Curl

```bash
curl -X POST http://127.0.0.1:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"median_income":3.5, "total_rooms":880, "total_bedrooms":129, "housing_median_age":41, "population":322, "households":126, "longitude":-122.23, "latitude":37.88, "ocean_proximity":"NEAR BAY"}'
```

### Responses

- **Success:** `200 OK` with body `{ "predicted_price": <float> }`
- **Error:** `400 Bad Request` with body `{ "error": "<message>" }`

> Ensure the JSON keys match the feature names used during training. If the model file contains a scikit-learn Pipeline that includes preprocessing, you can send raw feature values and the pipeline will transform them appropriately.

---

## Model and Dataset

- **Dataset:** `Dataset/housing.csv` — columns include longitude, latitude, housing_median_age, total_rooms, total_bedrooms, population, households, median_income, median_house_value (target), and ocean_proximity (categorical).
- **Saved model:** `house-price-app/backend/house_price_model.joblib` (joblib dump of a scikit-learn estimator or pipeline).

---

## Retraining the Model

1. Launch Jupyter and open the notebook:

```bash
python -m pip install jupyter
jupyter notebook
# then open Notebook/15_4_house_price_prediction.ipynb
```

2. Follow the notebook steps: load the CSV, preprocess, split, train, evaluate.

3. Save the final model (recommended as a Pipeline that includes preprocessing):

```python
from joblib import dump
# pipeline is the trained Pipeline or model
dump(pipeline, 'house_price_model.joblib')
```

4. Copy or move the new `house_price_model.joblib` to `house-price-app/backend/` and restart the backend server.

---

## Testing

A small test client is included at `house-price-app/backend/test_api.py`. It uses the `requests` package to POST a sample payload to `/predict` and print the response.

```bash
python test_api.py
```

---

## Troubleshooting

- **ModuleNotFoundError: No module named 'flask'**  
  Activate the virtual environment and install dependencies: `pip install flask flask-cors ...`

- **CORS errors in the browser**  
  Flask-CORS is enabled in `app.py` (`CORS(app)`), but confirm the frontend origin and backend port are correct in development.

- **joblib.load errors**  
  Confirm the model file exists and is compatible with the installed scikit-learn version.

- **Incorrect predictions or bad performance**  
  Check that the frontend/test client sends the features exactly as used during training (same names, types, and preprocessing expectations).

---

## Production Recommendations

- Do not use Flask's development server for production. Use a WSGI server:

```bash
# Example (Linux):
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

- Containerize the backend and serve static frontend builds from a CDN or the backend.  
- Add input validation (e.g., pydantic or marshmallow), authentication, and rate limiting for public APIs.  
- Pin Python package versions in `requirements.txt` (run `pip freeze > requirements.txt`).  

---

## License

No license file is included. Add a LICENSE file to specify reuse terms (e.g., MIT, Apache-2.0).

---

## Acknowledgements

- The dataset appears to be the California housing dataset commonly used with scikit-learn examples.

---

## Contact

For questions or improvements, open an issue or contact the project owner.
```
