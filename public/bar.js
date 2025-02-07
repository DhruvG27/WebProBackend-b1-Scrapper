import { getDocumentElement, postRequestUrlEncoded } from './utils.js' 

/**
 * Get available table reservations.
 * @param {string} barUrl Restaurant website URL
 * @returns {Array} List of available reservation slots
 */
export async function getListOfAvailableBarReservations(barUrl) {
    // console.log("Fetching bar page:", barUrl) 

    const loginPage = await getDocumentElement(barUrl) 
    // console.log("BAR PAGE HTML:", loginPage.documentElement.outerHTML) 

    const formElement = loginPage.querySelector('form') 
    if (!formElement) {
        console.error("Error: Login form not found. The website structure may have changed or access is blocked.") 
        return [] 
    }

    const loginUrl = new URL(formElement.getAttribute('action'), barUrl).href 
    // console.log("Attempting login at:", loginUrl) 

    const { response: loginResponse, cookie } = await postRequestUrlEncoded(loginUrl, { username: 'zeke', password: 'coys' }) 

    if (!cookie) {
        console.error("Error: No session cookie received. Login failed.") 
        return [] 
    }

    // console.log("Received session cookie:", cookie) 

    const redirectUrl = loginResponse.headers.get('location') 
    if (!redirectUrl) {
        console.error("Error: Login did not redirect to the reservation page.") 
        return [] 
    }

    const bookingPage = await getDocumentElement(new URL(redirectUrl, barUrl).href, cookie)
    // console.log("BOOKING PAGE HTML:", bookingPage.documentElement.outerHTML)

    // Extract available reservations
    const reservationElements = bookingPage.querySelectorAll("input[name='group1']")
    
    // Debugging: Log all found reservations
    // console.log("Extracted reservation options:") 
    // reservationElements.forEach(option => console.log(`- ${option.value}`))

    const reservations = Array.from(reservationElements).map(option => ({
        day: option.value.slice(0, 3),
        start: parseInt(option.value.slice(3, 5)),
        end: parseInt(option.value.slice(5, 7))
    })) 

    // Debugging: If reservations are empty, print warning
    if (reservations.length === 0) {
        console.warn("Warning: No reservations found! Check if the HTML structure has changed.") 
    }

    return reservations 
}
