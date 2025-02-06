import { getDocumentElement, postRequestUrlEncoded } from './utils.js';

/**
 * Get available table reservations.
 * @param {string} barUrl Restaurant website URL
 * @returns {Array} List of available reservation slots
 */
export async function getListOfAvailableBarReservations(barUrl) {
    console.log("Fetching bar page:", barUrl);

    const loginPage = await getDocumentElement(barUrl);

    // Debugging: Print fetched HTML
    console.log("BAR PAGE HTML:", loginPage.documentElement.outerHTML);

    const formElement = loginPage.querySelector('form');

    // If no form is found, check if the page is empty or redirected
    if (!formElement) {
        console.error("Error: Login form not found. The website structure may have changed or access is blocked.");
        return [];
    }

    const loginUrl = new URL(formElement.getAttribute('action'), barUrl).href;
    console.log("Attempting login at:", loginUrl);

    // Send login request
    const { response: loginResponse, cookie } = await postRequestUrlEncoded(loginUrl, { username: 'zeke', password: 'coys' });

    if (!cookie) {
        console.error("Error: No session cookie received. Login failed.");
        return [];
    }

    console.log("Received session cookie:", cookie);

    // Follow redirect after login
    const redirectUrl = loginResponse.headers.get('location');
    if (!redirectUrl) {
        console.error("Error: Login did not redirect to the reservation page.");
        return [];
    }

    const bookingPage = await getDocumentElement(new URL(redirectUrl, barUrl).href, cookie);

    console.log("BOOKING PAGE HTML:", bookingPage.documentElement.outerHTML);

    // Extract available reservations
    return Array.from(bookingPage.getElementsByName('group1')).map(option => ({
        day: option.value.slice(0, 3),
        start: parseInt(option.value.slice(3, 5)),
        end: parseInt(option.value.slice(5, 7))
    }));
}
