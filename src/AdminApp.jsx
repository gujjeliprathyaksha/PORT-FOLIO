import { useState } from "react";
import {
  clearSavedProfile,
  defaultProfile,
  normalizeProfile,
  readProfile,
  saveProfile,
} from "./profileData.js";
import "./admin.css";

const navigation = [
  ["dashboard", "Dashboard"],
  ["personal", "Personal Information"],
  ["photo", "Profile Photo"],
  ["about", "About Me"],
  ["education", "Education"],
  ["skills", "Technical Skills"],
  ["projects", "Projects"],
  ["certificates", "Certificates"],
  ["achievements", "Achievements"],
  ["social", "Social Links"],
  ["resume", "Resume"],
  ["settings", "Settings"],
];

const clone = (value) => JSON.parse(JSON.stringify(value));

function isHttpUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validateProfile(profile) {
  if (!profile.fullName.trim()) return "Full name is required.";
  if (!profile.professionalTitle.trim()) return "Professional title is required.";
  if (!profile.aboutDescription.trim()) return "About description is required.";
  if (!profile.education.length || profile.education.some((item) => !item.institution.trim() || !item.degree.trim())) {
    return "Add at least one education entry with an institution and degree.";
  }
  if (!profile.skills.length || profile.skills.some((item) => !item.name.trim())) {
    return "Add at least one technical skill with a name.";
  }
  if (profile.projects.some((item) => !item.title.trim() || !item.description.trim())) {
    return "Each project needs a title and description.";
  }
  if (profile.certificates.some((item) => !item.title.trim() || !item.organization.trim())) {
    return "Each certificate needs a title and organization.";
  }
  if (profile.achievements.some((item) => !item.title.trim() || !item.organization.trim())) {
    return "Each achievement needs a title and organization.";
  }

  const urls = [
    ["GitHub", profile.socialLinks.github],
    ["LinkedIn", profile.socialLinks.linkedin],
    ...profile.projects.flatMap((item) => [
      [`${item.title || "Project"} demo`, item.demoUrl],
      [`${item.title || "Project"} GitHub`, item.githubUrl],
    ]),
  ];
  const invalidUrl = urls.find(([, value]) => value && !isHttpUrl(value));
  return invalidUrl ? `${invalidUrl[0]} must be a valid http or https URL.` : "";
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The selected file could not be read."));
    };
    reader.onerror = () => reject(reader.error || new Error("The selected file could not be read."));
    reader.readAsDataURL(file);
  });
}

