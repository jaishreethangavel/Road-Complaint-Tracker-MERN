# Road Complaint Tracker (MERN)

A full-stack web app where citizens report road problems (potholes, broken streetlights, drainage issues) by marking the exact location on a map, and an admin tracks each complaint until it is resolved.


## Problem it solves

Road damage is often reported by phone or on paper, with no exact location and no way to see progress. This app gives citizens one place to report a problem with a map pin, and gives the admin a simple list to update the status (open, in-progress, resolved).

## Features

- Report a complaint with title, description, category, optional name and a map location (Leaflet + OpenStreetMap)
- View all complaints, newest first, and filter by status and category
- Admin mode (secret key): change the status of a complaint or delete it
- Validation on the frontend (quick feedback) and the backend (safety), with clear error messages
- Central error handling: bad input gives 400, wrong admin key gives 401, unknown id gives 404
- Automated API tests (Jest + Supertest, with an in-memory MongoDB)
- Search complaints by title or description (case-insensitive, combined with the filters) 

## Technologies

| Layer | Tools |
|---|---|
| Database | MongoDB with Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18, Vite, React-Leaflet |
| Testing | Jest, Supertest, mongodb-memory-server |

## Architecture

```
React (Vite, port 5173)
   |  fetch("/api/...")   (Vite proxy forwards to the backend)
   v
Express API (port 5000)
   routes -> middleware (validation, admin key) -> controllers -> Mongoose model
   v
MongoDB
```

```
road-complaint-tracker/
  server/
    src/
      app.js                 Express app (middleware + routes)
      server.js              Starts the server and connects to MongoDB
      config/db.js           MongoDB connection
      models/Complaint.js    Schema and rules for a complaint
      controllers/           Logic for each API action
      routes/                URL -> controller mapping
      middleware/            Validation, admin key check, error handler
    tests/complaints.test.js API tests
  client/
    src/
      App.jsx                Main screen and shared state
      api/complaintApi.js    All calls to the backend
      components/            Form, map picker, list, card, filter bar
```

### API

| Method | URL | Who | Purpose |
|---|---|---|---|
| GET | `/api/health` | anyone | Check the server is running |
| GET | /api/complaints?status=&category=&search= | anyone | List complaints (optional filters and search) |
| POST | `/api/complaints` | anyone | Create a complaint |
| PATCH | `/api/complaints/:id/status` | admin (`x-admin-key` header) | Change status |
| DELETE | `/api/complaints/:id` | admin (`x-admin-key` header) | Delete a complaint |

## Setup and installation

You need Node.js 18+ and MongoDB (local install, or a free MongoDB Atlas connection string).

```bash
git clone https://github.com/jaishreethangavel/Road-Complaint-Tracker-MERN.git
cd Road-Complaint-Tracker-MERN


# Backend
cd server
npm install
cp .env.example .env        # then edit .env (MONGO_URI and ADMIN_KEY)

# Frontend (in a second terminal)
cd client
npm install
```

## Running the app

Open two terminals:

