import fetch from 'node-fetch'
import { JSDOM } from 'jsdom'
import { mainScraper } from './first_scraper.mjs'

/**
 * Performs login to the restaurant website.
 * @param {string} loginUrl - The login URL.
 * @param {URLSearchParams} credentials - The login credentials.
 * @returns {Promise<object>} - Redirect URL and cookies if successful.
 */
const restaurantLogin = async (loginUrl, credentials) => {
  const loginResponse = await fetch(loginUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: credentials,
    redirect: 'manual'
  })

  if (loginResponse.status === 302) {
    const redirectUrl = loginResponse.headers.get('location')
    return {
      redirectUrl,
      cookies: loginResponse.headers.get('set-cookie')
    }
  } else if (!loginResponse.ok) {
    throw new Error(`Login failed: ${loginResponse.statusText}`)
  } else {
    return {
      cookies: loginResponse.headers.get('set-cookie')
    }
  }
}

/**
 * Extracts available booking slots from the given HTML content.
 * @param {string} htmlContent - The HTML content to parse.
 * @returns {object[]} - List of available booking slots.
 */
const scrapeAvailableSlots = (htmlContent) => {
  const dom = new JSDOM(htmlContent)
  const weekDayMap = {
    fri: 'Friday',
    sat: 'Saturday',
    sun: 'Sunday'
  }
  const availableSlots = []
  const reservationOptions = dom.window.document.querySelectorAll(
    'input[type="radio"]'
  )

  reservationOptions.forEach((option) => {
    const slotValue = option.value
    const dayCode = slotValue.substring(0, 3) // Extracts 'fri', 'sat', 'sun'
    const timeSlot = slotValue.substring(3) // Extracts time

    if (
      option.value !== '' &&
      option.parentNode.textContent.trim().toLowerCase().includes('free')
    ) {
      const fullDayName = weekDayMap[dayCode]
      const formattedTimeSlot = `${timeSlot.substring(
        0,
        2
      )}-${timeSlot.substring(2)}`
      availableSlots.push({
        day: fullDayName,
        time: formattedTimeSlot
      })
    }
  })

  return availableSlots
}

/**
 * Main function to scrape the restaurant booking site.
 * @param {string} url - The starting URL.
 * @param {string[]} commonFreeDays - List of common free days.
 * @returns {Promise<object[]>} - Available booking slots on free days.
 */
const restaurantScrapedInformation = async (url, commonFreeDays) => {
  try {
    const { restaurantHref } = await mainScraper(url)
    if (!restaurantHref) {
      throw new Error('Restaurant link not found in the extracted links')
    }

    const loginUrl = `${restaurantHref}login`
    const loginCredentials = new URLSearchParams({
      username: 'zeke',
      password: 'coys'
    })

    const { redirectUrl, cookies } = await restaurantLogin(
      loginUrl,
      loginCredentials
    )

    if (redirectUrl) {
      await fetch(redirectUrl, {
        headers: {
          Cookie: cookies
        },
        redirect: 'manual'
      })
    }

    const bookingResponse = await fetch(`${restaurantHref}login/booking`, {
      headers: {
        Cookie: cookies
      }
    })
    if (!bookingResponse.ok) {
      throw new Error(
        `Failed to navigate to booking page: ${bookingResponse.statusText}`
      )
    }

    const bookingHtml = await bookingResponse.text()
    const availableSlots = scrapeAvailableSlots(bookingHtml)
    // Filter available slots to match common free days
    const filteredSlots = availableSlots.filter((slot) =>
      commonFreeDays.includes(slot.day)
    )
    return filteredSlots
  } catch (error) {
    console.error('An error occurred while scraping the restaurant:', error.message)
  }
}

export { restaurantScrapedInformation }
