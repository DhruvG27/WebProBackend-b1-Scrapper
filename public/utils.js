import { JSDOM } from 'jsdom'
import fetch from 'node-fetch';

/**
 * Fetch HTML from a URL and return a parsed document object.
 * @param {string} url URL of the page
 * @param {string} cookie Optional authentication cookie
 * @returns {Document} Parsed HTML document
 */
export async function getDocumentElement (url, cookie = '') {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      Accept: 'text/html',
      cookie
    }
  })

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
      headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      body: new URLSearchParams(data).toString(),
      redirect: 'manual'  // Prevent auto-following redirect
  })
  const cookie = response.headers.get('set-cookie')
  return { response, cookie }
}
