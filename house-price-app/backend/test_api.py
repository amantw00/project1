import requests

# 1. The local address where our Flask server is listening
url = "http://localhost:5000/predict"

# 2. Fake house data matching what your model expects
# Note: Since I don't know your exact column names, this is a placeholder.
# If your model used features like 'median_income' or 'total_rooms', 
# we need to pass them exactly as they were named in the dataset.
sample_house_data = {
    "median_income": 3.5,
    "total_rooms": 5,
    "housing_median_age": 20,
    "total_bedrooms": 3,
    "population": 1200,
    "households": 350,
    "latitude": 34.05,
    "longitude": -118.24,
    "ocean_proximity": "<1H OCEAN"
}

# 3. Send the data to the Flask server as a POST request
print("Sending data to server...")
response = requests.post(url, json=sample_house_data)

# 4. Print the answer sent back by the server
print("Server Response:")
print(response.json())