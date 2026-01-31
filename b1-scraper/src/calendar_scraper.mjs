import { JSDOM } from 'jsdom'
import fetch from 'node-fetch'
import { mainScraper } from './first_scraper.mjs'

/**
 * Fetches and returns the DOM from a given URL.
 * @param {string} url - The URL to fetch.
 * @returns {Promise<JSDOM>} - The DOM of the fetched HTML content.
 */
const readDomFromUrl = async (url) => {
  const res = await fetch(url)
  const htmlpageTags = await res.text()
  return new JSDOM(htmlpageTags)
}

/**
 * Extracts all calendar URLs from the given DOM.
 * @param {JSDOM} dom - The DOM to extract URLs from.
 * @returns {string[]} - List of extracted URLs.
 */
const extractAllCalendarUrls = (dom) => {
  return Array.from(dom.window.document.querySelectorAll('ul li a')).map(
    (link) => link.href
  )
}

/**
 * Fetches available free days from a given URL.
 * @param {string} baseUrl - The base URL.
 * @param {string} relativeUrl - The relative URL to fetch.
 * @returns {Promise<string[]>} - List of free days.
 */
const requestFreeDays = async (baseUrl, relativeUrl) => {
  const url = new URL(relativeUrl, baseUrl)
  const dom = await readDomFromUrl(url.href)
  return scrapeFreeDays(dom)
}

/**
 * Extracts free days from the given DOM.
 * @param {JSDOM} dom - The DOM to extract days from.
 * @returns {string[]} - List of available days.
 */
const scrapeFreeDays = (dom) => {
  const tableElement = dom.window.document.querySelector('table')
  const daysList = Array.from(tableElement.querySelectorAll('thead th')).map(
    (cell) => cell.textContent.trim()
  )
  const okList = Array.from(
    tableElement.querySelector('tbody tr').querySelectorAll('td')
  ).map((cell) => cell.textContent.trim().toLowerCase())

  return daysList.filter((day, index) => okList[index] === 'ok')
}

/**
 * Finds common free days among all friends.
 * @param {string[][]} freeDays - List of free days for each friend.
 * @returns {string[]} - List of common free days.
 */
const compareAndFindCommonFreeDays = (freeDays) => {
  return freeDays.reduce((sharedDays, days) =>
    sharedDays.filter((day) => days.includes(day))
  )
}

/**
 * Main function to scrape the calendar site.
 * @param {string} url - The starting URL.
 * @returns {Promise<string[]>} - Common free days.
 */
const calendarScrapedInformation = async (url) => {
  try {
    const { calendarHref } = await mainScraper(url)
    const calendarDom = await readDomFromUrl(calendarHref)
    const calendarUrls = extractAllCalendarUrls(calendarDom)
    // Fetch free days for each friend
    const allFreeDays = await Promise.all(
      calendarUrls.map((relativeUrl) =>
        requestFreeDays(calendarHref, relativeUrl)
      )
    )
    // Find common available days
    const commonFreeDays = compareAndFindCommonFreeDays(allFreeDays)
    return commonFreeDays
  } catch (error) {
    console.error('An error occurred while scraping the calendar', error.message)
    throw error
  }
}

export { calendarScrapedInformation }
