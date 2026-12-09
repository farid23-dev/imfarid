import { useEffect, useState } from "react";
import {
  fetchAllCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
  reorderCertifications,
} from "../../api/admin";
import AdminLangTabs from "../../components/admin/AdminLangTabs";
import useDragReorder, { DragHandle, ReorderActions } from "../../hooks/useDragReorder";
import { alertMissingAz, getMissingAzLabels } from "../../utils/requireAzFields";

const emptyForm = {
  title: "",
  title_az: "",
  organization: "",
  organization_az: "",
  year: "",
  year_az: "",
};

export default function AdminCertifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formLang, setFormLang] = useState("en");
  const [formData, setFormData] = useState(emptyForm);

  const { getRowProps, getHandleProps, isDirty, isSaving, save, cancel } = useDragReorder(
    items,
    setItems,
    reorderCertifications
  );

  const loadItems = async () => {
    try {
      setItems(await fetchAllCertifications());
    } catch (error) {
      console.error("Failed to load certifications:", error);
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
      title: item.title || "",
      title_az: item.title_az || "",
      organization: item.organization || "",
      organization_az: item.organization_az || "",
      year: item.year || "",
      year_az: item.year_az || "",
    });
    setFormLang("en");
    setEditing(item);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const missingEn = getMissingAzLabels([
      { value: formData.title, label: "Title" },
      { value: formData.organization, label: "Organization" },
    ]);
    if (missingEn.length) {
      setFormLang("en");
      alert(`English fields are required:\n• ${missingEn.join("\n• ")}`);
      return;
    }

    const missing = getMissingAzLabels(
      [
        { value: formData.title_az, label: "Title (AZ)" },
        { value: formData.organization_az, label: "Organization (AZ)" },
      ],
      [{ en: formData.year, az: formData.year_az, label: "Year (AZ)" }]
    );
    if (alertMissingAz(missing, setFormLang)) return;

    try {
      if (editing) await updateCertification(editing.id, formData);
      else await createCertification(formData);
      resetForm();
      loadItems();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this certification?")) return;
    try {
      await deleteCertification(id);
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
          <h1>Certifications</h1>
          <p>Manage courses & certificates on Home and About · Drag to reorder</p>
        </div>
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          onClick={() => {
            setFormLang("en");
            setShowForm(true);
          }}
        >
          + New Certification
        </button>
      </div>

      {showForm && (
        <div className="admin-modal">
          <div className="admin-modal__content">
            <div className="admin-modal__header">
              <h2>{editing ? "Edit Certification" : "New Certification"}</h2>
              <button type="button" onClick={resetForm} className="admin-modal__close">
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
                  <label>Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Full Stack Web Development"
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Organization</label>
                  <input
                    type="text"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    placeholder="Millisoft"
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Year (optional)</label>
                  <input
                    type="text"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    placeholder="2019"
                  />
                </div>
              </div>

              <div className={`admin-form__lang-panel${formLang === "az" ? " is-active" : ""}`}>
                <div className="admin-form__field">
                  <label>Title (AZ)</label>
                  <input
                    type="text"
                    value={formData.title_az}
                    onChange={(e) => setFormData({ ...formData, title_az: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Organization (AZ)</label>
                  <input
                    type="text"
                    value={formData.organization_az}
                    onChange={(e) => setFormData({ ...formData, organization_az: e.target.value })}
                    required
                  />
                </div>
                <div className="admin-form__field">
                  <label>Year (AZ, optional)</label>
                  <input
                    type="text"
                    value={formData.year_az}
                    onChange={(e) => setFormData({ ...formData, year_az: e.target.value })}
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
              <th>Title</th>
              <th>Organization</th>
              <th>Year</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan="5" className="admin-table__empty">
                  No certifications yet
                </td>
              </tr>
            ) : (
              items.map((item, index) => (
                <tr key={item.id} {...getRowProps(index)}>
                  <td className="admin-table__drag-col">
                    <DragHandle {...getHandleProps(index)} />
                  </td>
                  <td>
                    <strong>{item.title}</strong>
                  </td>
                  <td>{item.organization}</td>
                  <td>{item.year || "—"}</td>
                  <td>
                    <div className="admin-table__actions">
                      <button type="button" onClick={() => handleEdit(item)} className="admin-btn admin-btn--small">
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
