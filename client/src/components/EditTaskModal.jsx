import { useState, useEffect } from "react";
import Modal from "./Modal";
import { updateTask } from "../services/taskService";

const DEFAULT_CATEGORIES = [
  "General",
  "Programming",
  "Language",
  "Mathematics",
  "Science",
  "Business",
  "Other",
];

const EditTaskModal = ({ isOpen, task, onClose, onTaskUpdated }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "General",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || "",
        description: task.description || "",
        category: task.category || "General",
      });
      setError("");
    }
  }, [task]);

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
      await updateTask(task._id, {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category.trim() || "General",
      });
      onTaskUpdated();
      onClose();
    } catch (err) {
      setError(err.message || err.error || "Failed to update task");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !task) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Edit card" eyebrow="Library">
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
          <label htmlFor="edit-title" className="mb-1.5 block text-sm text-ink-secondary">
            Question or prompt
          </label>
          <input
            type="text"
            id="edit-title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="field"
            disabled={loading}
            maxLength={200}
            autoFocus
            required
          />
        </div>

        <div>
          <label htmlFor="edit-description" className="mb-1.5 block text-sm text-ink-secondary">
            Answer or notes <span className="text-ink-muted">(optional)</span>
          </label>
          <textarea
            id="edit-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="field resize-none"
            disabled={loading}
            maxLength={2000}
          />
        </div>

        <div>
          <label htmlFor="edit-category" className="mb-1.5 block text-sm text-ink-secondary">
            Subject
          </label>
          <input
            type="text"
            id="edit-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            list="edit-task-categories"
            className="field"
            disabled={loading}
            maxLength={50}
          />
          <datalist id="edit-task-categories">
            {DEFAULT_CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>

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
            {loading ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditTaskModal;
