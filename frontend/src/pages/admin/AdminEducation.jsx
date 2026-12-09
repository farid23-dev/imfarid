import { useEffect, useState } from "react";
import {
  fetchAllEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  reorderEducation,
} from "../../api/admin";
import AdminLangTabs from "../../components/admin/AdminLangTabs";
import useDragReorder, { DragHandle, ReorderActions } from "../../hooks/useDragReorder";
import { alertMissingAz, getMissingAzLabels } from "../../utils/requireAzFields";

const emptyForm = {
  school: "",
  school_az: "",
  degree: "",
  degree_az: "",
  field: "",
  field_az: "",
  location: "",
  location_az: "",
  start_date: "",
  start_date_az: "",
  end_date: "",
  end_date_az: "",
  description: "",
  description_az: "",
};

export default function AdminEducation() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formLang, setFormLang] = useState("en");
  const [formData, setFormData] = useState(emptyForm);

  const { getRowProps, getHandleProps, isDirty, isSaving, save, cancel } = useDragReorder(
    items,
    setItems,
    reorderEducation
  );

  const loadItems = async () => {
    try {
      const data = await fetchAllEducation();
      setItems(data);
    } catch (error) {
      console.error("Failed to load education:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const resetForm = () => {
    setFormData(emptyForm);
    setFormLang("en");
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (item) => {
    setFormData({
      school: item.school || "",
      school_az: item.school_az || "",
      degree: item.degree || "",
      degree_az: item.degree_az || "",
      field: item.field || "",
      field_az: item.field_az || "",
      location: item.location || "",
      location_az: item.location_az || "",
      start_date: item.start_date || "",
      start_date_az: item.start_date_az || "",
      end_date: item.end_date || "",
      end_date_az: item.end_date_az || "",
      description: (item.description || []).join("\n"),
      description_az: (item.description_az || []).join("\n"),
    });
    setFormLang("en");
    setEditing(item);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const missingEn = getMissingAzLabels([
      { value: formData.school, label: "School" },
      { value: formData.degree, label: "Degree" },
      { value: formData.start_date, label: "Start Date" },
      { value: formData.end_date, label: "End Date" },
    ]);
    if (missingEn.length) {
      setFormLang("en");
      alert(`English fields are required:\n• ${missingEn.join("\n• ")}`);
      return;
    }

    const missing = getMissingAzLabels(
      [
        { value: formData.school_az, label: "School (AZ)" },
        { value: formData.degree_az, label: "Degree (AZ)" },
        { value: formData.start_date_az, label: "Start Date (AZ)" },
        { value: formData.end_date_az, label: "End Date (AZ)" },
      ],
      [
        { en: formData.field, az: formData.field_az, label: "Field (AZ)" },
        { en: formData.location, az: formData.location_az, label: "Location (AZ)" },
        { en: formData.description, az: formData.description_az, label: "Description (AZ)" },
      ]
    );
    if (alertMissingAz(missing, setFormLang)) return;

    const submitData = {
      ...formData,
      description: formData.description.split("\n").filter(Boolean),
      description_az: formData.description_az.split("\n").filter(Boolean),
    };

    try {
      if (editing) {
        await updateEducation(editing.id, submitData);
      } else {
        await createEducation(submitData);
      }
      resetForm();
      loadItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this education entry?")) return;
    try {
      await deleteEducation(id);
      loadItems();
    } catch (error) {
      alert(error.message);
    }
  };

  if (loading) return <div className="admin-page__loading">Loading...</div>;

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <div>
          <h1>Education</h1>
          <p>Manage degrees & schools shown on Home and About · Drag to reorder</p>
        </div>
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => {
            setFormLang("en");
            setShowForm(true);
          }}
        >
          + New Education
        </button>
      </div>

      {showForm && (
        <div className="admin-modal">
          <div className="admin-modal__content">
            <div className="admin-modal__header">
              <h2>{editing ? "Edit Education" : "New Education"}</h2>
              <button onClick={resetForm} className="admin-modal__close" type="button">
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-form" noValidate>
              <AdminLangTabs lang={formLang} onChange={setFormLang} />
              <p className="admin-form__hint">
                Both English and Azerbaijani are required. Saving is blocked until both versions are filled.
              </p>

              <div className={`admin-form__lang-panel${formLang === "en" ? " is-active" : ""}`}>
                <div className="admin-form__field">
                  <label>School / University</label>
                  <input
                    type="text"
                    value={formData.school}
                    onChange={(e) => setFormData({ ...formData, school: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Degree</label>
                  <input
                    type="text"
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    placeholder="Bachelor's Degree in Computer Sciences"
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Field of study</label>
                  <input
                    type="text"
                    value={formData.field}
                    onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                    placeholder="Computer Sciences"
                  />
                </div>
                <div className="admin-form__field">
                  <label>Location</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Baku, Azerbaijan"
                  />
                </div>
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Start Date</label>
                    <input
                      type="text"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      placeholder="September 2017"
                      required
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>End Date</label>
                    <input
                      type="text"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      placeholder="June 2021"
                      required
                    />
                  </div>
                </div>
                <div className="admin-form__field">
                  <label>Highlights (optional, one per line)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="4"
                    placeholder="Thesis topic&#10;Relevant coursework"
                  />
                </div>
              </div>

              <div className={`admin-form__lang-panel${formLang === "az" ? " is-active" : ""}`}>
                <div className="admin-form__field">
                  <label>School / University (AZ)</label>
                  <input
                    type="text"
                    value={formData.school_az}
                    onChange={(e) => setFormData({ ...formData, school_az: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Degree (AZ)</label>
                  <input
                    type="text"
                    value={formData.degree_az}
                    onChange={(e) => setFormData({ ...formData, degree_az: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Field of study (AZ)</label>
                  <input
                    type="text"
                    value={formData.field_az}
                    onChange={(e) => setFormData({ ...formData, field_az: e.target.value })}
                  />
                </div>
                <div className="admin-form__field">
                  <label>Location (AZ)</label>
                  <input
                    type="text"
                    value={formData.location_az}
                    onChange={(e) => setFormData({ ...formData, location_az: e.target.value })}
                  />
                </div>
                <div className="admin-form__row">
                  <div className="admin-form__field">
                    <label>Start Date (AZ)</label>
                    <input
                      type="text"
                      value={formData.start_date_az}
                      onChange={(e) => setFormData({ ...formData, start_date_az: e.target.value })}
                      required
                    />
                  </div>
                  <div className="admin-form__field">
                    <label>End Date (AZ)</label>
                    <input
                      type="text"
                      value={formData.end_date_az}
                      onChange={(e) => setFormData({ ...formData, end_date_az: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="admin-form__field">
                  <label>Highlights (AZ, optional)</label>
                  <textarea
                    value={formData.description_az}
                    onChange={(e) => setFormData({ ...formData, description_az: e.target.value })}
                    rows="4"
                  />
                </div>
              </div>

              <div className="admin-form__actions">
                <button type="button" onClick={resetForm} className="admin-btn">
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn--primary">
                  {editing ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ReorderActions isDirty={isDirty} isSaving={isSaving} onSave={save} onCancel={cancel} />

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="admin-table__drag-col"></th>
              <th>School</th>
              <th>Degree</th>
              <th>Period</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="5" className="admin-table__empty">
                  No education entries yet
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={item.id} {...getRowProps(index)}>
                  <td className="admin-table__drag-col">
                    <DragHandle {...getHandleProps(index)} />
                  </td>
                  <td>
                    <strong>{item.school}</strong>
                  </td>
                  <td>{item.degree}</td>
                  <td>
                    {item.start_date} - {item.end_date}
                  </td>
                  <td>
                    <div className="admin-table__actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="admin-btn admin-btn--small"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="admin-btn admin-btn--small admin-btn--danger"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
