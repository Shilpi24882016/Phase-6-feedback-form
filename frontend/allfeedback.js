
const feedbackItems = document.querySelector("#feedback-items");
const listStatus = document.querySelector("#list-status");

// Create a paragraph element
function addLine(parent, text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  parent.append(paragraph);
}

// Create an input field for editing
function createField(labelText, name, value, type = "text") {
  const wrapper = document.createElement("div");

  const label = document.createElement("label");
  label.textContent = labelText;

  const input = document.createElement("input");
  input.type = type;
  input.name = name;
  input.value = value;
  input.required = true;

  if (name === "rating") {
    input.type = "number";
    input.min = "1";
    input.max = "5";
  }

  if (name === "name" || name === "course") {
    input.maxLength = 100;
  }

  if (name === "comments") {
    input.maxLength = 500;
  }

  wrapper.append(label, input);

  return wrapper;
}

// Create the edit form
function createEditForm(feedback, card, details) {
  const editForm = document.createElement("form");

  editForm.hidden = true;

  editForm.append(
    createField("Name", "name", feedback.name),
    createField("Course", "course", feedback.course),
    createField("Rating (1-5)", "rating", feedback.rating, "number"),
    createField("Comments", "comments", feedback.comments)
  );

  const saveButton = document.createElement("button");
  saveButton.type = "submit";
  saveButton.textContent = "Save Changes";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";

  const message = document.createElement("p");

  cancelButton.addEventListener("click", () => {
    editForm.hidden = true;
    details.hidden = false;
  });

  editForm.append(saveButton, cancelButton, message);

  // UPDATE request
  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    saveButton.disabled = true;
    message.textContent = "Updating feedback...";

    const updatedData = {
      name: editForm.elements.name.value.trim(),
      course: editForm.elements.course.value.trim(),
      rating: Number(editForm.elements.rating.value),
      comments: editForm.elements.comments.value.trim()
    };

    try {
      const response = await fetch(`${process.env.BACKEND_URL}/api/feedback/${feedback._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Update failed");
      }

      await loadFeedback("Feedback updated successfully!");
    } catch (error) {
      message.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  return editForm;
}

// Create one feedback card
function createFeedbackCard(feedback) {
  const card = document.createElement("article");
  card.className = "feedback-card";

  const details = document.createElement("div");

  const heading = document.createElement("h2");
  heading.textContent = feedback.course;

  details.append(heading);

  addLine(details, `Name: ${feedback.name}`);
  addLine(details, `Rating: ${feedback.rating}/5`);
  addLine(details, `Comments: ${feedback.comments}`);

  if (feedback.createdAt) {
    addLine(
      details,
      `Date: ${new Date(feedback.createdAt).toLocaleString()}`
    );
  }

  // Edit button
  const editButton = document.createElement("button");
  editButton.textContent = "Edit";
  editButton.type = "button";

  editButton.addEventListener("click", () => {
    details.hidden = true;
    editForm.hidden = false;
  });

  // Delete button
  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.type = "button";

  deleteButton.addEventListener("click", async () => {
    const confirmDelete = confirm(
      "Are you sure you want to delete this feedback?"
    );

    if (!confirmDelete) return;

    deleteButton.disabled = true;

    try {
      const response = await fetch(`${process.env.BACKEND_URL}/api/feedback/${feedback._id}`, {
        method: "DELETE"
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Delete failed");
      }

      await loadFeedback("Feedback deleted successfully!");
    } catch (error) {
      listStatus.textContent = error.message;
      deleteButton.disabled = false;
    }
  });

  const actions = document.createElement("div");
  actions.className = "feedback-actions";

  actions.append(editButton, deleteButton);

  const editForm = createEditForm(feedback, card, details);

  card.append(details, actions, editForm);

  return card;
}

// READ request
async function loadFeedback(message = "") {
  listStatus.textContent = "Loading feedback...";
  feedbackItems.replaceChildren();

  try {
    const response = await fetch(`${process.env.BACKEND_URL}/api/feedback`);
    const feedbackList = await response.json();

    if (!response.ok) {
      throw new Error(
        feedbackList.message || "Could not load feedback"
      );
    }

    if (feedbackList.length === 0) {
      listStatus.textContent = "No feedback available.";
      return;
    }

    listStatus.textContent = message;

    feedbackList.forEach((feedback) => {
      const card = createFeedbackCard(feedback);
      feedbackItems.append(card);
    });
  } catch (error) {
    listStatus.textContent = error.message;
  }
}

// Load feedback when the page opens
loadFeedback();
