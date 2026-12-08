import { useState, useEffect } from 'react'
import axios from 'axios'

const baseUrl = 'https://studies.cs.helsinki.fi/restcountries/api'
const weatherUrl = 'https://api.openweathermap.org/data/2.5/weather'
const weatherKey = import.meta.env.VITE_WEATHER_KEY

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    if (!capital || !weatherKey) {
      return
    }
    axios
      .get(weatherUrl, {
        params: { q: capital, appid: weatherKey, units: 'metric' }
      })
      .then(response => setWeather(response.data))
      .catch(() => setWeather(null))
  }, [capital])

  if (!weather) {
    return null
  }

  const icon = weather.weather[0].icon
  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      <img
        src={`https://openweathermap.org/img/wn/${icon}@2x.png`}
        alt={weather.weather[0].description}
      />
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

const Country = ({ country }) => (
  <div>
    <h2>{country.name.common}</h2>
    <p>capital {country.capital && country.capital[0]}</p>
    <p>area {country.area}</p>
    <h3>languages:</h3>
    <ul>
      {Object.values(country.languages || {}).map(language => (
        <li key={language}>{language}</li>
      ))}
    </ul>
    <img
      src={country.flags.png}
      alt={country.flags.alt || `flag of ${country.name.common}`}
      width="150"
    />
    <Weather capital={country.capital && country.capital[0]} />
  </div>
)

const App = () => {
  const [query, setQuery] = useState('')
  const [countries, setCountries] = useState([])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios.get(`${baseUrl}/all`).then(response => {
      setCountries(response.data)
    })
  }, [])

  const matches = query
    ? countries.filter(country =>
        country.name.common.toLowerCase().includes(query.toLowerCase())
      )
    : []

  const handleQueryChange = event => {
    setQuery(event.target.value)
    setSelected(null)
  }

  let content = null
  if (selected) {
    content = <Country country={selected} />
  } else if (matches.length > 10) {
    content = <p>Too many matches, specify another filter</p>
  } else if (matches.length > 1) {
    content = (
      <div>
        {matches.map(country => (
          <p key={country.cca3}>
            {country.name.common}{' '}
            <button onClick={() => setSelected(country)}>show</button>
          </p>
        ))}
      </div>
    )
  } else if (matches.length === 1) {
    content = <Country country={matches[0]} />
  }

  return (
    <div>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {content}
    </div>
  )
}

export default App
