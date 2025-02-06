import { getDocumentElement, postRequestUrlEncoded } from './utils.js'

/**
 * Get available table reservations.
 * @param {string} barUrl Restaurant website URL
 * @returns {Array} List of available reservation slots
 */
export async function getListOfAvailableBarReservations (barUrl) {
  const loginPage = await getDocumentElement(barUrl)
  const loginUrl = barUrl + loginPage.querySelector('form').getAttribute('action').replace('./', '')

  const loginResponse = await postRequestUrlEncoded(loginUrl, { username: 'zeke', password: 'coys' })
  const cookie = loginResponse.headers.get('set-cookie')
  const bookingPage = await getDocumentElement(barUrl + loginResponse.headers.get('location'), cookie)

  return Array.from(bookingPage.getElementsByName('group1')).map(option => ({
    day: option.value.slice(0, 3),
    start: parseInt(option.value.slice(3, 5)),
    end: parseInt(option.value.slice(5, 7))
  }))
}
