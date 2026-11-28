export const profileStorageKey = "gujjeli-prathyaksha-profile-v1";
const previousDefaultTitle = "MERN Stack Development & AI Integration";
const certificateOfExcellenceImage = "/certificates/certificate-of-excellence.jpeg";

export const defaultProfile = {
  fullName: "Gujjeli Prathyaksha",
  username: "@gujjeliprathyaksha",
  professionalTitle: "MERN Stack Developer | AI Integration Enthusiast",
  profileImage: "/profile-photo.webp",
  profileImageRemoved: false,
  aboutDescription:
    "Motivated Electronics and Communication Engineering (ECE) student with a strong interest in hardware engineering, electronic circuits, PCB design, and embedded systems. I have basic knowledge of electronic components and digital electronics, and a willingness to learn new technologies and develop practical engineering skills. I'm seeking an opportunity to apply my technical knowledge and contribute to innovative hardware solutions.",
  education: [
    {
      institution: "SIVA SIMHADHRI ENGINEERING COLLEGE",
      institutionGroup: "Simhadri Educational Group of Institutions",
      degree: "B.Tech Electronics and Communication Engineering",
      university: "JNTUGV",
      duration: "December 2021 – December 2025",
      cgpa: "7.34",
    },
  ],
  skills: [
    { name: "MongoDB", group: "MERN stack" },
    { name: "Express.js", group: "MERN stack" },
    { name: "React", group: "MERN stack" },
    { name: "Node.js", group: "MERN stack" },
    { name: "JavaScript", group: "Language" },
    { name: "AI Integration", group: "Professional focus" },
    { name: "HTML & CSS", group: "Frontend" },
    { name: "Electronic Components", group: "Basic knowledge" },
    { name: "Digital Electronics", group: "Basic knowledge" },
    { name: "PCB Design", group: "Area of interest" },
    { name: "Embedded Systems", group: "Area of interest" },
    { name: "Hardware Engineering", group: "Area of interest" },
    { name: "NodeMCU", group: "Project experience" },
  ],
  projects: [
    {
      number: "01",
      title: "ECE Career Hub",
      description:
        "Career guidance for ECE students, with career paths, skills, roadmaps, and preparation resources.",
      category: "Career platform",
      demoUrl: "https://ece-career-hub-frontend.onrender.com",
      githubUrl: "https://github.com/gujjeliprathyaksha/ece-career-hub",
      image: "/projects/ece-career-hub.png",
      style: "career",
      visual: "ECE",
    },
    {
      number: "02",
      title: "AI Career Co-Pilot",
      description:
        "An AI career companion for career planning, resume improvement, interview practice, and professional growth.",
      category: "AI · Career",
      demoUrl: "https://ai-career-co-piolet.onrender.com",
      githubUrl: "https://github.com/gujjeliprathyaksha/AI-career-co-pilolet",
      image: "/projects/ai-career-co-pilot.png",
      style: "copilot",
      visual: "AI",
    },
    {
      number: "03",
      title: "Habit Tracker",
      description:
        "A MERN habit tracker with a dashboard for keeping track of habits and daily progress.",
      category: "Productivity",
      githubUrl: "https://github.com/gujjeliprathyaksha/HABIT----TRACKER",
      style: "habit",
      visual: "01—30",
    },
    {
      number: "04",
      title: "Mini E-Commerce",
      description: "A mini e-commerce storefront built as a MERN project.",
      category: "Web application",
      demoUrl: "https://mini-ecomerce-1-pdjt.onrender.com",
      githubUrl: "https://github.com/gujjeliprathyaksha/mini-ecomerce",
      image: "/projects/mini-e-commerce.png",
      style: "commerce",
      visual: "SHOP",
    },
    {
      number: "05",
      title: "Home Automation System",
      description: "A home automation system using NodeMCU.",
      category: "IoT · Hardware",
      githubUrl: "https://github.com/gujjeliprathyaksha",
      githubLabel: "GitHub profile",
      style: "automation",
      visual: "HOME / ON",
    },
  ],
  certificates: [
    {
      title: "Server-side Programming with Node.js for Beginners",
      organization: "Infosys Springboard",
      date: "November 21, 2026",
      image: "",
      pdf: "/certificates/server-side-programming-nodejs.pdf",
    },
    {
      title: "Learning MongoDB",
      organization: "Infosys Springboard",
      date: "November 22, 2026",
      image: "",
      pdf: "/certificates/learning-mongodb.pdf",
    },
    {
      title: "Certificate of Excellence",
      organization: "Fyinity Innovations",
      date: "September 2026",
      image: certificateOfExcellenceImage,
      pdf: "",
    },
  ],
  achievements: [
    {
      title: "Top Performer of the Month",
      date: "September 2026",
      organization: "Fyinity Innovations LLP",
      image: "",
    },
  ],
  socialLinks: {
    github: "https://github.com/gujjeliprathyaksha",
    linkedin: "https://www.linkedin.com/in/gujjeli-prathyaksha-954a46355/",
  },
  resume: {
    name: "Resume",
    file: "",
  },
  settings: {
    animationsEnabled: true,
  },
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function mergeItems(value, defaults) {
  if (!Array.isArray(value)) return clone(defaults);
  return value.map((item, index) => ({
    ...(defaults[index] ?? {}),
    ...(item && typeof item === "object" ? item : {}),
  }));
}

export function normalizeProfile(value) {
  const saved = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  const profileImageRemoved = saved.profileImageRemoved === true;
  const certificates = mergeItems(saved.certificates, defaultProfile.certificates).map((certificate) =>
    certificate.title === "Certificate of Excellence" && !certificate.image
      ? { ...certificate, image: certificateOfExcellenceImage }
      : certificate,
  );

  return {
    ...clone(defaultProfile),
    ...saved,
    profileImage: profileImageRemoved
      ? ""
      : typeof saved.profileImage === "string" && saved.profileImage
        ? saved.profileImage
        : defaultProfile.profileImage,
    profileImageRemoved,
    professionalTitle: saved.professionalTitle === previousDefaultTitle
      ? defaultProfile.professionalTitle
      : saved.professionalTitle ?? defaultProfile.professionalTitle,
    education: mergeItems(saved.education, defaultProfile.education),
    skills: mergeItems(saved.skills, defaultProfile.skills),
    projects: mergeItems(saved.projects, defaultProfile.projects),
    certificates,
    achievements: mergeItems(saved.achievements, defaultProfile.achievements),
    socialLinks: { ...defaultProfile.socialLinks, ...(saved.socialLinks ?? {}) },
    resume: { ...defaultProfile.resume, ...(saved.resume ?? {}) },
    settings: { ...defaultProfile.settings, ...(saved.settings ?? {}) },
  };
}

export function readProfile() {
  try {
    const stored = window.localStorage.getItem(profileStorageKey);
    if (!stored) return { profile: clone(defaultProfile), error: null };
    return { profile: normalizeProfile(JSON.parse(stored)), error: null };
  } catch (error) {
    console.error("Could not load the saved portfolio profile.", error);
    return {
      profile: clone(defaultProfile),
      error: error instanceof Error ? error : new Error("Saved profile data could not be read."),
    };
  }
}

export function saveProfile(profile) {
  window.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
}

export function clearSavedProfile() {
  window.localStorage.removeItem(profileStorageKey);
}
