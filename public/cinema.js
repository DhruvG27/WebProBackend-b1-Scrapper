import { getDocumentElement, getJsonFromUrl } from './utils.js'

/**
 * Get available movie screenings.
 * @param {string} cinemaUrl Cinema website URL
 * @param {Array} availableDays Boolean list [Fri, Sat, Sun]
 * @returns {Array} List of available movie screenings
 */
export async function getListOfSuitableScreenings (cinemaUrl, availableDays) {
  const cinemaPage = await getDocumentElement(cinemaUrl)
  const days = Array.from(cinemaPage.querySelectorAll('#day > option')).map(option => ({
    name: option.textContent,
    id: option.getAttribute('value')
  }))
  const movies = Array.from(cinemaPage.querySelectorAll('#movie > option')).map(option => ({
    name: option.textContent,
    id: option.getAttribute('value')
  }))

  const availableScreenings = []

  for (const day of days) {
    if (!availableDays[["Friday", "Saturday", "Sunday"].indexOf(day.name)]) continue
    
    for (const movie of movies) {
      const url = `${cinemaUrl}/check?day=${day.id}&movie=${movie.id}`
      const screenings = await getJsonFromUrl(url)
      screenings.forEach(show => {
        if (show.status === 1) {
          availableScreenings.push({ day: day.name, movie: movie.name, time: show.time })
        }
      })
    }
  }

  return availableScreenings
}
