# Athena Project Context: Feedback Manager

## 1. Project Overview

This project is a student Feedback Manager. The browser presents a form for a
student's name, course, rating, and comments. Frontend JavaScript sends those
values as JSON to an Express API. The API uses Mongoose to validate the
submission and store it as a MongoDB document. A second page requests saved
feedback and renders the returned documents.

MongoDB provides durable persistence: saved feedback remains available beyond
the lifetime of a browser page or Node.js process. The application connects to
MongoDB Atlas using a URI supplied through configuration; it does not store
submissions in process memory as its permanent data store.

**AI interactions are not implemented in the current project.** There is no AI
service integration, conversation or message model, or AI history endpoint.
The same persistence approach could store AI interactions if conversation and
message schemas plus corresponding API operations were added. Currently, the
database stores student feedback only.

## 2. Database Design and Schema

The project has one Mongoose model, defined in
[`backend/model/feedback.js`](../backend/model/feedback.js).

### `Feedback` model

The model's `Schema` describes one feedback submission:

| Field | Type | Validation / behavior | Purpose |
|---|---|---|---|
| `name` | `String` | Required, trimmed, maximum 100 characters | Identifies the student. |
| `course` | `String` | Required, trimmed, maximum 100 characters | Associates the response with a course or subject. |
| `rating` | `Number` | Required, minimum 1, maximum 5 | Stores a bounded numeric rating. |
| `comments` | `String` | Required, trimmed, maximum 500 characters | Stores the student's written feedback. |

The schema enables `{ timestamps: true }`. Mongoose automatically adds and
maintains `createdAt` and `updatedAt` for documents. No explicit defaults are
defined for the application fields. Mongoose also adds an `_id` identifier to
each document.

Keeping each submission in one document is appropriate for this small,
self-contained response: the course, score, and text can be written and read
together. Required fields, trimming, and bounds help keep the stored data
consistent.

The schema is registered with `mongoose.model("Feedback", feedbackSchema)`.
Mongoose's default model-name pluralization maps `Feedback` to the MongoDB
collection `feedbacks`. There are no other models, and no schema currently
represents AI data.

## 3. Persistence Logic (CRUD)

Express routes in [`backend/server.js`](../backend/server.js) call the
`Feedback` Mongoose model. The frontend calls these routes over HTTP.

### Create

`POST /api/feedback` accepts the JSON request body and creates a database
document using:

```js
const feedback = await Feedback.create(req.body);
```

`Feedback.create()` constructs a model document, applies Mongoose casting and
schema validation, and persists the new document to MongoDB. The route returns
the saved document with HTTP `201`. Mongoose validation and cast errors are
reported as HTTP `400`; other database errors are logged and returned as HTTP
`500`.

The current code does **not** call `.save()` explicitly. An explicit alternative
would be to construct `new Feedback(data)` and call `await document.save()`.
`Model.create()` is the active create-and-persist operation in this project.

[`frontend/script.js`](../frontend/script.js) reads the form values, trims text,
converts `rating` to a number, and sends `{ name, course, rating, comments }`
as JSON to `http://localhost:5000/api/feedback`.

### Read

`GET /api/getfeedback` retrieves saved submissions with:

```js
await Feedback.find().sort({ createdAt: -1 }).limit(100);
```

`Model.find()` queries MongoDB and returns matching documents. `.sort()` orders
them newest first, and `.limit(100)` caps the result at 100 documents. The route
serializes the results as JSON. [`frontend/allfeedback.js`](../frontend/allfeedback.js)
requests this endpoint and renders the student's name, course, rating, comments,
and creation time.

### Update and Delete

There are no update or delete routes or model operations in the current
application. The implemented persistence workflow supports Create and Read;
Update and Delete are not implemented.

## 4. Database Interaction Patterns

| Mongoose / database feature | Location | Role |
|---|---|---|
| `mongoose.connect()` | [`backend/config/db.js`](../backend/config/db.js) | Connects Mongoose to MongoDB using `process.env.MONGODB_URI`. |
| `mongoose.Schema` | [`backend/model/feedback.js`](../backend/model/feedback.js) | Defines document fields, types, validation, and timestamp behavior. |
| `mongoose.model()` | [`backend/model/feedback.js`](../backend/model/feedback.js) | Creates the `Feedback` model, the interface used by routes to access feedback documents. |
| `Feedback.create()` | `POST /api/feedback` in [`backend/server.js`](../backend/server.js) | Validates and persists a new feedback document. |
| `Feedback.find()` | `GET /api/getfeedback` in [`backend/server.js`](../backend/server.js) | Reads feedback documents from MongoDB. |
| `.sort()` and `.limit()` | Same GET route | Orders results by newest creation date and limits the response to 100. |
| `.save()` | Not called directly | It is an alternative document persistence method; the project uses `Model.create()` instead. |
| `timestamps: true` | Schema options in [`backend/model/feedback.js`](../backend/model/feedback.js) | Maintains `createdAt` and `updatedAt` values. |

MongoDB stores these records as documents in a collection, rather than as rows
in a relational table. The application does not set a `dbName` option in code;
the target database is determined by the MongoDB connection URI and driver
configuration.

## 5. Configuration and Connectivity

At startup, `backend/server.js` calls `require("dotenv").config()` to load
variables from `backend/.env`. The database helper checks for
`process.env.MONGODB_URI` and passes it to `mongoose.connect()`. Keep the Atlas
URI and its credentials in `.env`; do not copy secret values into source code,
documentation, or public repositories. [`backend/.gitignore`](../backend/.gitignore)
excludes `.env` and `node_modules/`.

The server calls `connectDB()` before `app.listen()`. It starts listening only
after the MongoDB connection succeeds; a startup connection error is logged
and sets a nonzero process exit code. For Atlas connectivity, the cluster must
be reachable, the database user's credentials must be valid, and the client's
IP address must be permitted by Atlas Network Access.

The server uses `express.json()` middleware to parse the frontend's
`Content-Type: application/json` body into `req.body`; the POST route passes
that parsed object to `Feedback.create()`. The browser does not submit
URL-encoded form data directly to Express.

The server uses the configured `PORT`, defaulting to `5000`. Its CORS
middleware permits frontend development origins `http://127.0.0.1:5500` and
`http://localhost:5500`. Both frontend scripts call the backend at
`http://localhost:5000`.

## 6. References

- [`backend/model/feedback.js`](../backend/model/feedback.js) — Feedback `Schema` and `Feedback` model.
- [`backend/config/db.js`](../backend/config/db.js) — `MONGODB_URI` validation and `mongoose.connect()`.
- [`backend/server.js`](../backend/server.js) — Express middleware, Create/Read API routes, and connection-before-listen startup.
- [`backend/.env`](../backend/.env) — Local environment configuration; contains secrets and should remain private.
- [`backend/.gitignore`](../backend/.gitignore) — Excludes `.env` and `node_modules/`.
- [`backend/package.json`](../backend/package.json) — Backend dependencies, including Mongoose, Express, and dotenv.
- [`frontend/index.html`](../frontend/index.html) — Feedback form fields.
- [`frontend/script.js`](../frontend/script.js) — Sends Create requests to the backend.
- [`frontend/allfeedback.html`](../frontend/allfeedback.html) — Submitted-feedback page structure.
- [`frontend/allfeedback.js`](../frontend/allfeedback.js) — Sends Read requests and renders returned documents.
- [`README.md`](../README.md) — Setup instructions and API summary.