function Field({ label, value, onChange, type = "text", placeholder = "", required = false }) {
  return (
    <label className="admin-field">
      <span>{label}{required && <i aria-hidden="true"> *</i>}</span>
      <input
        type={type}
        value={value ?? ""}
        placeholder={placeholder}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextAreaField({ label, value, onChange, rows = 5, required = false }) {
  return (
    <label className="admin-field">
      <span>{label}{required && <i aria-hidden="true"> *</i>}</span>
      <textarea
        rows={rows}
        value={value ?? ""}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function ImageField({ label, value, onFile, onClear, accept = "image/*", help }) {
  return (
    <div className="admin-image-field">
      <div>
        <span className="admin-field-label">{label}</span>
        {help && <small>{help}</small>}
      </div>
      {value ? (
        <div className="admin-image-preview">
          {value.startsWith("data:image/") || /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value) ? (
            <img src={value} alt={`${label} preview`} />
          ) : (
            <span className="admin-file-placeholder">File selected</span>
          )}
          <button type="button" className="admin-button admin-button--subtle" onClick={onClear}>Remove</button>
        </div>
      ) : (
        <span className="admin-file-placeholder">No file selected</span>
      )}
      <input type="file" accept={accept} onChange={onFile} />
    </div>
  );
}

function AdminEditor() {
  const initial = readProfile();
  const [profile, setProfile] = useState(initial.profile);
  const [savedProfile, setSavedProfile] = useState(initial.profile);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [notice, setNotice] = useState(
    initial.error ? { type: "error", text: initial.error.message } : null,
  );
  const dirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);

  const update = (updater) => {
    setProfile((current) => (typeof updater === "function" ? updater(current) : { ...current, ...updater }));
    setNotice(null);
  };

  const updateItem = (collection, index, field, value) => update((current) => ({
    ...current,
    [collection]: current[collection].map((item, itemIndex) =>
      itemIndex === index ? { ...item, [field]: value } : item),
  }));

  const removeItem = (collection, index) => update((current) => ({
    ...current,
    [collection]: current[collection].filter((_, itemIndex) => itemIndex !== index),
  }));

  const addItem = (collection, item) => update((current) => ({
    ...current,
    [collection]: [...current[collection], item],
  }));

  const handleUpload = async (event, onLoaded, kind = "image") => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const isPdf = kind === "pdf";
      const validType = isPdf ? file.type === "application/pdf" : file.type.startsWith("image/");
      const maxSize = isPdf ? 1024 * 1024 : 512 * 1024;
      if (!validType) throw new Error(isPdf ? "Choose a PDF file." : "Choose an image file.");
      if (file.size > maxSize) {
        throw new Error(`Keep ${isPdf ? "PDF" : "image"} files under ${isPdf ? "1 MB" : "512 KB"} for local storage.`);
      }
      const dataUrl = await readFileAsDataUrl(file);
      onLoaded(dataUrl, file.name);
      setNotice({ type: "success", text: `${file.name} is ready for preview.` });
    } catch (error) {
      setNotice({ type: "error", text: error instanceof Error ? error.message : "The file could not be added." });
    } finally {
      input.value = "";
    }
  };

  const saveChanges = () => {
    const validationError = validateProfile(profile);
    if (validationError) {
      setNotice({ type: "error", text: validationError });
      return;
    }

    try {
      const cleanProfile = normalizeProfile(profile);
      saveProfile(cleanProfile);
      setProfile(cleanProfile);
      setSavedProfile(cleanProfile);
      setNotice({ type: "success", text: "Changes saved in this browser only." });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? `Could not save changes: ${error.message}` : "Could not save changes.",
      });
    }
  };

  const cancelChanges = () => {
    setProfile(clone(savedProfile));
    setNotice({ type: "success", text: "Unsaved changes were discarded." });
  };

  const resetProfile = () => {
    if (!window.confirm("Reset this browser's profile data to the original portfolio content?")) return;
    try {
      clearSavedProfile();
      const reset = normalizeProfile(defaultProfile);
      setProfile(reset);
      setSavedProfile(reset);
      setNotice({ type: "success", text: "Original portfolio content restored in this browser." });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? `Could not reset profile: ${error.message}` : "Could not reset profile.",
      });
    }
  };

  const sectionContent = () => {
    switch (activeSection) {
      case "personal":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>01 / IDENTITY</span><h2>Personal information</h2><p>These details appear across your public portfolio.</p></div>
            <Field label="Full name" value={profile.fullName} onChange={(value) => update({ fullName: value })} required />
            <Field label="Professional title" value={profile.professionalTitle} onChange={(value) => update({ professionalTitle: value })} required />
            <Field label="Profile username" value={profile.username} onChange={(value) => update({ username: value })} />
          </div>
        );
      case "photo":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>02 / VISUAL IDENTITY</span><h2>Profile photo</h2><p>Choose an image to replace the initials placeholder.</p></div>
            <ImageField
              label="Profile image"
              value={profile.profileImage}
              onFile={(event) => handleUpload(event, (image) => update({ profileImage: image, profileImageRemoved: false }))}
              onClear={() => update({ profileImage: "", profileImageRemoved: true })}
              help="Image files are limited to 512 KB and stored in this browser."
            />
          </div>
        );
      case "about":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>03 / STORY</span><h2>About me</h2><p>Describe your background, interests, and goals.</p></div>
            <TextAreaField label="About description" value={profile.aboutDescription} onChange={(value) => update({ aboutDescription: value })} rows={9} required />
          </div>
        );
      case "education":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>04 / LEARNING</span><h2>Education</h2><p>Edit education cards shown in your timeline.</p></div>
            {profile.education.map((item, index) => (
              <fieldset className="admin-item" key={`education-${index}`}>
                <legend>Education {String(index + 1).padStart(2, "0")}</legend>
                <Field label="Institution" value={item.institution} onChange={(value) => updateItem("education", index, "institution", value)} required />
                <Field label="Institution group" value={item.institutionGroup} onChange={(value) => updateItem("education", index, "institutionGroup", value)} />
                <Field label="Degree / course" value={item.degree} onChange={(value) => updateItem("education", index, "degree", value)} required />
                <div className="admin-field-row">
                  <Field label="University" value={item.university} onChange={(value) => updateItem("education", index, "university", value)} />
                  <Field label="Duration" value={item.duration} onChange={(value) => updateItem("education", index, "duration", value)} />
                  <Field label="CGPA" value={item.cgpa} onChange={(value) => updateItem("education", index, "cgpa", value)} />
                </div>
                <button type="button" className="admin-button admin-button--danger" onClick={() => removeItem("education", index)}>Remove education</button>
              </fieldset>
            ))}
            <button type="button" className="admin-button admin-button--subtle" onClick={() => addItem("education", { institution: "", institutionGroup: "", degree: "", university: "", duration: "", cgpa: "" })}>+ Add education</button>
          </div>
        );
      case "skills":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>05 / EXPERTISE</span><h2>Technical skills</h2><p>Update skill names and their category labels.</p></div>
            {profile.skills.map((skill, index) => (
              <div className="admin-item admin-item--compact" key={`skill-${index}`}>
                <Field label={`Skill ${String(index + 1).padStart(2, "0")}`} value={skill.name} onChange={(value) => updateItem("skills", index, "name", value)} required />
                <Field label="Category" value={skill.group} onChange={(value) => updateItem("skills", index, "group", value)} />
                <button type="button" className="admin-icon-button" aria-label={`Remove ${skill.name || "skill"}`} onClick={() => removeItem("skills", index)}>×</button>
              </div>
            ))}
            <button type="button" className="admin-button admin-button--subtle" onClick={() => addItem("skills", { name: "", group: "" })}>+ Add skill</button>
          </div>
        );
      case "projects":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>06 / WORK</span><h2>Projects</h2><p>Keep descriptions and destination URLs accurate. URLs must use http or https.</p></div>
            {profile.projects.map((project, index) => (
              <fieldset className="admin-item" key={`project-${index}`}>
                <legend>Project {String(index + 1).padStart(2, "0")}</legend>
                <Field label="Project title" value={project.title} onChange={(value) => updateItem("projects", index, "title", value)} required />
                <Field label="Category" value={project.category} onChange={(value) => updateItem("projects", index, "category", value)} />
                <TextAreaField label="Description" value={project.description} onChange={(value) => updateItem("projects", index, "description", value)} rows={3} required />
                <Field label="Live demo URL (optional)" value={project.demoUrl} onChange={(value) => updateItem("projects", index, "demoUrl", value)} placeholder="https://" />
                <Field label="GitHub URL (optional)" value={project.githubUrl} onChange={(value) => updateItem("projects", index, "githubUrl", value)} placeholder="https://" />
                <ImageField
                  label="Project screenshot"
                  value={project.image}
                  onFile={(event) => handleUpload(event, (image) => updateItem("projects", index, "image", image))}
                  onClear={() => updateItem("projects", index, "image", "")}
                  help="Image files are limited to 512 KB."
                />
                <button type="button" className="admin-button admin-button--danger" onClick={() => removeItem("projects", index)}>Remove project</button>
              </fieldset>
            ))}
            <button type="button" className="admin-button admin-button--subtle" onClick={() => addItem("projects", {
              number: String(profile.projects.length + 1).padStart(2, "0"),
              title: "",
              description: "",
              category: "Project",
              demoUrl: "",
              githubUrl: "",
              image: "",
              style: "career",
              visual: "PROJECT",
            })}>+ Add project</button>
          </div>
        );
      case "certificates":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>07 / CREDENTIALS</span><h2>Certificates</h2><p>Upload authentic certificate images; existing PDFs remain available until replaced.</p></div>
            {profile.certificates.map((certificate, index) => (
              <fieldset className="admin-item" key={`certificate-${index}`}>
                <legend>Certificate {String(index + 1).padStart(2, "0")}</legend>
                <Field label="Certificate title" value={certificate.title} onChange={(value) => updateItem("certificates", index, "title", value)} required />
                <Field label="Organization" value={certificate.organization} onChange={(value) => updateItem("certificates", index, "organization", value)} required />
                <Field label="Date" value={certificate.date} onChange={(value) => updateItem("certificates", index, "date", value)} />
                {certificate.pdf && <a className="admin-existing-file" href={certificate.pdf} target="_blank" rel="noreferrer">Open existing PDF ↗</a>}
                <ImageField
                  label="Certificate image"
                  value={certificate.image}
                  onFile={(event) => handleUpload(event, (image) => updateItem("certificates", index, "image", image))}
                  onClear={() => updateItem("certificates", index, "image", "")}
                  help="Image files are limited to 512 KB."
                />
                <button type="button" className="admin-button admin-button--danger" onClick={() => removeItem("certificates", index)}>Remove certificate</button>
              </fieldset>
            ))}
            <button type="button" className="admin-button admin-button--subtle" onClick={() => addItem("certificates", { title: "", organization: "", date: "", image: "", pdf: "" })}>+ Add certificate</button>
          </div>
        );
      case "achievements":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>08 / RECOGNITION</span><h2>Achievements</h2><p>Manage achievement text and authentic badge images.</p></div>
            {profile.achievements.map((achievement, index) => (
              <fieldset className="admin-item" key={`achievement-${index}`}>
                <legend>Achievement {String(index + 1).padStart(2, "0")}</legend>
                <Field label="Achievement title" value={achievement.title} onChange={(value) => updateItem("achievements", index, "title", value)} required />
                <Field label="Organization" value={achievement.organization} onChange={(value) => updateItem("achievements", index, "organization", value)} required />
                <Field label="Date" value={achievement.date} onChange={(value) => updateItem("achievements", index, "date", value)} />
                <ImageField
                  label="Achievement image / badge"
                  value={achievement.image}
                  onFile={(event) => handleUpload(event, (image) => updateItem("achievements", index, "image", image))}
                  onClear={() => updateItem("achievements", index, "image", "")}
                  help="Image files are limited to 512 KB."
                />
                <button type="button" className="admin-button admin-button--danger" onClick={() => removeItem("achievements", index)}>Remove achievement</button>
              </fieldset>
            ))}
            <button type="button" className="admin-button admin-button--subtle" onClick={() => addItem("achievements", { title: "", organization: "", date: "", image: "" })}>+ Add achievement</button>
          </div>
        );
      case "social":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>09 / CONNECTIONS</span><h2>Social links</h2><p>Use full profile URLs beginning with https://.</p></div>
            <Field label="GitHub profile" value={profile.socialLinks.github} onChange={(value) => update({ socialLinks: { ...profile.socialLinks, github: value } })} placeholder="https://github.com/username" />
            <Field label="LinkedIn profile" value={profile.socialLinks.linkedin} onChange={(value) => update({ socialLinks: { ...profile.socialLinks, linkedin: value } })} placeholder="https://linkedin.com/in/username" />
          </div>
        );
      case "resume":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>10 / DOCUMENT</span><h2>Resume</h2><p>A download appears on the public portfolio only when a file is selected.</p></div>
            <Field label="Download name" value={profile.resume.name} onChange={(value) => update({ resume: { ...profile.resume, name: value } })} />
            <ImageField
              label="Resume PDF"
              value={profile.resume.file}
              accept="application/pdf"
              onFile={(event) => handleUpload(event, (file, name) => update({ resume: { name, file } }), "pdf")}
              onClear={() => update({ resume: { ...profile.resume, file: "" } })}
              help="PDF files are limited to 1 MB and saved in this browser."
            />
          </div>
        );
      case "settings":
        return (
          <div className="admin-panel">
            <div className="admin-panel-heading"><span>11 / PREFERENCES</span><h2>Settings</h2><p>Control presentation motion and local demo data.</p></div>
            <label className="admin-toggle">
              <span><strong>Portfolio animations</strong><small>System reduced-motion preferences are always respected.</small></span>
              <input
                type="checkbox"
                checked={profile.settings.animationsEnabled}
                onChange={(event) => update({ settings: { ...profile.settings, animationsEnabled: event.target.checked } })}
              />
            </label>
            <div className="admin-security-note">
              <strong>Local-only editor</strong>
              <p>Edits are stored in this browser only. Production remains locked until an existing server-backed authentication system is available.</p>
            </div>
          </div>
        );
      default:
        return (
          <div className="admin-panel admin-dashboard-panel">
            <div className="admin-panel-heading"><span>PROFILE CONTROL CENTER</span><h2>Welcome back, {profile.fullName.split(" ")[0] || "there"}.</h2><p>Edit your portfolio in this browser and preview changes as you go.</p></div>
            <div className="admin-stat-grid">
              <div><strong>{profile.projects.length}</strong><span>Projects</span></div>
              <div><strong>{profile.skills.length}</strong><span>Skills</span></div>
              <div><strong>{profile.certificates.length}</strong><span>Certificates</span></div>
            </div>
            <div className="admin-dashboard-photo">
              <div className="admin-dashboard-photo-copy">
                <span>PROFILE PHOTO</span>
                <strong>Update your profile image</strong>
                <small>Preview updates immediately. Save Changes stores it in this browser.</small>
              </div>
              <ImageField
                label="Profile photo"
                value={profile.profileImage}
                onFile={(event) => handleUpload(event, (image) => update({ profileImage: image, profileImageRemoved: false }))}
                onClear={() => update({ profileImage: "", profileImageRemoved: true })}
                help="Image files are limited to 512 KB."
              />
            </div>
            <div className="admin-security-note">
              <strong>Local demo storage</strong>
              <p>Saved changes affect this browser only. They are not published to other visitors and are not sent to a backend.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <a className="admin-brand" href="/" aria-label="Return to portfolio">
          <span className="admin-brand-mark">GP</span>
          <span>PROFILE<span>STUDIO</span></span>
        </a>
        <div className="admin-topbar-status"><span /> LOCAL EDITOR · NOT PUBLISHED</div>
        <a className="admin-back-link" href="/">View portfolio ↗</a>
      </header>

      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="admin-sidebar-title">WORKSPACE</div>
          <nav aria-label="Profile editor sections">
            {navigation.map(([id, label], index) => (
              <button
                key={id}
                type="button"
                className={`admin-nav-item${activeSection === id ? " is-active" : ""}`}
                onClick={() => setActiveSection(id)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>{label}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-user">
            <div className="admin-avatar">{profile.profileImage ? <img src={profile.profileImage} alt="" /> : profile.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</div>
            <div><strong>{profile.fullName}</strong><span>Portfolio owner</span></div>
          </div>
        </aside>

        <main className="admin-main">
          <div className="admin-page-heading">
            <div><p>PROFILE STUDIO <span>/</span> {navigation.find(([id]) => id === activeSection)?.[1].toUpperCase()}</p><h1>{navigation.find(([id]) => id === activeSection)?.[1]}</h1></div>
            <span className={`admin-dirty-indicator${dirty ? " is-dirty" : ""}`}>{dirty ? "UNSAVED CHANGES" : "ALL CHANGES SAVED"}</span>
          </div>
          <div className="admin-demo-notice" role="note">
            <strong>LOCAL DEMO</strong>
            <span>No profile-management or authentication API is documented or configured. Changes stay in this browser and are not published.</span>
          </div>
          {notice && <div className={`admin-notice admin-notice--${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>{notice.text}</div>}
          {sectionContent()}
          <div className="admin-action-bar">
            <button type="button" className="admin-button admin-button--danger" onClick={resetProfile}>Reset</button>
            <div>
              <button type="button" className="admin-button admin-button--subtle" onClick={cancelChanges} disabled={!dirty}>Cancel</button>
              <button type="button" className="admin-button admin-button--primary" onClick={saveChanges}>Save Changes</button>
            </div>
          </div>
        </main>

        <aside className="admin-preview">
          <div className="admin-preview-heading"><span>LIVE PREVIEW</span><span className="admin-live-dot">● LIVE</span></div>
          <div className="admin-preview-window">
            <div className="admin-preview-nav"><span>GP</span><strong>{profile.fullName || "Your name"}</strong><small>PORTFOLIO / 2026</small></div>
            <div className="admin-preview-hero">
              {profile.profileImage ? <img src={profile.profileImage} alt="" /> : <div className="admin-preview-initials">{profile.fullName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("") || "GP"}</div>}
              <span className="admin-preview-kicker">HELLO, I&apos;M</span>
              <h2>{profile.fullName || "Your name"}</h2>
              <p className="admin-preview-title">{profile.professionalTitle || "Your professional title"}</p>
              <p className="admin-preview-about">{profile.aboutDescription || "Your about description will appear here."}</p>
              <span className="admin-preview-link">Explore projects ↗</span>
            </div>
            <div className="admin-preview-section">
              <span>TECHNICAL PROFILE</span>
              <div>{profile.skills.slice(0, 8).map((skill, index) => <small key={`${skill.name}-${index}`}>{skill.name || "New skill"}</small>)}</div>
            </div>
            <div className="admin-preview-section">
              <span>SELECTED WORK</span>
              {profile.projects.slice(0, 2).map((project, index) => (
                <article className="admin-preview-project" key={`${project.title}-${index}`}>
                  {project.image && <img src={project.image} alt="" />}
                  <strong>{project.title || "New project"}</strong>
                  <small>{project.description || "Project description"}</small>
                </article>
              ))}
            </div>
          </div>
          <p className="admin-preview-footnote">Preview updates as you edit. Save stores changes in this browser only.</p>
        </aside>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(
    window.location.hostname.replace(/^\[|\]$/g, ""),
  );
  if (!import.meta.env.DEV || !isLocalhost) {
    return (
      <main className="admin-locked-page">
        <div className="admin-locked-card">
          <span>PROFILE STUDIO</span>
          <h1>Sign-in required</h1>
          <p>No authentication system or profile API is configured. The editor is available only on localhost until secure server-backed access is provided.</p>
          <a href="/">Return to portfolio</a>
        </div>
      </main>
    );
  }
  return <AdminEditor />;
}
