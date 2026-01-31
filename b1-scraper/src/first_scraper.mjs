import fetch from 'node-fetch'
import jsdom from 'jsdom'
const { JSDOM } = jsdom

/**
 * Scrapes the main page to extract links to calendar, cinema, and restaurant sites.
 * @param {string} startUrl - The starting URL.
 * @returns {Promise<object>} - Extracted links for calendar, cinema, and restaurant.
 */
const mainScraper = async (startUrl) => {
  try {
    const response = await fetch(startUrl)
    const html = await response.text()
    const dom = new JSDOM(html)
    const document = dom.window.document
    // Extract all links from the page
    const links = Array.from(document.querySelectorAll('ol li a')).map(
      (linkElement) => {
        const href = linkElement.getAttribute('href')
        return {
          href,
          text: linkElement.textContent.trim().toLowerCase()
        }
      }
    )
    // Find specific links for each section
    const calendarHref = getCalendarHref(links)
    const cinemaHref = getCinemaHref(links)
    const restaurantHref = getRestaurantHref(links)

    if (!calendarHref || !cinemaHref || !restaurantHref) {
      throw new Error('Required link(s) not found in the extracted links')
    }

    return {
      calendarHref: calendarHref.href,
      cinemaHref: cinemaHref.href,
      restaurantHref: restaurantHref.href
    }
  } catch (error) {
    console.error('error while Scraping: ', error)
    throw error
  }
}

/**
 * Finds the calendar link from the extracted list.
 * @param {object[]} links - List of extracted links.
 * @returns {object} - The calendar link object.
 */
const getCalendarHref = (links) => {
  return links[0]
}

/**
 * Finds the cinema link from the extracted list.
 * @param {object[]} links - List of extracted links.
 * @returns {object} - The cinema link object.
 */
const getCinemaHref = (links) => {
  return links[1]
}

/**
 * Finds the restaurant link from the extracted list.
 * @param {object[]} links - List of extracted links.
 * @returns {object} - The restaurant link object.
 */
const getRestaurantHref = (links) => {
  return links[2]
}

export { mainScraper }

