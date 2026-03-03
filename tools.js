export async function getCurrentWeather({ location }) {
    try {
        const weatherUrl = new URL("https://apis.scrimba.com/openweathermap/data/2.5/weather")
        weatherUrl.searchParams.append("q", location)
        weatherUrl.searchParams.append("units", "imperial")
        const res  = await fetch(weatherUrl)
        const data = await res.json()
        return JSON.stringify(data)
    } catch (err) {
        console.error(err.message)
        return JSON.stringify({ error: err.message })
    }
}

export async function getLocation() {
    try {
        const response = await fetch("https://ipapi.co/json/")
        const data     = await response.json()
        return JSON.stringify(data)
    } catch (err) {
        console.error(err.message)
        return JSON.stringify({ error: err.message })
    }
}