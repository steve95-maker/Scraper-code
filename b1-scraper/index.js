import { calendarScrapedInformation } from './src/calendar_scraper.mjs'
import { cinemaScrapedInformation } from './src/cinema_scraper.mjs'
import { restaurantScrapedInformation } from './src/restaurant_scraper.mjs'

const args = process.argv.slice(2)
if (args.length === 0) {
  console.error('ERROR: please provide url after command : npm start')
  process.exit(1)
}

const startUrlForScraping = args[0]
if (!startUrlForScraping.startsWith('https://')) {
  console.error('ERROR: url must start with https.')
  process.exit(1)
}

const runSraper = async () => {
  try {
    const commonFreeDays = await calendarScrapedInformation(startUrlForScraping)
    console.log('\x1b[34mScraping\x1b[0m Links...\x1b[35mOK\x1b[0m')
    console.log('\x1b[34mScraping\x1b[0m Available days...\x1b[35mOK\x1b[0m')
    let moviesData, restaurantData
    if (commonFreeDays && commonFreeDays.length > 0) {
      moviesData = await cinemaScrapedInformation(startUrlForScraping, commonFreeDays)
      console.log('\x1b[34mScraping\x1b[0m Show times...\x1b[35mOK\x1b[0m')
      restaurantData = await restaurantScrapedInformation(startUrlForScraping, commonFreeDays)
      console.log('\x1b[34mScraping\x1b[0m Possible reservations...\x1b[35mOK\x1b[0m')
      generateRecommendations(moviesData, restaurantData)
    } else {
      console.log('No common free days for both cinema and restaurant.')
    }
  } catch (error) {
    console.error('Error:', error.message)
  }
}

const generateRecommendations = (moviesData, restaurantData) => {
  console.log('\n\x1b[34mRecommendations\n===============\x1b[0m')
  moviesData.forEach((movie) => {
    movie.days.forEach((day) => {
      day.times.forEach((time) => {
        const movieEndTime = addTwoHoursToFilmStart(time)
        const formatTime = (time) => {
          return time.includes(":") ? time : `${time}:00` // Ensures time always has :00
        }

        if (restaurantData.length > 0) {
          for (let i = 0; i < 3; i++) {
            const restaurantStartTime = formatTime(restaurantData[i].time.split('-')[0])
            const restaurantEndTime = formatTime(restaurantData[i].time.split('-')[1])
            if (movieEndTime === restaurantData[i].time.substring(0, 2)) {
              console.log(
                `* \x1b[34mOn \x1b[34m${day.day}\x1b[0m the movie "\x1b[33m${movie.movie}\x1b[0m" starts at \x1b[35m${time}\x1b[0m and there is a free table between \x1b[35m${restaurantStartTime}-${restaurantEndTime}.\x1b[0m`
              )
            }
          }
        }
      })
    })
  })
}

const addTwoHoursToFilmStart = (movieStartTime) => {
  let restaurantTime = parseInt(movieStartTime.substring(0, 2))
  restaurantTime = restaurantTime + 2
  return restaurantTime.toString()
}

runSraper()
