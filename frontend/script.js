const form = document.querySelector("#feedback-form");
const statusMessage = document.querySelector("#form-status");
const submitButton = document.querySelector("#submit-button");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusMessage.textContent = "";
  statusMessage.classList.remove("status-error");
  submitButton.disabled = true;

  const feedbackData = {
    name: form.elements.name.value.trim(),
    course: form.elements.course.value.trim(),
    rating: Number(form.elements.rating.value),
    comments: form.elements.comments.value.trim(),
  };

  try {
    // Send the form data to the Express server.
    const response = await fetch(`${process.env.BACKEND_URL}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedbackData),
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not submit feedback.");
    }

    form.reset();
    statusMessage.textContent = "Thanks! Your feedback has been saved.";
  } catch (error) {
    statusMessage.textContent = error.message;
    statusMessage.classList.add("status-error");
  }

  submitButton.disabled = false;
});
