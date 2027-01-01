import { useState } from "react";
import Modal from "./Modal";
import { createTask } from "../services/taskService";

const DEFAULT_CATEGORIES = [
  "General",
  "Programming",
  "Language",
  "Mathematics",
  "Science",
  "Business",
  "Other",
];

const AddTaskModal = ({ isOpen, onClose, onTaskAdded }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleClose = () => {
    if (loading) return;
    setError("");
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formData.title.trim()) {
      setError("Question or title is required");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await createTask({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category.trim() || "General",
      });
      setFormData({ title: "", description: "", category: "General" });
      onTaskAdded();
      onClose();
    } catch (err) {
      setError(err.message || err.error || "Failed to create task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="New card" eyebrow="Library">
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-control border border-rose/30 bg-rose/10 px-3.5 py-2.5 text-sm text-rose"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="mb-1.5 block text-sm text-ink-secondary">
            Question or prompt
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="What do you want to recall?"
            className="field"
            disabled={loading}
            maxLength={200}
            autoFocus
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm text-ink-secondary">
            Answer or notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="The explanation you want to see on review"
            rows={4}
            className="field resize-none"
            disabled={loading}
            maxLength={2000}
          />
        </div>

        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm text-ink-secondary">
            Subject
          </label>
          <input
            type="text"
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            list="task-categories"
            className="field"
            disabled={loading}
            maxLength={50}
            placeholder="General"
          />
          <datalist id="task-categories">
            {DEFAULT_CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>

        <p className="rounded-control border border-line bg-canvas px-3.5 py-3 text-xs leading-relaxed text-ink-secondary">
          RecallOps schedules this card for review on Day 1, Day 4, and Day 7.
        </p>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleClose}
            className="btn-secondary flex-1"
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-gold flex-1">
            {loading ? "Adding..." : "Add card"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddTaskModal;
