"""Generate and train a demo house-price model for Prayagraj.

All rows and prices are synthetic assumptions for an academic demonstration,
not verified property listings or a valuation service.
"""

from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

LOCALITY_RATES = {
    "Civil Lines": 6500,
    "Lukerganj": 4800,
    "Allahpur": 4300,
    "Dhoomanganj": 3900,
    "Kareli": 3500,
    "Jhunsi": 3300,
    "Naini": 3100,
    "Phaphamau": 2700,
}
PROPERTY_TYPES = ("Apartment", "Independent house", "Villa")
FURNISHING_TYPES = ("Unfurnished", "Semi-furnished", "Furnished")
CATEGORICAL_FEATURES = ["locality", "property_type", "furnishing"]
NUMERIC_FEATURES = ["area_sqft", "bedrooms", "bathrooms", "age_years"]
FEATURES = CATEGORICAL_FEATURES + NUMERIC_FEATURES
TARGET = "price_inr"


def generate_synthetic_data(rows=1000, random_state=42):
    """Return reproducible, plausible demo listings with assumed locality rates."""
    rng = np.random.default_rng(random_state)
    localities = list(LOCALITY_RATES)
    weights = np.array([0.11, 0.10, 0.15, 0.15, 0.14, 0.12, 0.15, 0.08])
    locality = rng.choice(localities, size=rows, p=weights)
    property_type = rng.choice(PROPERTY_TYPES, size=rows, p=[0.48, 0.42, 0.10])
    furnishing = rng.choice(FURNISHING_TYPES, size=rows, p=[0.46, 0.36, 0.18])
    area = np.clip(rng.lognormal(mean=np.log(1150), sigma=0.48, size=rows), 400, 4200).round().astype(int)
    bedrooms = np.clip(np.rint(area / 550 + rng.normal(0.5, 0.65, rows)), 1, 6).astype(int)
    bathrooms = np.clip(bedrooms + rng.choice([-1, 0, 0, 0, 1], size=rows), 1, 6).astype(int)
    age = rng.integers(0, 36, size=rows)

    type_factor = np.select(
        [property_type == "Apartment", property_type == "Villa"], [0.94, 1.24], default=1.0
    )
    furnishing_factor = np.select(
        [furnishing == "Semi-furnished", furnishing == "Furnished"], [1.04, 1.10], default=1.0
    )
    locality_rate = np.array([LOCALITY_RATES[item] for item in locality])
    age_factor = np.maximum(0.76, 1 - age * 0.006)
    bedroom_factor = 1 + np.clip((bedrooms - area / 700) * 0.012, -0.06, 0.08)
    market_noise = rng.normal(1.0, 0.075, size=rows)
    prices = area * locality_rate * type_factor * furnishing_factor * age_factor * bedroom_factor * market_noise
    prices = np.clip(np.round(prices / 10000) * 10000, 500_000, 50_000_000).astype(int)

    return pd.DataFrame({
        "locality": locality,
        "property_type": property_type,
        "area_sqft": area,
        "bedrooms": bedrooms,
        "bathrooms": bathrooms,
        "age_years": age,
        "furnishing": furnishing,
        TARGET: prices,
    })


def train_model(data=None):
    """Fit a reproducible sklearn model to the synthetic demo listings."""
    data = data if data is not None else generate_synthetic_data()
    preprocessing = ColumnTransformer([
        ("categorical", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL_FEATURES),
        ("numeric", "passthrough", NUMERIC_FEATURES),
    ])
    model = Pipeline([
        ("preprocessing", preprocessing),
        ("regressor", RandomForestRegressor(
            n_estimators=180, min_samples_leaf=2, random_state=42, n_jobs=-1
        )),
    ])
    model.fit(data[FEATURES], data[TARGET])
    return model


def main():
    repository_root = Path(__file__).resolve().parents[2]
    dataset_path = repository_root / "Dataset" / "prayagraj_housing_synthetic.csv"
    model_path = Path(__file__).resolve().parent / "prayagraj_house_price_model.joblib"
    data = generate_synthetic_data()
    dataset_path.parent.mkdir(parents=True, exist_ok=True)
    data.to_csv(dataset_path, index=False)

    import joblib
    joblib.dump(train_model(data), model_path)
    print(f"Wrote {len(data)} synthetic listings to {dataset_path}")
    print(f"Saved the trained demo model to {model_path}")
    print("Reminder: locality rates are illustrative assumptions, not verified market data.")


if __name__ == "__main__":
    main()
