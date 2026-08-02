const mongoose = require("mongoose");
const Prompt = require("../models/Prompt");
const { CATEGORIES } = require("../constants/categories");

const memoryPrompts = [];

const isDatabaseConnected = () => mongoose.connection.readyState === 1;

const normalizePromptInput = (input = {}) => {
  const title = String(input.title ?? "").trim();
  const content = String(input.content ?? "").trim();
  const category = String(input.category ?? "").trim();
  const description = String(input.description ?? "").trim();
  const tags = Array.isArray(input.tags)
    ? input.tags.map((tag) => String(tag).trim()).filter(Boolean)
    : [];

  return {
    title,
    content,
    category,
    description,
    tags,
    favorite: Boolean(input.favorite),
    pinned: Boolean(input.pinned),
    order: Number.isFinite(Number(input.order)) ? Number(input.order) : 0,
  };
};

const validatePromptInput = (input) => {
  const errors = [];

  if (!input.title) errors.push("Title is required.");
  if (!input.content) errors.push("Prompt content is required.");
  if (!input.category) {
    errors.push("Category is required.");
  } else if (!CATEGORIES.includes(input.category)) {
    errors.push("Category must be one of the allowed values.");
  }

  return errors;
};

const sortPrompts = (items) =>
  [...items].sort((a, b) => {
    if (Number(b.pinned) !== Number(a.pinned)) {
      return Number(b.pinned) - Number(a.pinned);
    }
    return (
      Number(a.order) - Number(b.order) ||
      new Date(b.updatedAt || b.createdAt) -
        new Date(a.updatedAt || a.createdAt)
    );
  });

const getPromptList = async () => {
  if (!isDatabaseConnected()) {
    return sortPrompts(memoryPrompts);
  }

  const prompts = await Prompt.find({})
    .sort({ pinned: -1, order: 1, updatedAt: -1 })
    .lean();
  return sortPrompts(prompts);
};

const createPromptRecord = async (payload) => {
  const promptPayload = normalizePromptInput(payload);
  const errors = validatePromptInput(promptPayload);

  if (errors.length) {
    const error = new Error(errors[0]);
    error.statusCode = 400;
    throw error;
  }

  if (!isDatabaseConnected()) {
    const record = {
      _id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      ...promptPayload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    memoryPrompts.push(record);
    return record;
  }

  const prompt = await Prompt.create(promptPayload);
  return prompt.toObject();
};

const updatePromptRecord = async (id, payload) => {
  const promptPayload = normalizePromptInput(payload);
  const errors = validatePromptInput(promptPayload);

  if (errors.length) {
    const error = new Error(errors[0]);
    error.statusCode = 400;
    throw error;
  }

  if (!isDatabaseConnected()) {
    const index = memoryPrompts.findIndex((prompt) => prompt._id === id);
    if (index === -1) {
      const error = new Error("Prompt not found.");
      error.statusCode = 404;
      throw error;
    }

    memoryPrompts[index] = {
      ...memoryPrompts[index],
      ...promptPayload,
      updatedAt: new Date().toISOString(),
    };
    return memoryPrompts[index];
  }

  const prompt = await Prompt.findByIdAndUpdate(id, promptPayload, {
    new: true,
    runValidators: true,
  });

  if (!prompt) {
    const error = new Error("Prompt not found.");
    error.statusCode = 404;
    throw error;
  }

  return prompt.toObject();
};

const getAllPrompts = async (req, res) => {
  try {
    const prompts = await getPromptList();
    res.json(prompts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load prompts." });
  }
};

const createPrompt = async (req, res) => {
  try {
    const prompt = await createPromptRecord(req.body);
    res.status(201).json(prompt);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    const message =
      error.message || "Something went wrong while creating the prompt.";
    res.status(statusCode).json({ message });
  }
};

const updatePrompt = async (req, res) => {
  try {
    const prompt = await updatePromptRecord(req.params.id, req.body);
    res.json(prompt);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    const message =
      error.message || "Something went wrong while updating the prompt.";
    res.status(statusCode).json({ message });
  }
};

const togglePromptField = async (req, res) => {
  try {
    const { field } = req.body || {};

    if (!["favorite", "pinned"].includes(field)) {
      return res
        .status(400)
        .json({ message: "Field must be either favorite or pinned." });
    }

    if (!isDatabaseConnected()) {
      const index = memoryPrompts.findIndex(
        (prompt) => prompt._id === req.params.id,
      );
      if (index === -1) {
        return res.status(404).json({ message: "Prompt not found." });
      }

      memoryPrompts[index] = {
        ...memoryPrompts[index],
        [field]: !memoryPrompts[index][field],
        updatedAt: new Date().toISOString(),
      };
      return res.json(memoryPrompts[index]);
    }

    const prompt = await Prompt.findById(req.params.id);
    if (!prompt) {
      return res.status(404).json({ message: "Prompt not found." });
    }

    prompt[field] = !prompt[field];
    await prompt.save();
    return res.json(prompt.toObject());
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to update the prompt status." });
  }
};

const reorderPrompts = async (req, res) => {
  try {
    const updates = Array.isArray(req.body) ? req.body : [];

    if (!updates.length) {
      return res.status(400).json({ message: "Order updates are required." });
    }

    if (!isDatabaseConnected()) {
      updates.forEach(({ id, order }) => {
        const index = memoryPrompts.findIndex((prompt) => prompt._id === id);
        if (index !== -1) {
          memoryPrompts[index].order = Number(order) || 0;
          memoryPrompts[index].updatedAt = new Date().toISOString();
        }
      });
      return res.json({ success: true, prompts: sortPrompts(memoryPrompts) });
    }

    await Promise.all(
      updates.map(({ id, order }) =>
        Prompt.findByIdAndUpdate(
          id,
          { order: Number(order) || 0 },
          { new: true },
        ),
      ),
    );

    const prompts = await getPromptList();
    return res.json({ success: true, prompts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to reorder prompts." });
  }
};

const deletePrompt = async (req, res) => {
  try {
    if (!isDatabaseConnected()) {
      const index = memoryPrompts.findIndex(
        (prompt) => prompt._id === req.params.id,
      );
      if (index === -1) {
        return res.status(404).json({ message: "Prompt not found." });
      }
      memoryPrompts.splice(index, 1);
      return res.json({ message: "Prompt deleted successfully." });
    }

    const deleted = await Prompt.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Prompt not found." });
    }

    return res.json({ message: "Prompt deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to delete the prompt." });
  }
};

module.exports = {
  getAllPrompts,
  createPrompt,
  updatePrompt,
  togglePromptField,
  reorderPrompts,
  deletePrompt,
};
