import { useEffect, useState } from "react";
import { profileStorageKey, readProfile } from "./profileData.js";

const links = [
  ["Home", "home"],
  ["About", "about"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Education", "education"],
  ["Resume", "resume"],
  ["Fellowship", "fellowship"],
  ["Achievements", "achievements"],
  ["Certificates", "certificates"],
  ["Contact", "contact"],
];

const fellowshipLetter = {
  title: "Aarohan AI Fellowship Welcome Letter",
  organization: "Fyinity Innovations LLP",
  date: "2026",
  image: null,
};

function ArrowIcon({ diagonal = false }) {
  return (
    <svg
      aria-hidden="true"
      className={diagonal ? "arrow-icon arrow-icon--diagonal" : "arrow-icon"}
      viewBox="0 0 20 20"
      fill="none"
    >
      <path d="M4.5 10h10.75M10.5 4.75 15.75 10l-5.25 5.25" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg aria-hidden="true" className="github-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.67 2.57 1.19 3.2.9.1-.7.38-1.19.7-1.46-2.47-.28-5.06-1.24-5.06-5.51 0-1.22.44-2.21 1.14-2.99-.11-.28-.5-1.42.11-2.95 0 0 .93-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.04-1.14 3.04-1.14.61 1.53.23 2.67.11 2.95.71.78 1.14 1.77 1.14 2.99 0 4.28-2.59 5.22-5.07 5.5.4.35.76 1.02.76 2.06v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" className="social-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5.2 3.2a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 0 1 4.2 0ZM1.3 7.3h3.7V22H1.3V7.3Zm6 0h3.5v2h.1c.5-1 1.8-2.3 3.8-2.3 4 0 4.8 2.6 4.8 6V22h-3.7v-8c0-1.9 0-4.2-2.6-4.2s-3 2-3 4.1V22H7.3V7.3Z" />
    </svg>
  );
}

function BrandMark() {
  return (
    <a className="brand" href="#home" aria-label="Gujjeli Prathyaksha, home">
      <span className="brand-mark">GP</span>
      <span className="brand-name">prathyaksha<span>.</span></span>
    </a>
  );
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [failedProjectImages, setFailedProjectImages] = useState({});
  const [profile, setProfile] = useState(() => readProfile().profile);
  const [activeSection, setActiveSection] = useState("home");
  const [typedTitle, setTypedTitle] = useState(profile.professionalTitle);
  const nameParts = profile.fullName.trim().split(/\s+/);
  const firstName = nameParts.shift() || profile.fullName;
  const lastName = nameParts.join(" ");
  const shortAbout = profile.aboutDescription.trim().match(/^[\s\S]*?[.!?](?:\s|$)/)?.[0].trim()
    || profile.aboutDescription;

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const syncProfile = (event) => {
      if (event.key === null || event.key === profileStorageKey) {
        setProfile(readProfile().profile);
      }
    };
    window.addEventListener("storage", syncProfile);
    return () => window.removeEventListener("storage", syncProfile);
  }, []);

  useEffect(() => {
    document.title = `${profile.fullName} — Developer Portfolio`;
    document.documentElement.dataset.animations = profile.settings.animationsEnabled ? "on" : "off";
  }, [profile.fullName, profile.settings.animationsEnabled]);

  useEffect(() => {
    const title = profile.professionalTitle;
    if (!profile.settings.animationsEnabled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedTitle(title);
      return undefined;
    }

    let position = 0;
    setTypedTitle("");
    const timer = window.setInterval(() => {
      position += 1;
      setTypedTitle(title.slice(0, position));
      if (position >= title.length) window.clearInterval(timer);
    }, 34);
    return () => window.clearInterval(timer);
  }, [profile.professionalTitle, profile.settings.animationsEnabled]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    const sections = [...document.querySelectorAll("main > section")];
    const shouldReveal = profile.settings.animationsEnabled
      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealObserver = shouldReveal
      ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 })
      : null;

    const activeObserver = new IntersectionObserver((entries) => {
      const visibleSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visibleSection) setActiveSection(visibleSection.target.id);
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.25, 0.5] });

    sections.forEach((section) => {
      if (revealObserver) {
        section.classList.add("scroll-reveal");
        revealObserver.observe(section);
      }
      if (section.id) activeObserver.observe(section);
    });

    return () => {
      revealObserver?.disconnect();
      activeObserver.disconnect();
      sections.forEach((section) => section.classList.remove("scroll-reveal", "is-visible"));
    };
  }, [profile.settings.animationsEnabled]);

  useEffect(() => {
    if (!selectedDocument) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSelectedDocument(null);
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [selectedDocument]);

  return (
    <>
      <header className="site-header">
        <nav className="nav-shell container" aria-label="Main navigation">
          <BrandMark />
          <button
            className={`menu-toggle${menuOpen ? " is-open" : ""}`}
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <div className={`nav-links${menuOpen ? " nav-links--open" : ""}`}>
            {links.map(([label, target]) => (
              <a
                href={`#${target}`}
                key={target}
                onClick={closeMenu}
                className={`nav-link${activeSection === target ? " nav-link--active" : ""}`}
              >
                {label}
              </a>
            ))}
            <a className="nav-contact" href="#contact" onClick={closeMenu}>
              Let&apos;s talk <ArrowIcon diagonal />
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section className={`hero section-shell${profile.settings.animationsEnabled ? "" : " motion-disabled"}`} id="home">
          <div className="hero-glow hero-glow--cyan" />
          <div className="hero-glow hero-glow--violet" />
          <div className="hero-particles" aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => <span className="hero-particle" key={index} />)}
          </div>
          <div className="container hero-grid">
            <div className="hero-copy hero-copy--reveal">
              <div className="eyebrow"><span className="status-dot" /> OPEN TO OPPORTUNITIES</div>
              <p className="hero-pretitle">Hello, I&apos;m</p>
              <h1>{firstName}<br /><span>{lastName}</span><i>.</i></h1>
              <p className="hero-role" aria-label={profile.professionalTitle}>
                <span className="typed-title" aria-hidden="true">{typedTitle}</span><span className="typing-caret" aria-hidden="true" />
              </p>
              <p className="hero-description">{shortAbout}</p>
              <div className="hero-actions">
                <a className="button button--primary" href="#projects">
                  Explore projects <ArrowIcon />
                </a>
                <a className="button button--quiet" href="#about">
                  Get to know me <span className="button-plus">↗</span>
                </a>
              </div>
              <div className="hero-socials" aria-label="Social profiles">
                <a className="profile-social-button" href={profile.socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
                  <GitHubIcon />
                  <span>GitHub</span>
                  <ArrowIcon diagonal />
                </a>
                <a className="profile-social-button" href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                  <ArrowIcon diagonal />
                </a>
              </div>
            </div>
            <div className="hero-portrait-wrap" aria-label="Profile photo or initials placeholder">
              <div className="portrait-orbit portrait-orbit--one" />
              <div className="portrait-orbit portrait-orbit--two" />
              <div className={`portrait-card${profile.profileImage ? " portrait-card--photo" : ""}`}>
                <div className="portrait-topline"><span>PROFILE / 01</span><span>ECE · MERN</span></div>
                {profile.profileImage ? (
                  <img className="portrait-photo" src={profile.profileImage} alt={profile.fullName} />
                ) : (
                  <div className="portrait-initials">{getInitials(profile.fullName)}</div>
                )}
                <div className="portrait-caption">
                  <span className="portrait-caption-line" />
                  <span>{profile.fullName}<br />MERN STACK · AI INTEGRATION</span>
                </div>
                <span className="portrait-cross portrait-cross--one">+</span>
                <span className="portrait-cross portrait-cross--two">+</span>
              </div>
              <div className="floating-chip floating-chip--mern"><span>✳</span> MERN STACK</div>
              <div className="floating-chip floating-chip--ai"><span>✦</span> AI INTEGRATION</div>
            </div>
          </div>
          <div className="container hero-bottom">
            <span>PAD̄ERU, ANDHRA PRADESH</span>
            <a href="#about">SCROLL TO EXPLORE <span>↓</span></a>
          </div>
        </section>

        <section className="section section-about" id="about">
          <div className="container">
            <div className="section-heading">
              <p className="section-kicker">01 / A LITTLE ABOUT ME</p>
              <h2>Engineer at heart.<br /><span className="text-gradient">Curious by nature.</span></h2>
            </div>
            <div className="about-grid">
              <article className="about-bio-card">
                <div className="about-card-top">
                  <span className="section-kicker">MY STORY</span>
                  <span className="about-card-symbol" aria-hidden="true">✳</span>
                </div>
                <p className="about-bio">{profile.aboutDescription}</p>
                <a className="text-link" href="#projects">Explore my projects <ArrowIcon /></a>
              </article>
              <aside className="profile-card" aria-label="Profile details">
                <div className="profile-card-header">
                  <div className="profile-avatar" aria-hidden="true">
                    {profile.profileImage ? (
                      <img src={profile.profileImage} alt="" />
                    ) : getInitials(profile.fullName)}
                  </div>
                  <div>
                    <span className="profile-eyebrow">PROFILE / 01</span>
                    <h3>{profile.fullName}</h3>
                    <p className="profile-username">{profile.username}</p>
                  </div>
                </div>
                <div className="profile-facts">
                  <div className="profile-fact">
                    <span>PROFESSIONAL FOCUS</span>
                    <strong>{profile.professionalTitle}</strong>
                  </div>
                  <div className="profile-fact">
                    <span>FELLOWSHIP</span>
                    <strong>Aarohan AI Fellowship 2026</strong>
                    <small>Paderu</small>
                  </div>
                  <div className="profile-fact profile-fact--languages">
                    <span>LANGUAGES</span>
                    <div className="language-chips">
                      <span>English</span>
                      <span>Telugu</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className="section section-skills" id="skills">
          <div className="container">
            <div className="section-heading section-heading--row">
              <div>
                <p className="section-kicker">02 / TECHNICAL PROFILE</p>
                <h2>Software meets <span className="text-gradient">electronics.</span></h2>
              </div>
              <p className="heading-aside">MERN and AI focus, alongside<br />electronics foundations and interests.</p>
            </div>
            <div className="skills-grid">
              {profile.skills.map((skill, index) => (
                <div className="skill-card" key={skill.name}>
                  <span className="skill-index">{String(index + 1).padStart(2, "0")}</span>
                  <div className="skill-card-bottom">
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-group">{skill.group}</span>
                  </div>
                  <span className="skill-spark">✳</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-projects" id="projects">
          <div className="container">
            <div className="section-heading section-heading--row">
              <div>
                <p className="section-kicker">03 / SELECTED WORK</p>
                <h2>Ideas into <span className="text-gradient">projects.</span></h2>
              </div>
              <p className="heading-aside">A collection of experiments,<br />learning, and things made real.</p>
            </div>
            <div className="projects-grid">
              {profile.projects.map((project) => {
                const previewImage = project.image && !failedProjectImages[project.image]
                  ? project.image
                  : "";
                return (
                  <article className="project-card" key={project.number}>
                    <div className={`project-visual project-visual--${project.style}${previewImage ? " project-visual--image" : ""}`}>
                      {previewImage ? (
                        <img
                          className="project-preview-image"
                          src={previewImage}
                          alt={`Screenshot preview of ${project.title}`}
                          loading="lazy"
                          decoding="async"
                          onError={() => setFailedProjectImages((current) => ({ ...current, [previewImage]: true }))}
                        />
                      ) : (
                        <>
                          <div className="project-visual-grid" />
                          <span className="project-visual-label">{project.visual}</span>
                        </>
                      )}
                      <span className="project-visual-index">{project.number} / 05</span>
                      <span className="project-visual-mark" aria-hidden="true">↗</span>
                    </div>
                    <div className="project-content">
                      <div className="project-meta"><span>{project.category}</span><span>{project.number}</span></div>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      <div className="project-actions">
                        {project.demoUrl ? (
                          <a
                            className="project-action project-action--primary"
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.title} live demo in a new tab`}
                          >
                            Live Demo <ArrowIcon diagonal />
                          </a>
                        ) : (
                          <span className="project-action project-action--unavailable">No live demo</span>
                        )}
                        {project.githubUrl && (
                          <a
                            className="project-action project-action--github"
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${project.title} ${project.githubLabel ?? "GitHub repository"} in a new tab`}
                          >
                            <GitHubIcon /> {project.githubLabel ?? "GitHub"}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section section-journey" id="education">
          <div className="container">
            <div className="section-heading">
              <p className="section-kicker">04 / EDUCATION &amp; LEARNING</p>
              <h2>Built on a foundation<br /><span className="text-gradient">of learning.</span></h2>
            </div>
            <div className="education-timeline">
              {profile.education.map((education, index) => (
                <article className="education-entry" key={`${education.institution}-${index}`}>
                  <div className="education-date">{education.duration}</div>
                  <div className="education-axis"><span /></div>
                  <div className="education-card">
                    <div className="education-card-top">
                      <span className="education-type">{education.degree}</span>
                      <span className="education-score">CGPA <strong>{education.cgpa}</strong></span>
                    </div>
                    <h3>{education.institution}</h3>
                    <p className="education-group">{education.institutionGroup}</p>
                    <div className="education-meta">
                      <span>{education.university}</span>
                      <span>{education.degree}</span>
                    </div>
                  </div>
                </article>
              ))}
              <article className="education-entry">
                <div className="education-date">2026</div>
                <div className="education-axis"><span /></div>
                <div className="education-card education-card--fellowship">
                  <div className="education-card-top">
                    <span className="education-type">FELLOWSHIP</span>
                    <span className="education-tag">AI / 2026</span>
                  </div>
                  <h3>Aarohan AI Fellowship</h3>
                  <p className="education-group">Paderu</p>
                  <div className="education-meta">
                    <span>MERN Stack Development</span>
                    <span>AI Integration</span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section section-fellowship" id="fellowship">
          <div className="container">
            <div className="section-heading section-heading--row">
              <div>
                <p className="section-kicker">05 / FELLOWSHIP</p>
                <h2>Learning by <span className="text-gradient">building.</span></h2>
              </div>
              <p className="heading-aside">A six-month program in modern<br />full-stack development and AI.</p>
            </div>
            <article className="fellowship-card">
              <div className="fellowship-monogram" aria-hidden="true">AI<span>×</span></div>
              <div className="fellowship-content">
                <div className="fellowship-topline">
                  <span className="fellowship-label">AAROHAN / 2026</span>
                  <span className="fellowship-duration">SIX-MONTH PROGRAM</span>
                </div>
                <h3>Aarohan AI Fellowship</h3>
                <p className="fellowship-track">MERN Stack Development with Artificial Intelligence</p>
                <div className="fellowship-meta">
                  <div><span>ORGANIZATION</span><strong>Fyinity Innovations LLP</strong></div>
                  <div><span>ASSOCIATION</span><strong>ITDA Paderu</strong></div>
                  <div><span>LOCATION</span><strong>Paderu</strong></div>
                </div>
              </div>
              <span className="fellowship-orbit fellowship-orbit--one" aria-hidden="true" />
              <span className="fellowship-orbit fellowship-orbit--two" aria-hidden="true" />
            </article>
            <article className="fellowship-document">
              <div className="fellowship-document-preview">
                {fellowshipLetter.image ? (
                  <img src={fellowshipLetter.image} alt={fellowshipLetter.title} loading="lazy" />
                ) : (
                  <div className="certificate-image-pending">
                    <span>ORIGINAL LETTER IMAGE REQUIRED</span>
                  </div>
                )}
              </div>
              <div className="fellowship-document-copy">
                <p className="fellowship-document-label">WELCOME LETTER · NOT A CERTIFICATE</p>
                <h3>{fellowshipLetter.title}</h3>
                <p>{fellowshipLetter.organization} · {fellowshipLetter.date}</p>
                <button
                  className="certificate-view-button"
                  type="button"
                  disabled={!fellowshipLetter.image}
                  onClick={() => setSelectedDocument(fellowshipLetter)}
                >
                  View Letter <ArrowIcon diagonal />
                </button>
              </div>
            </article>
          </div>
        </section>

        <section className="section section-achievements" id="achievements">
          <div className="container">
            <div className="section-heading">
              <p className="section-kicker">06 / ACHIEVEMENTS</p>
              <h2>Recognition for <span className="text-gradient">the work.</span></h2>
            </div>
            {profile.achievements.map((achievement) => (
              <article className="achievement-card" key={`${achievement.title}-${achievement.date}`}>
                <div className="achievement-date-mark">
                  <span>DATE</span>
                  <strong>{achievement.date.slice(0, 3).toUpperCase()}</strong>
                  <span>{achievement.date.slice(-4)}</span>
                </div>
                <div className="achievement-copy">
                  <p className="achievement-eyebrow">{achievement.title.toUpperCase()} / {achievement.date.toUpperCase()}</p>
                  <h3>{achievement.title}</h3>
                  <p>{achievement.organization}</p>
                </div>
                <div className="achievement-badge-slot">
                  {achievement.image ? (
                    <img src={achievement.image} alt={`${achievement.title} badge`} />
                  ) : (
                    <span>ORIGINAL BADGE IMAGE<br />REQUIRED</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section section-certificates" id="certificates">
          <div className="container">
            <div className="section-heading section-heading--row">
              <div>
                <p className="section-kicker">07 / CERTIFICATES</p>
                <h2>Learning, <span className="text-gradient">documented.</span></h2>
              </div>
              <p className="heading-aside">Original certificates and documents<br />from my learning journey.</p>
            </div>
            <div className="certificates-grid">
              {profile.certificates.map((certificate, index) => (
                <article className="certificate-card" key={certificate.title}>
                  <div className="certificate-preview">
                    {certificate.image ? (
                      <img src={certificate.image} alt={certificate.title} loading="lazy" />
                    ) : certificate.pdf ? (
                      <iframe
                        className="certificate-pdf-preview"
                        src={`${certificate.pdf}#toolbar=0&navpanes=0&scrollbar=0`}
                        title={`${certificate.title} preview`}
                        loading="lazy"
                      />
                    ) : (
                      <div className="certificate-image-pending">
                        <span>ORIGINAL IMAGE REQUIRED</span>
                      </div>
                    )}
                    <span className="certificate-number">CERTIFICATE / {String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="certificate-card-content">
                    <p className="certificate-organization">{certificate.organization}</p>
                    <h3>{certificate.title}</h3>
                    <p className="certificate-date">{certificate.date}</p>
                    <button
                      className="certificate-view-button"
                      type="button"
                      disabled={!certificate.image && !certificate.pdf}
                      onClick={() => setSelectedDocument(certificate)}
                    >
                      {certificate.image || certificate.pdf ? (
                        <>View Certificate <ArrowIcon diagonal /></>
                      ) : (
                        "Original certificate file not available"
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {selectedDocument && (
          <div
            className="certificate-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="document-modal-title"
            onClick={(event) => {
              if (event.target === event.currentTarget) setSelectedDocument(null);
            }}
          >
            <div className={`certificate-modal-content${selectedDocument.pdf ? " certificate-modal-content--pdf" : ""}`}>
              <div className="certificate-modal-header">
                <div>
                  <p>{selectedDocument.organization} · {selectedDocument.date}</p>
                  <h2 id="document-modal-title">{selectedDocument.title}</h2>
                </div>
                <button
                  className="certificate-modal-close"
                  type="button"
                  aria-label="Close document preview"
                  onClick={() => setSelectedDocument(null)}
                >
                  ×
                </button>
              </div>
              {selectedDocument.image ? (
                <img src={selectedDocument.image} alt={selectedDocument.title} />
              ) : (
                <iframe
                  className="certificate-modal-pdf"
                  src={`${selectedDocument.pdf}#toolbar=1&navpanes=0`}
                  title={selectedDocument.title}
                />
              )}
            </div>
          </div>
        )}

        <section className="section section-resume" id="resume">
          <div className="container">
            <div className="resume-panel">
              <div className="resume-copy">
                <p className="section-kicker">08 / RESUME</p>
                <h2>A quick look at<br /><span className="text-gradient">my journey.</span></h2>
                <p>
                  My resume will be available to download here once the original file is added.
                </p>
              </div>
              <div className="resume-file-area">
                {profile.resume.file ? (
                  <a className="resume-download" href={profile.resume.file} download={profile.resume.name || "Resume"}>
                    <span className="resume-file-icon" aria-hidden="true">PDF</span>
                    <span><strong>Download {profile.resume.name || "Resume"}</strong><small>PDF document</small></span>
                    <span className="resume-download-arrow" aria-hidden="true">↓</span>
                  </a>
                ) : (
                  <div className="resume-placeholder" aria-label="Resume file not available">
                    <span className="resume-file-icon" aria-hidden="true">PDF</span>
                    <span><strong>Resume not available yet</strong><small>No resume file has been added.</small></span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="section section-contact" id="contact">
          <div className="container contact-inner">
            <p className="section-kicker">09 / CONTACT</p>
            <h2>Let&apos;s start a<br /><span className="text-gradient">conversation.</span></h2>
            <p className="contact-description">
              Connect with me through my professional profiles.
            </p>
            <div className="contact-panel">
              <div className="contact-panel-copy">
                <span className="contact-panel-index">AVAILABLE VIA</span>
                <h3>Find me online.</h3>
                <p>For professional conversations, collaborations, and opportunities.</p>
              </div>
              <div className="contact-socials" aria-label="Social profiles">
                <a className="contact-social-card" href={profile.socialLinks.github} target="_blank" rel="noreferrer">
                  <span className="contact-social-icon"><GitHubIcon /></span>
                  <span className="contact-social-copy"><strong>GitHub</strong><small>@gujjeliprathyaksha</small></span>
                  <ArrowIcon diagonal />
                </a>
                <a className="contact-social-card" href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer">
                  <span className="contact-social-icon"><LinkedInIcon /></span>
                  <span className="contact-social-copy"><strong>LinkedIn</strong><small>Gujjeli Prathyaksha</small></span>
                  <ArrowIcon diagonal />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-layout">
          <div className="footer-main">
            <div className="footer-identity">
              <a className="footer-name" href="#home">{profile.fullName}</a>
              <span>Developer portfolio</span>
            </div>
            <nav className="footer-navigation" aria-label="Footer navigation">
              {links.map(([label, target]) => (
                <a href={`#${target}`} key={target}>{label}</a>
              ))}
            </nav>
            <div className="footer-socials">
              <a href={profile.socialLinks.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
                <GitHubIcon />
              </a>
              <a href={profile.socialLinks.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile">
                <LinkedInIcon />
              </a>
              <a className="footer-back-top" href="#home">Back to top <span aria-hidden="true">↑</span></a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {profile.fullName}. All rights reserved.</span>
            <span>DESIGNED &amp; BUILT WITH CURIOSITY</span>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
