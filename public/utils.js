import { JSDOM } from 'jsdom'

/**
 * Fetch HTML from a URL and return a parsed document object.
 * @param {string} url URL of the page
 * @param {string} cookie Optional authentication cookie
 * @returns {Document} Parsed HTML document
 */
export async function getDocumentElement (url, cookie = '') {
  const response = await fetch(url, { headers: { cookie } })
  const text = await response.text()
  return new JSDOM(text).window.document
}

/**
 * Fetch JSON from a URL.
 * @param {string} url The URL to fetch JSON from
 * @returns {object} Parsed JSON object
 */
export async function getJsonFromUrl (url) {
  const response = await fetch(url)
  return await response.json()
}

/**
 * Send a POST request with form-encoded data.
 * @param {string} url URL to send request to
 * @param {object} data Key-value pair data to send
 * @returns {Response} Response object
 */
export async function postRequestUrlEncoded (url, data) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(data).toString(),
    redirect: 'manual'
  })
  return response
}
