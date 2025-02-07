import { getListOfAvailableBarReservations } from './bar.js'
import { getListOfAvailableDays } from './calendar.js'
import { getListOfSuitableScreenings } from './cinema.js'
import { getDocumentElement, postRequestUrlEncoded } from './utils.js'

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
      console.log(`* On ${schedule.day}, the movie "${schedule.movie}" starts at ${schedule.movieStart}:00 and there is a free table between ${schedule.reservationStart}:00-${schedule.reservationEnd}:00.`)
    })
  }
}

/**
 * Finds suitable schedules where friends can watch a movie and dine afterward.
 * @param {Array} availableBarTimes List of available restaurant reservations.
 * @param {Array} suitableScreenings List of movie screenings.
 * @returns {Array} Matching schedules.
 */
function getSuitableSchedules (availableBarTimes, suitableScreenings, availableDays) {
  const schedules = [] 

  // console.log('Debugging: Checking available schedules...')  // Temporary debug log

  if (!availableDays.includes(true)) {
    console.log("No common available days. Friends cannot meet.")
    return[]
  }  

  for (const screening of suitableScreenings) {

    const movieEndTime = parseInt(screening.time) + 2  // Assume movies last 2 hours
    console.log(`Checking movie "${screening.movie}" on ${screening.day} ending at ${movieEndTime}:00`) 

    for (const reservation of availableBarTimes) {
      console.log(`* On ${screening.day}, the movie "${screening.movie}" starts at ${parseInt(screening.time)}:00 and there is a free table between ${reservation.start}:00-${reservation.end}:00.`)
      if (!schedules.some(s => s.day === screening.day && s.movie === screening.movie && s.movieStart === screening.time && s.reservationStart === reservation.start)) {
        schedules.push({
            day: screening.day,
            movie: screening.movie,
            movieStart: screening.time,
            reservationStart: reservation.start,
            reservationEnd: reservation.end
        })
      }
      if (reservation.day.toLowerCase() === screening.day.toLowerCase() && reservation.start >= movieEndTime) {
        schedules.push({
          day: screening.day,
          movie: screening.movie,
          movieStart: screening.time,
          reservationStart: reservation.start,
          reservationEnd: reservation.end
        }) 
      }
    }
  }

  // console.log(`Debugging: Found ${schedules.length} suitable schedules.`)  // Temporary debug log
  return schedules 
}

// Read start URL from command-line argument
const homeUrl = process.argv[2]

if (!homeUrl) {
  console.error('Usage: npm start <start-url>')
  process.exit(1)
}

getFriendsSchedule(homeUrl)
