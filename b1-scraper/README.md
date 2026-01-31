# B1 Scraper

## Overview
This B1-Scraper application automates scheduling a movie and dinner outing for three friends by scraping three different websites:
1. **Calendar** - Determines when all three friends are available.
2. **Cinema** - Fetches movie showtimes for available days.
3. **Restaurant** - Logs in, checks table availability, and finds a suitable dining time after the movie.

The application processes the information and provides recommendations for the best movie-dinner combination.

---

## Installation
### **Prerequisites**
- Node.js (>=16.x recommended)

### **Setup**
Clone the repository and install dependencies:
```sh
git clone <git@gitlab.lnu.se:1dv528/student/mt223im/b1-scraper.git>
cd <b1-scraper>
npm install
```

---

## Usage
### **Starting the Application**
Run the script with a starting URL:
```sh
npm start https://courselab.lnu.se/scraper-site-1
```
For an another server:
```sh
npm start https://courselab.lnu.se/scraper-site-2
```

### **Expected Output Format of the first URL**
```sh
Scraping links...OK
Scraping available days...OK
Scraping showtimes...OK
Scraping possible reservations...OK

Recommendations
===============
* On Friday the movie "Keep Your Seats, Please" starts at 16:00 and there is a free table between 18:00-20:00.
* On Friday the movie "A Day at the Races" starts at 16:00 and there is a free table between 18:00-20:00.
```

---

## Configuration
- The **starting URL** is passed as an argument during execution.
- The script dynamically extracts links from the given start page, ensuring adaptability.
- Credentials for the restaurant login are pre-set in `restaurant_scrapper.mjs`:
  ```js
  const loginCredentials = new URLSearchParams({
      username: 'zeke',
      password: 'coys'
  });
  ```

---

## Code Structure
### **Main Execution File**
- `index.js`: Controls the flow, invokes scrapers, and formats output.

### **Modules**
- `calendar_scraper.mjs`: Finds common available days.
- `cinema_scraper.mjs`: Fetches movie showtimes for available days.
- `restaurant_scrapper.mjs`: Handles login and retrieves restaurant bookings.
- `first_scraper.mjs`: Extracts initial links dynamically.

---