```bash
# Terminal 1 - API at http://localhost:5000
cd server
npm run dev

# Terminal 2 - website at http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. To use admin features, type the `ADMIN_KEY` from your `.env` into the "Admin key" box and click Admin.

## Running the tests

```bash
cd server
npm test
```

The first run downloads a small MongoDB binary for the in-memory database, so it needs internet once.

## Testing and debugging

Automated tests cover: creating a complaint, ignoring a user-supplied status, blank name becoming "Anonymous", validation failures, broken JSON, listing order, filters, admin key protection, status update, malformed and unknown ids, deleting, and unknown routes. Database results are checked directly (for example `countDocuments`), not only the API response.Search by title and description, case-insensitive search, search combined with filters, special characters, repeated and empty search parameters.

Manual checklist: submit without a map location (error shown), submit a valid complaint (appears in list), filter by status, enter a wrong admin key (401 message), enter the right key and change status, delete a complaint, stop the backend and reload (friendly "cannot reach the server" message).

Bugs found and fixed during development:
- A blank reporter name was saved as an empty string instead of "Anonymous" (Mongoose applies defaults only to `undefined`). Fixed in the controller and covered by a test.
- - Repeating the search parameter (?search=a&search=b) caused a 500 error. It is now ignored unless it is a single string. Found while testing and fixed with Code0.

## Known limitations

- Admin protection is a single shared secret key, not real user accounts. A production app would use login and JWT.
- No image upload and no pagination.
- Complaints cannot be edited after submission.
- The map needs internet access for OpenStreetMap tiles.
- No rate limiting, so spam submissions are possible.
- The search waits 300 ms after typing stops, so there is a short delay before the list updates, and the list may reload once more when the page first opens.
## Screenshots

![Home page](docs/home.png)

![Admin mode](docs/admin.png)

![Search results](docs/homee.png)

## AI development experience (Code0)
 Task: Add a search box to the complaints list
 What I asked Code0: A search feature on the backend (title and description, case-insensitive, safe for special characters) and a search input in the frontend. 
 How it helped: It planned and made the changes in three files, escaped special characters, and ran the tests and the build.
What I verified myself: I read each diff before allowing it. I tested searches in the browser and the API URLs directly. I found that repeating the search parameter caused a 500 error, and asked Code0 to fix it. I re-tested it and ran npm test.
Outcome: The search works and combines with the status and category filters.


I used the Code0 VS Code extension while building this project. In general,  I used the Code0 VS Code extension to add features to the project, write automated tests for them, and check the results. For each task I read Code0's plan and every change before approving it, then tested the result myself in the browser, with direct API calls and with `npm test`.

### Code0 activities

**1. Add a search box to the complaints list**

- **What I asked Code0:** A search feature on the backend (title and description, case-insensitive, safe for special characters) and a search input in the frontend.
- **How it helped:** It planned and made the changes in three files, escaped special characters, and ran the tests and the build.
- **What I verified myself:** I read each diff before allowing it. I tested searches in the browser and the API URLs directly. I found that repeating the search parameter caused a 500 error, and asked Code0 to fix it. I re-tested it and ran `npm test`.
- **Outcome:** The search works and combines with the status and category filters.

**2. Write tests for the search feature**

- **What I asked Code0:** Tests for title and description matching, case-insensitivity, combination with the status filter, special characters, the repeated parameter and empty search.
- **How it helped:** It added 7 tests and fixed test data that broke the 10-character description rule.
- **What I verified myself:** I read each test, noticed that one test expected a match that couldn't exist, and asked Code0 for a real test using `(` and `[` after it first weakened it. I ran `npm test` myself.
- **Outcome:** 22 tests pass (15 original and 7 new).

**3. Delay the search request while typing**
- **What I asked Code0:** Make the search box send a request only after I stop typing for 300 ms, while the Status and Category dropdowns still update the list immediately.
- **How it helped:** It changed `FilterBar.jsx` to keep the typed text in local state and report it to `App.jsx` after a short timer (`useEffect` with `setTimeout` and `clearTimeout`).
- **What I verified myself:** Code0 needed four attempts, and I found the problem in each one by reading the diff before allowing it. The first version called the API from `FilterBar`, so requests still fired on every keystroke and an extra one was added. The second still passed every keystroke to `onChange`, and had a `useEffect` that would have looped forever. The third kept `filters` in the dependency list of the `useEffect`, which would have sent a request every 300 ms. I explained each problem and asked for a fix, and the fourth version used `[searchText]` only. I then checked it in the browser's Network tab: typing `school` at normal speed sent 3 requests instead of 6, typing it in one quick burst sent 1, and no requests repeated while the page was idle. I also ran `npm test` and all tests passed.
- **Outcome:** The search sends far fewer requests while typing, and the dropdown filters still update immediately.



## Demo

https://drive.google.com/file/d/10y-jgBEgK9uBHvu-LoCpQELbwTW0RzEE/view?usp=sharing

