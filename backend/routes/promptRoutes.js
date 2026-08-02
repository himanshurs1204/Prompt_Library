const express = require("express");
const {
  getAllPrompts,
  createPrompt,
  updatePrompt,
  togglePromptField,
  reorderPrompts,
  deletePrompt,
} = require("../controllers/promptController");

const router = express.Router();

// ----------------------------------------------------
// Route group: GET /api/prompts
// Fetches all saved prompts, ordered by pinned + order state.
// ----------------------------------------------------
router.get("/", getAllPrompts);

// ----------------------------------------------------
// Route group: POST /api/prompts
// Creates a new prompt entry with validation and duplicate-safe ordering.
// ----------------------------------------------------
router.post("/", createPrompt);

// ----------------------------------------------------
// Route group: PUT /api/prompts/:id
// Updates the full prompt record for a specific prompt id.
// ----------------------------------------------------
router.put("/:id", updatePrompt);

// ----------------------------------------------------
// Route group: PATCH /api/prompts/:id/toggle
// Toggles favorite/pinned state for a prompt without changing other fields.
// ----------------------------------------------------
router.patch("/:id/toggle", togglePromptField);

// ----------------------------------------------------
// Route group: PATCH /api/prompts/reorder
// Reorders prompts when the frontend drag-and-drop list is saved.
// ----------------------------------------------------
router.patch("/reorder", reorderPrompts);

// ----------------------------------------------------
// Route group: DELETE /api/prompts/:id
// Removes a prompt permanently from the current storage source.
// ----------------------------------------------------
router.delete("/:id", deletePrompt);

module.exports = router;
