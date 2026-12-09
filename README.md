# Middleware Monitor

A small Express.js dashboard that checks whether the Express server and its Mongoose connection to MongoDB Atlas are available. The page refreshes its status every five seconds and can send browser notifications when the database connection changes.

## Requirements

- Node.js 20.19 or newer
- npm
- A MongoDB Atlas cluster and a database user

## Run it in VS Code

1. Create a folder named `MiddlewareMonitor` and open it in VS Code (`File` > `Open Folder...`).
2. Open the integrated terminal (`Terminal` > `New Terminal`) and make sure it is in the `MiddlewareMonitor` folder.
3. Create the files from this project, or open the provided project folder.
4. Install dependencies:

   ```powershell
   npm install
   ```

5. In MongoDB Atlas, create a database user and allow your development machine's IP address in **Network Access**. Copy your cluster's connection string.
6. Create a file named `.env` beside `server.js`. Copy the settings from `.env.example` and replace the connection-string placeholders with your Atlas values:

   ```env
   PORT=3000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database>?retryWrites=true&w=majority
   ```

   URL-encode special characters in the username or password. Keep `.env` private; it is excluded by `.gitignore`.
7. Start the server:

   ```powershell
   npm run dev
   ```

   Or use `npm start` for a normal run.
8. Open [http://localhost:3000](http://localhost:3000) in a browser. Choose **Enable notifications** if you also want desktop alerts when the connection changes.
9. To inspect the raw health response, open [http://localhost:3000/api/health](http://localhost:3000/api/health).

## Status codes

- `200`: the health endpoint and MongoDB connection are healthy.
- `503`: Express is serving the dashboard, but Mongoose is not connected to MongoDB Atlas.

Express itself is reported as `200` while the dashboard is serving. Mongoose and Atlas both show `200` when the Mongoose connection is established and `503` otherwise. The health endpoint deliberately does not return database credentials or connection error details.

If `MONGODB_URI` is missing or Atlas cannot be reached, the dashboard still starts and reports the database as disconnected. Check the VS Code terminal for the connection error, then confirm the URI, database user, password encoding, and Atlas IP access list.

## Project layout

```text
MiddlewareMonitor/
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```
