# Trailhead

Trailhead is a small internship and early-career application tracker. It gives job seekers one place to record opportunities, follow each application from saved to interview or offer, and keep notes and job links close at hand.

## Features

- Create, edit and delete application records.
- Track the status: Saved, Applied, Interview, Offer or Rejected.
- Search roles, companies and locations; filter by status.
- View totals for applications, interviews and offers.
- Validate inputs in the browser and API, with clear API error responses.
- Store records in MongoDB with created/updated timestamps.
- Responsive layout with keyboard focus styles and accessible form labels.

## Technology and architecture

- **MongoDB / Mongoose** — persistent application records and schema constraints.
- **Express / Node.js** — JSON API, validation, error handling and database connection.
- **React / Vite** — single-page interface and development server.

```text
client/                 React UI, API client and styles
server/src/app.js       Express app and middleware
server/src/routes/      Application CRUD endpoints
server/src/models/      Mongoose schema
server/src/validation/  Request validation
server/test/            API tests (in-memory model; no MongoDB needed)
```

## Run locally

Requirements: Node.js 20.19+ and a MongoDB instance (local or Atlas).

1. Install dependencies from the project root:

   ```sh
   npm install
   ```

2. Configure the API (PowerShell):

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   Set `MONGODB_URI` in `server/.env` to your MongoDB connection string. For a local MongoDB server, the example URI is ready to use.

3. Start both the API and React development server:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173). The API listens on [http://localhost:5000](http://localhost:5000); check `/api/health` for its health response.

To run the production frontend build, use `npm run build`. To run the API test suite without a database, use `npm test`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/applications` | List applications |
| `POST` | `/api/applications` | Create an application |
| `PUT` | `/api/applications/:id` | Replace an application |
| `DELETE` | `/api/applications/:id` | Delete an application |

Application fields: `company` and `role` are required; `status`, `appliedDate`, `location`, `link` and `notes` are validated. Job links must use HTTP or HTTPS.

## Screenshots and demonstration

Run the app locally and capture the main application view after adding a few sample records. Add the resulting screenshot or a short demo link here before submitting the repository.

## Code0 development notes

The assessment requests 3–5 concrete Code0 activities, including what Code0 contributed, what was independently checked and the result. Those activities have **not yet been recorded**. Do not treat this section as completed: use Code0 during development and replace it with an accurate account of the actual prompts, suggestions, and checks before submission.

## Known limitations

- This demo has no authentication or per-user data isolation; do not use it for private production data.
- It expects one MongoDB database and a single configured frontend origin.
- Browser/API tests use an in-memory model, so they verify request behavior but not a live MongoDB deployment.
