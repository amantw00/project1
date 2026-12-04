import { useState } from 'react';

function App() {
  // 1. Initialize form state with realistic default values for the sliders
  const [formData, setFormData] = useState({
    annual_salary: 50000, // Friendly user input (e.g., $50,000)
    total_rooms: 2000,
    housing_median_age: 30,
    total_bedrooms: 400,
    population: 1100,
    households: 380,
    latitude: 34.05,
    longitude: -118.24,
    ocean_proximity: '<1H OCEAN'
  });

  // 2. State to manage the prediction results and application status
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 3. Keep form data synchronized when inputs or sliders change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 4. Handle sending the data to the Flask API backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      // AUTOMATIC SCALING: Safely convert the annual salary into the model's scale
      const scaledIncome = parseFloat(formData.annual_salary) / 10000;

      const formattedData = {
        median_income: scaledIncome, // Sent to backend on the correct scale!
        total_rooms: parseFloat(formData.total_rooms),
        housing_median_age: parseFloat(formData.housing_median_age),
        total_bedrooms: parseFloat(formData.total_bedrooms),
        population: parseFloat(formData.population),
        households: parseFloat(formData.households),
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        ocean_proximity: formData.ocean_proximity
      };

      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formattedData),
      });

      const result = await response.json();
      
      if (response.ok) {
        setPrediction(result.predicted_price);
      } else {
        setError(result.error || 'Prediction failed');
      }
    } catch (err) {
      setError('Could not connect to the backend server. Make sure your Flask app is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl border border-gray-100">
        <h1 className="text-3xl font-extrabold text-gray-900 mb-2 text-center tracking-tight">
          California House Price Predictor 🏠
        </h1>
        <p className="text-sm text-gray-500 text-center mb-8">
          Adjust the parameters below to estimate median home values.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Salary Input Box with live auto-scaling visualizer */}
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
            <label className="block text-sm font-semibold text-blue-900">
              Estimated Annual Household Income ($ USD)
            </label>
            <div className="mt-1 relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 sm:text-sm">$</span>
              </div>
              <input
                type="number"
                name="annual_salary"
                value={formData.annual_salary}
                onChange={handleChange}
                required
                className="block w-full pl-7 pr-12 rounded-lg border-gray-300 p-3 bg-white border font-medium text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. 50000"
              />
            </div>
            <p className="text-xs text-blue-700 mt-2">
              💡 Frontend auto-converts this value to the model's internal scale: {(formData.annual_salary / 10000).toFixed(2)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Range Sliders for safer data entry */}
            <div>
              <label className="block text-sm font-medium text-gray-700 flex justify-between">
                <span>Total Rooms</span>
                <span className="font-bold text-indigo-600">{formData.total_rooms}</span>
              </label>
              <input type="range" min="10" max="10000" step="10" name="total_rooms" value={formData.total_rooms} onChange={handleChange} className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 flex justify-between">
                <span>Housing Median Age (Years)</span>
                <span className="font-bold text-indigo-600">{formData.housing_median_age}</span>
              </label>
              <input type="range" min="1" max="52" name="housing_median_age" value={formData.housing_median_age} onChange={handleChange} className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 flex justify-between">
                <span>Total Bedrooms</span>
                <span className="font-bold text-indigo-600">{formData.total_bedrooms}</span>
              </label>
              <input type="range" min="5" max="3000" step="5" name="total_bedrooms" value={formData.total_bedrooms} onChange={handleChange} className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 flex justify-between">
                <span>Block Population</span>
                <span className="font-bold text-indigo-600">{formData.population}</span>
              </label>
              <input type="range" min="10" max="15000" step="10" name="population" value={formData.population} onChange={handleChange} className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 flex justify-between">
                <span>Households</span>
                <span className="font-bold text-indigo-600">{formData.households}</span>
              </label>
              <input type="range" min="5" max="5000" step="5" name="households" value={formData.households} onChange={handleChange} className="mt-2 w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
            </div>

            {/* Structured Select Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Location Type</label>
              <select name="ocean_proximity" value={formData.ocean_proximity} onChange={handleChange} className="mt-2 block w-full rounded-lg border-gray-300 p-2.5 bg-gray-50 border font-medium text-gray-900">
                <option value="&lt;1H OCEAN">Less than 1 Hour to Ocean</option>
                <option value="INLAND">Inland Region</option>
                <option value="NEAR OCEAN">Near Ocean Coast</option>
                <option value="NEAR BAY">Near San Francisco Bay</option>
                <option value="ISLAND">Island Location</option>
              </select>
            </div>

            {/* Numeric input fields for geographic targets */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Latitude coordinate</label>
              <input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} required className="mt-2 block w-full rounded-lg border-gray-300 p-2 bg-white border text-gray-900" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Longitude coordinate</label>
              <input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} required className="mt-2 block w-full rounded-lg border-gray-300 p-2 bg-white border text-gray-900" />
            </div>
          </div>
          
          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-xl font-bold shadow-lg hover:from-blue-700 hover:to-indigo-700 transition duration-200 disabled:opacity-50 mt-6">
            {loading ? 'Consulting Predictive Model...' : 'Calculate Predicted Value'}
          </button>
        </form>

        {/* Prediction Results Banner */}
        {prediction !== null && (
          <div className="mt-8 p-6 bg-emerald-50 border border-green-200 rounded-2xl text-center shadow-inner">
            <p className="text-xs text-emerald-800 font-bold uppercase tracking-wider mb-1">Estimated Median House Value</p>
            <p className="text-4xl font-black text-emerald-600">
              ${prediction.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
            </p>
          </div>
        )}

        {/* Network or System Error Banner */}
        {error && (
          <div className="mt-8 p-4 bg-rose-50 border border-red-200 rounded-xl text-center text-rose-600 font-semibold shadow-sm">
            ❌ {error}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;