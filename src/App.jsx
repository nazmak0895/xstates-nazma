import { useState, useEffect } from 'react'
import './App.css'
import axios from 'axios'

function App() {
  const [selectedCountry, setSelectedCountry] = useState('')
  const [selectedState, setSelectedState] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [countries, setCountries] = useState([])
  const [states, setStates] = useState([])
  const [cities, setCities] = useState([])
  const [loadingStates, setLoadingStates] = useState(false)
  const [loadingCities, setLoadingCities] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    axios
      .get('https://location-selector.labs.crio.do/countries')
      .then((res) => {
        console.log('countries loaded', res.data.length)
        setCountries(res.data)
      })
      .catch((err) => {
        console.error(err)
        setError('Failed to load countries')
      })
  }, [])

  useEffect(() => {
    if (!selectedCountry) return

    axios
      .get(
        `https://location-selector.labs.crio.do/country=${encodeURIComponent(
          selectedCountry,
        )}/states`,
      )
      .then((res) => {
        console.log('states for', selectedCountry, res.data.length)
        setStates(res.data)
      })
      .catch((err) => {
        console.error(err)
        setError('Failed to load states')
      })
      .finally(() => setLoadingStates(false))
  }, [selectedCountry])

  useEffect(() => {
    if (!selectedCountry || !selectedState) return

    axios
      .get(
        `https://location-selector.labs.crio.do/country=${encodeURIComponent(
          selectedCountry,
        )}/state=${encodeURIComponent(selectedState)}/cities`,
      )
      .then((res) => {
        console.log('cities for', selectedState, res.data.length)
        setCities(res.data)
      })
      .catch((err) => {
        console.error(err)
        setError('Failed to load cities')
      })
      .finally(() => setLoadingCities(false))
  }, [selectedCountry, selectedState])

  const handleCountryChange = (e) => {
    const v = e.target.value
    console.log('country selected ->', v)
    // reset dependent selections immediately
    setStates([])
    setSelectedState('')
    setCities([])
    setSelectedCity('')
    setError(null)
    setLoadingStates(!!v)
    setSelectedCountry(v)
  }

  const handleStateChange = (e) => {
    const v = e.target.value
    console.log('state selected ->', v)
    // reset dependent selection
    setCities([])
    setSelectedCity('')
    setError(null)
    setLoadingCities(!!v)
    setSelectedState(v)
  }

  const handleCityChange = (e) => {
    console.log('city selected ->', e.target.value)
    setSelectedCity(e.target.value)
  }

  return (
    <div className="location-page">
      <h1>Select Location</h1>

      <div className="location-row">
        <div className="field">
          <select
            id="country-select"
            value={selectedCountry}
            onChange={handleCountryChange}
          >
            <option key="" value="">
              Select Country
            </option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
          {loadingStates && <div className="hint">Loading states...</div>}
        </div>

        <div className="field">
          <select
            id="state-select"
            value={selectedState}
            onChange={handleStateChange}
            disabled={!selectedCountry}
          >
            <option key="" value="">
              Select State
            </option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          {loadingCities && <div className="hint">Loading cities...</div>}
        </div>

        <div className="field">
          <select
            id="city-select"
            value={selectedCity}
            onChange={handleCityChange}
            disabled={!selectedState || cities.length === 0}
          >
            <option key="" value="">
              {selectedState && cities.length === 0 ? 'No cities available' : 'Select City'}
            </option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          {!loadingCities && selectedState && cities.length === 0 && (
            <div className="hint">No cities available for this state.</div>
          )}
        </div>
      </div>

      

      {selectedCountry && selectedState && selectedCity && (
        <p className="selection-text">
          You selected <span className="city-name">{selectedCity}</span>
          <span className="location-detail">, {selectedState}, {selectedCountry}</span>
        </p>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  )
}

export default App
