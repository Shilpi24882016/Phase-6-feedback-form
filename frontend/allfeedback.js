const listStatus = document.querySelector("#list-status");
const feedbackItems = document.querySelector("#feedback-items");

function addLine(card, text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  card.append(paragraph);
}

async function loadFeedback() {
  try {
    // Ask the server for feedback saved in MongoDB.
    const response = await fetch("http://localhost:5000/api/getfeedback");
    const entries = await response.json();

    if (!response.ok) {
      throw new Error(entries.message || "Could not load feedback.");
    }

    listStatus.textContent = entries.length
      ? ""
      : "No feedback has been submitted yet.";

    entries.forEach((entry) => {
      const card = document.createElement("article");
      card.className = "feedback-card";
      const heading = document.createElement("h2");
      heading.textContent = entry.course;
      card.append(heading);
      addLine(card, `Student: ${entry.name}`);
      addLine(card, `Rating: ${entry.rating} / 5`);
      addLine(card, `Comments: ${entry.comments}`);

      if (entry.createdAt) {
        addLine(card, `Submitted: ${new Date(entry.createdAt).toLocaleString()}`);
      }

      feedbackItems.append(card);
    });
  } catch (error) {
    listStatus.textContent = error.message;
    listStatus.classList.add("status-error");
  }
}

loadFeedback();
