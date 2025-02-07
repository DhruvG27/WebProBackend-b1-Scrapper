import { getListOfAvailableBarReservations } from './bar.js'
import { getListOfAvailableDays } from './calendar.js'
import { getListOfSuitableScreenings } from './cinema.js'
import { getDocumentElement } from './utils.js'

/**
 * Main function to find the best schedule for the friends.
 * @param {string} homeUrl Starting URL for scraping
 */
async function getFriendsSchedule (homeUrl) {
  // Fetch homepage
  const homePageDoc = await getDocumentElement(homeUrl)
  console.log('Scraping links...OK')

  // Get calendar URL
  const calendarsUrl = new URL(
    homePageDoc.querySelector('body > ol > li:nth-child(1) > a').getAttribute('href'),
    homeUrl
  ).href
  const availableDays = await getListOfAvailableDays(calendarsUrl)
  console.log('Scraping available days...OK')

  // Check if all friends are unavailable
  if (!availableDays.includes(true)) {
    console.log("The friends can't hang out this weekend.")
    return
  }
  // console.log('Scraping available days...OK')

  // Get cinema URL
  const cinemaUrl = new URL(
    homePageDoc.querySelector('body > ol > li:nth-child(2) > a').getAttribute('href'),
    homeUrl
  ).href
  const suitableScreenings = await getListOfSuitableScreenings(cinemaUrl, availableDays)
  console.log('Scraping showtimes...OK')

  // Get bar (restaurant) URL
  const barUrl = new URL(
    homePageDoc.querySelector('body > ol > li:nth-child(3) > a').getAttribute('href'),
    homeUrl
  ).href
  // console.log('Resolved bar URL:', barUrl)
  const availableBarTimes = await getListOfAvailableBarReservations(barUrl)
  console.log('Scraping possible reservations...OK')

  // Find matching schedules
  const suitableSchedules = getSuitableSchedules(availableBarTimes, suitableScreenings, availableDays)

  // Display results
  console.log('\nRecommendations\n===============')
  if (suitableSchedules.length === 0) {
    console.log('No suitable options available.')
  } else {
    suitableSchedules.forEach(schedule => {
    // Format movie start time: if schedule.movieStart is a string that contains seconds, trim them.
      const timeParts = schedule.movieStart.toString().split(':')
      const formattedTime = timeParts.length >= 2 ? `${timeParts[0]}:${timeParts[1]}` : `${schedule.movieStart}:00`

      console.log(`* On ${schedule.day} the movie "${schedule.movie}" starts at ${formattedTime} and there is a free table between ${schedule.reservationStart}:00-${schedule.reservationEnd}:00.`)
    })
  }
}

/**
 * Finds suitable schedules where friends can watch a movie and dine afterward.
 * @param {Array} availableBarTimes List of available restaurant reservations.
 * @param {Array} suitableScreenings List of movie screenings.
 * @param {Array<boolean>} availableDays Boolean array indicating if all friends are available.
 * @returns {Array} Matching schedules.
 */
function getSuitableSchedules (availableBarTimes, suitableScreenings, availableDays) {
  const schedules = []

  // Loop through each screening and select the first valid reservation
  for (const screening of suitableScreenings) {
    const screeningStart = parseInt(screening.time)
    const movieEndTime = screeningStart + 2 // Assume movies last 2 hours

    // Convert full day (e.g., "Friday") to a three-letter lowercase abbreviation ("fri")
    const screeningAbbr = screening.day.slice(0, 3).toLowerCase()

    // Filter reservations that are on the same day and start at or after the movie has ended
    const validReservations = availableBarTimes.filter(reservation =>
      reservation.day.toLowerCase() === screeningAbbr && reservation.start >= movieEndTime
    )

    if (validReservations.length > 0) {
      // Choose the reservation with the earliest start time
      validReservations.sort((a, b) => a.start - b.start)
      const chosen = validReservations[0]

      schedules.push({
        day: screening.day,
        movie: screening.movie,
        movieStart: screening.time,
        reservationStart: chosen.start,
        reservationEnd: chosen.end
      })
    }
  }

  return schedules
}

// Read start URL from command-line argument
const homeUrl = process.argv[2]

if (!homeUrl) {
  console.error('Usage: npm start <start-url>')
  process.exit(1)
}

getFriendsSchedule(homeUrl)
