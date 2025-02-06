import { getDocumentElement, postRequestUrlEncoded } from './utils.js'

/**
 * Get available table reservations.
 * @param {string} barUrl Restaurant website URL
 * @returns {Array} List of available reservation slots
 */
export async function getListOfAvailableBarReservations (barUrl) {
  const loginPage = await getDocumentElement(barUrl)

  // Debugging: Log the page content
  console.log('BAR PAGE HTML:', loginPage.documentElement.outerHTML)

  const formElement = loginPage.querySelector('form')

  // Debugging: If form is missing, print error and return empty array
  if (!formElement) {
    console.error('Error: Login form not found on the bar page. The page structure may have changed.')
    return []
  }

  const loginUrl = new URL(formElement.getAttribute('action'), barUrl).href

  console.log('Attempting login at:', loginUrl)

  const loginResponse = await postRequestUrlEncoded(loginUrl, { username: 'zeke', password: 'coys' })

  if (!loginResponse.headers.get('set-cookie')) {
    console.error('Error: No session cookie received. Login failed.')
    return []
  }

  const cookie = loginResponse.headers.get('set-cookie')

  const redirectUrl = loginResponse.headers.get('location')
  if (!redirectUrl) {
    console.error('Error: Login did not redirect to reservation page.')
    return []
  }

  const bookingPage = await getDocumentElement(new URL(redirectUrl, barUrl).href, cookie)

  console.log('BOOKING PAGE HTML:', bookingPage.documentElement.outerHTML)

  return Array.from(bookingPage.getElementsByName('group1')).map(option => ({
    day: option.value.slice(0, 3),
    start: parseInt(option.value.slice(3, 5)),
    end: parseInt(option.value.slice(5, 7))
  }))
}
