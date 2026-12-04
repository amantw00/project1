# Prayagraj house-price demo

The app now estimates a synthetic INR property price for Civil Lines, Naini, Jhunsi, Kareli, Allahpur, Lukerganj, Dhoomanganj, and Phaphamau. Inputs are property type, built-up area, bedrooms, bathrooms, age, and furnishing.

## Generate training data/model

From `house-price-app/backend`, install the backend dependencies listed in the project documentation, then run:

```bash
python prayagraj_model.py
```

This creates 1,000 reproducible synthetic records at `Dataset/prayagraj_housing_synthetic.csv` and exports `prayagraj_house_price_model.joblib`. The Flask API independently trains the same model from the generator at startup, intentionally avoiding the existing California model file.

Start the API with `python app.py` from this folder. Start the frontend from `house-price-app/frontend` with `npm install` and `npm run dev`. The frontend calls `http://localhost:5000/predict`.

**Important:** records, locality rates, and prices are synthetic academic-demo assumptions, not verified current Prayagraj listings, official market data, or professional valuations. The app displays this disclaimer; replace the assumptions with sourced local data before making real-world decisions.
