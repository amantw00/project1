import { useState } from 'react';

const initialForm = {
  locality: 'Civil Lines',
  property_type: 'Apartment',
  area_sqft: 1200,
  bedrooms: 2,
  bathrooms: 2,
  age_years: 5,
  furnishing: 'Semi-furnished',
};

const localities = [
  'Civil Lines', 'Naini', 'Jhunsi', 'Kareli',
  'Allahpur', 'Lukerganj', 'Dhoomanganj', 'Phaphamau',
];

function App() {
  const [formData, setFormData] = useState(initialForm);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: ['area_sqft', 'bedrooms', 'bathrooms', 'age_years'].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setPrediction(null);
    try {
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Prediction failed.');
      setPrediction(result.predicted_price);
    } catch (requestError) {
      setError(requestError.message || 'Could not connect. Check that the Flask backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = 'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100';
  const labelClass = 'block text-sm font-semibold text-slate-700';

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 text-center text-white">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-400/15 text-3xl">⌂</div>
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-300">Prayagraj · Property estimate</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">Find your home’s estimated value</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">Explore a demo estimate using property details and eight Prayagraj localities.</p>
        </header>

        <section className="rounded-3xl border border-white/50 bg-white p-6 shadow-2xl shadow-black/25 sm:p-9">
          <form onSubmit={handleSubmit} className="space-y-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="locality">Locality</label>
                <select id="locality" name="locality" value={formData.locality} onChange={handleChange} className={fieldClass}>
                  {localities.map((locality) => <option key={locality} value={locality}>{locality}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="property_type">Property type</label>
                <select id="property_type" name="property_type" value={formData.property_type} onChange={handleChange} className={fieldClass}>
                  <option>Apartment</option><option>Independent house</option><option>Villa</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="area_sqft">Built-up area (sq ft)</label>
                <input id="area_sqft" name="area_sqft" type="number" min="300" max="10000" step="50" required value={formData.area_sqft} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="furnishing">Furnishing</label>
                <select id="furnishing" name="furnishing" value={formData.furnishing} onChange={handleChange} className={fieldClass}>
                  <option>Unfurnished</option><option>Semi-furnished</option><option>Furnished</option>
                </select>
              </div>
              <div>
                <label className={labelClass} htmlFor="bedrooms">Bedrooms</label>
                <input id="bedrooms" name="bedrooms" type="number" min="1" max="10" required value={formData.bedrooms} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="bathrooms">Bathrooms</label>
                <input id="bathrooms" name="bathrooms" type="number" min="1" max="10" required value={formData.bathrooms} onChange={handleChange} className={fieldClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="age_years">Property age (years)</label>
                <input id="age_years" name="age_years" type="number" min="0" max="100" required value={formData.age_years} onChange={handleChange} className={fieldClass} />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full rounded-xl bg-teal-600 px-6 py-4 font-bold text-white shadow-lg shadow-teal-900/20 transition hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60">
              {loading ? 'Estimating…' : 'Estimate property price'}
            </button>
          </form>

          {prediction !== null && (
            <div role="status" className="mt-7 rounded-2xl border border-teal-200 bg-teal-50 p-6 text-center">
              <p className="text-sm font-bold uppercase tracking-wider text-teal-800">Synthetic demo estimate</p>
              <p className="mt-2 text-4xl font-black text-teal-700 sm:text-5xl">
                {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(prediction)}
              </p>
              <p className="mt-3 text-sm text-teal-900">Illustrative only—check current local listings before making decisions.</p>
            </div>
          )}
          {error && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-center font-medium text-rose-700">{error}</p>}
        </section>

        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-slate-400">
          Academic demonstration only. The training listings and locality price assumptions are synthetic, not current verified Prayagraj market data or professional valuations.
        </p>
      </div>
    </main>
  );
}

export default App;
