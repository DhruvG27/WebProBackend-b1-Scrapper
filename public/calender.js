import { getDocumentElement } from './utils.js'

/**
 * Get available days where all friends are free.
 * @param {string} calendarUrl URL of the calendar page
 * @returns {Array} Boolean list for Friday, Saturday, and Sunday
 */
export async function getListOfAvailableDays (calendarUrl) {
  const availableDays = [true, true, true]
  const calendarPage = await getDocumentElement(calendarUrl)

  const allCalendarLinks = calendarPage.querySelectorAll('body > div > div > ul > li > a')

  // Fetch individual availability
  const peopleAvailability = []
  for (const link of allCalendarLinks) {
    const personCalendarUrl = calendarUrl + link.getAttribute('href').replace('./', '')
    peopleAvailability.push(await getPersonAvailability(personCalendarUrl))
  }

  // Find common available days
  for (const personDays of peopleAvailability) {
    for (let i = 0; i < 3; i++) {
      if (!personDays[i]) {
        availableDays[i] = false
      }
    }
  }

  return availableDays
}

/**
 * Fetch an individual's available days from their calendar.
 * @param {string} personCalendarUrl URL to the person's calendar
 * @returns {Array} Boolean list [Friday, Saturday, Sunday]
 */
async function getPersonAvailability (personCalendarUrl) {
  const calendarPage = await getDocumentElement(personCalendarUrl)
  return Array.from(calendarPage.querySelectorAll('body > table > tbody > tr > td'))
    .map(cell => cell.textContent.toLowerCase() === 'ok')
}
