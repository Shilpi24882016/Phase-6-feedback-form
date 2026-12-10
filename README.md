# Student Feedback Form

A small learning project using HTML, CSS, and browser JavaScript for the form,
Express and Node.js for the API, and MongoDB Atlas for storing feedback.

## How the app works

1. `frontend/index.html` displays the form.
2. `frontend/script.js` reads what the student entered and sends it to the server.
3. `backend/server.js` receives the form at `POST /api/feedback`.
4. `backend/model/feedback.js` describes what a feedback record looks like.
5. `backend/config/db.js` connects to MongoDB Atlas, where the feedback is saved.
6. The “View submitted feedback” page asks the server for saved records and displays them.

In short:

**Student fills the form → browser sends the answers → Express receives them → Mongoose saves them in Atlas.**

## What to say in a presentation

> “This is a student feedback form. HTML creates the form, CSS styles it, and
> JavaScript sends the answers to my Node.js and Express server. Mongoose
> describes the feedback fields and saves each submission in MongoDB Atlas.
> Students can also open another page to view saved feedback.”

## Run locally

1. Install Node.js, then open a terminal in this project's `backend` folder.
2. Install the backend packages:

   ```sh
   npm install
   ```

3. In MongoDB Atlas, create a free cluster, add a database user, and allow your
   current IP address under Network Access.
4. Create `backend/.env` with `PORT=5000` and
   `MONGODB_URI=<your MongoDB Atlas connection string>`. URL-encode special
   characters in the database user's password if needed. Keep `.env` private;
   it is ignored by git.
5. Start the server:

   ```sh
   npm start
   ```

6. Serve the `frontend` folder on `http://127.0.0.1:5500` or
   `http://localhost:5500` (for example, with VS Code Live Server). Submit the
   form, then use “View submitted feedback” to see saved entries.

The API is `POST /api/feedback` to save a submission and `GET /api/getfeedback`
to list the latest 100 submissions. Each record contains `name`, `course`,
`rating`, and `comments`. MongoDB creates the database and `feedbacks`
collection when the first submission is saved.
