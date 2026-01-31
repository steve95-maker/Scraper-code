import fetch from 'node-fetch'
import { JSDOM } from 'jsdom'
import { mainScraper } from './first_scraper.mjs'

/**
 * Fetches HTML content from a given URL.
 * @param {string} destinationUrl - The URL to fetch.
 * @returns {Promise<string>} - The fetched HTML content as a string.
 */
const getHtmlContent = async (destinationUrl) => {
  const response = await fetch(destinationUrl)
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  return await response.text()
}

/**
 * Extracts options from a dropdown menu in the given HTML content.
 * @param {string} url - The URL to fetch options from.
 * @param {string} selector - The CSS selector for the dropdown.
 * @returns {Promise<object[]>} - List of extracted options.
 */
const scrapeOptions = async (url, selector) => {
  const htmlContent = await getHtmlContent(url)
  const dom = new JSDOM(htmlContent)
  const options = Array.from(dom.window.document.querySelectorAll(selector))
  return options
    .filter(
      (option) =>
        option.value && option.textContent.trim() !== '--- Pick a Movie ---'
    )
    .map((option) => ({
      text: option.textContent.trim(),
      value: option.value
    }))
}

/**
 * Fetches available movie showtimes based on available days and movies.
 * @param {string} baseUrl - The base URL of the cinema site.
 * @param {object[]} days - List of available days.
 * @param {object[]} movies - List of movies.
 * @returns {Promise<object[]>} - List of movies with available showtimes.
 */
const requestMovieShowtimes = async (baseUrl, days, movies) => {
  const showtimes = []
  for (const movie of movies) {
    const movieShowtimes = {
      movie: movie.text,
      days: []
    }
    for (const day of days) {
      const response = await fetch(
        `${baseUrl}/check?day=${day.value}&movie=${movie.value}`
      )
      const data = await response.json()
      // Extract available showtimes only
      const availableTimes = data
        .filter((item) => item.status === 1) // Only available shows
        .map((item) => item.time)
      if (availableTimes.length > 0) {
        movieShowtimes.days.push({
          day: day.text,
          times: availableTimes
        })
      }
    }
    if (movieShowtimes.days.length > 0) {
      showtimes.push(movieShowtimes)
    }
  }
  return showtimes
}

/**
 * Main function to scrape cinema showtimes.
 * @param {string} startUrl - The starting URL.
 * @param {string[]} commonFreeDays - List of common free days.
 * @returns {Promise<object[]>} - Movies available on free days.
 */
const cinemaScrapedInformation = async (startUrl, commonFreeDays) => {
  try {
    const { cinemaHref } = await mainScraper(startUrl)
    if (!cinemaHref) {
      throw new Error('Cinema link not found in the extracted links')
    }
    // Extract available days and movies
    const dayOptions = await scrapeOptions(cinemaHref, '#day option')
    const movieOptions = await scrapeOptions(cinemaHref, '#movie option')
    // Filter only the days the friends are available
    const filteredDayOptions = dayOptions.filter((day) =>
      commonFreeDays.includes(day.text)
    )
    // Get showtimes for the available days
    const showtimes = await requestMovieShowtimes(
      cinemaHref,
      filteredDayOptions,
      movieOptions
    )
    return showtimes
  } catch (error) {
    console.error('An error occurred while scraping the cinema: ', error.message)
  }
}

export { cinemaScrapedInformation }
