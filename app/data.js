export const awards = [
  {
    sub: "University of Asia Pacific, Department of CSE",
    year: "2024",
    title: "Dean's List, Spring 2024",
    "credentialUrl": "https://drive.google.com/file/d/1NCdPu612uJTVg_neZ-R5XfD6tKYKE3nv/view?usp=sharing"
  },
  {
    sub: "University of Asia Pacific, Department of CSE",
    year: "2025",
    title: "Dean's List, Fall 2024",
    "credentialUrl": "https://drive.google.com/file/d/1bxYfh5nroS3_8wazTgLspWGr28eBnPzY/view?usp=sharing"
  },
  {
    sub: "Innovatex 2025, National Hackathon",
    year: "2025",
    title: "Champion, Software Showcase",
    "credentialUrl": "https://drive.google.com/file/d/1j-uj5uSkhj4R2brEPMFtw0M4BIvhPqtz/view?usp=sharing"
  },
  {
    sub: "Innovatex 2025, National Hackathon",
    year: "2025",
    title: "Runner-up, Hackathon",
    "credentialUrl": "https://drive.google.com/file/d/1GxdKXJl8tzQiwsaPiHbom-lznI_2QbBe/view?usp=sharing"
  },
  {
    sub: "MIST Inventious",
    year: "2025",
    title: "4th Place, MIST Hackathon",
  },
  {
    sub: "International Hackathon",
    year: "2025",
    title: "Harvard HSIL Hackathon",
  },
  {
    sub: "",
    year: "2022-2025",
    title:
      "Participated in 9+ national hackathons and programming competitions",
  },
];

export const skills = [
  {
    items: "JavaScript, TypeScript, Python, Java, C, C++",
    label: "Languages",
  },
  {
    items:
      "React.js, Next.js, React Router, React Query, React Hook Form, Tailwind CSS, Bootstrap, shadcn/ui, Radix UI, HTML5, CSS3, React Native",
    label: "Frontend",
  },
  {
    items:
      "Node.js, Express.js, Django, Django REST Framework, REST APIs, JWT, Google OAuth",
    label: "Backend / API",
  },
  {
    items: "PostgreSQL, MySQL, MongoDB, Prisma",
    label: "Database",
  },
  {
    items: "Git, GitHub, Vercel, Postman, SSLCommerz, Markdown",
    label: "Tools",
  },
  {
    items: "Bangla (native), English (fluent)",
    label: "Languages (spoken)",
  },
];

export const profile = {
  bio: "Software Engineer at Soft Valley, based in Dhaka. I build full-stack products with Next.js, Express, TypeScript and Prisma, covering auth, payments and role-based access.",
  name: "Md Yasin Hossain Akash",
  links: {
    email: "mdyhakash@gmail.com",
    github: "https://github.com/mdyhakash",
    resume: "/resume.pdf",
    linkedin: "https://linkedin.com/in/mdyhakash",
  },
  avatar: "",
  highlight:
    "Currently going deeper into system design, Docker, RAG and LLM integration.",
};

export const learning = [
  {
    items:
      "Scalability, caching, load balancing, database design, API design, trade-offs",
    label: "System Design",
  },
  {
    items: "Containerizing apps, multi-service setups with Docker Compose",
    label: "Docker",
  },
  {
    items: "Embeddings, vector search, retrieval pipelines",
    label: "RAG Systems",
  },
  {
    items: "Building AI features into real apps, prompting, tool use",
    label: "LLM / AI Integration",
  },
];

export const projects = [
  {
    "name": "Enterprise Operations & Management Portal",
    "desc": "Internal multi-module operations platform (25+ modules) built on an existing company codebase—customizing shared components, building feature modules, and integrating REST APIs, virtualized tables, RBAC, and PDF/Excel exports.",
    "tech": "React 19, Vite, Tailwind CSS, Radix UI, Redux Toolkit, Recharts, Vitest",
    "links": [],
    "caseStudy": "enterprise-operations"
  },
  {
    name: "BookingGlobal",
    desc: "5-portal healthcare and medical tourism platform (Patient, Doctor, Hospital, Partner, and Admin portals) with role-based workflows.",
    tech: "Next.js, React, Tailwind CSS, Role-Based Portals",
    links: [],
    caseStudy: "booking-global",
  },
  {
    name: "Creative Education Consultancy",
    desc: "CMS-driven overseas education consultancy platform with course & institution finder, dynamic section management, and a dual-backend CRM lead pipeline.",
    tech: "Next.js, React, Tailwind CSS, TanStack Query, Prisma, CRM API",
    links: [{ label: "Live", href: "https://creativeeducationbd.com/" }],
    caseStudy: "creative-edu",
  },
  {
    name: "Novaris Education Consultancy",
    desc: "International education consultancy platform and schema-driven Admin CMS with interactive course finder, rich content authoring, and dual-mode persistence.",
    tech: "Next.js, React, Tailwind CSS, Zustand, TanStack Query, TipTap",
    links: [{ label: "Live", href: "http://novarisedu.com/" }],
    caseStudy: "novaris-edu",
  },
  {
    name: "Nesthive",
    desc: "Housing rental and roommate-matching platform for Dhaka with Tenant, Owner, Admin and Manager roles. Covers verified listings with owner KYC, viewings, roommate compatibility matching, digital leases, bKash rent payments, utility bill splitting and maintenance tickets, backed by a 60+ endpoint REST API.",
    tech: "Next.js, TypeScript, Express, Prisma, PostgreSQL, Redis, bKash",
    links: [
      {
        label: "Live",
        href: "https://nesthive-frontend.vercel.app/",
      },
      {
        label: "Frontend",
        href: "https://github.com/mdyhakash/nesthive-frontend",
      },
      {
        label: "Backend",
        href: "https://github.com/mdyhakash/nesthive-backend",
      },
    ],
    caseStudy: "nesthive",
  },
  {
    name: "Medicine Mart",
    desc: "Online medicine ordering platform. Built the product catalog, search, category filtering, cart and checkout flow during my role at Eutropia IT Solution.",
    tech: "Django, Tailwind CSS",
    links: [],
  },
];

export const community = [
  {
    date: "",
    desc: "Taught juniors about hackathons, web development, teamwork and building real projects, drawing on my experience in multiple national hackathons. Received a token of appreciation from the club.",
    role: "Instructor, DevFront",
    company: "Software & Hardware Club (SnH), UAP",
  },
  {
    date: "",
    desc: "A community started by my hackathon team on our own initiative. We taught UAP students about hackathons, web development, teamwork and building real projects, based on what we learned competing in national hackathons.",
    role: "Instructor",
    company: "Kiddo Devs",
  },
];

export const education = [
  {
    sub: "B.Sc. in Computer Science & Engineering, CGPA 3.47 / 4.00",
    year: "",
    title: "University of Asia Pacific",
  },
  {
    sub: "HSC, GPA 5.00 / 5.00",
    year: "",
    title: "BCIC College",
  },
  {
    sub: "SSC, GPA 5.00 / 5.00",
    year: "",
    title: "Darussalam Govt. Secondary School",
  },
];

export const experience = [
  {
    date: "2026 – Present",
    desc: "Delivered 2 projects end to end and currently working on 2 more.",
    role: "Software Engineer",
    company: "Soft Valley",
  },
  {
    date: "Feb 2026 – Jun 2026",
    desc: "Built the corporate website and core Medicine Mart e-commerce features across the Next.js frontend and Django backend, and upgraded other existing projects, working with design and backend teams.",
    role: "Junior Software Engineer",
    company: "Eutropia IT Solution",
  },
  {
    date: "Jan 2026 – Feb 2026",
    desc: "Built React components and turned design mock-ups into working interfaces alongside senior developers.",
    role: "Junior Software Engineer - Intern",
    company: "Datavro BD",
  },
  {
    date: "2023 – 2025",
    desc: "Learned frontend development hands-on while building UI for real projects on a project basis.",
    role: "Frontend Developer (Learning & Project-Based)",
    company: "Eutropia IT Solution",
  },
];

export const publications = [
  {
    desc: "Accepted for publication in Springer LNNS at the 7th Doctoral Symposium on Computational Intelligence (DoSCI 2026), placing in the top 20% of submissions. To be indexed in Scopus and Web of Science.",
    name: "IoT in Healthcare Systems Using Machine Learning, Deep Learning, and Cryptosystems: Threats and Future Research Directions",
    tech: "IoT, Healthcare, Machine Learning, Deep Learning, Cryptosystems",
    links: [],
  },
];

export const otherProjects = [
  {
    name: "Agami Jobs",
    note: "Ongoing company project",
  },
  {
    name: "Samorf",
    note: "Freelance e-commerce project",
    caseStudy: "samorf",
  },
  {
    name: "GearUp",
    note: "Gear rental marketplace",
    href: "https://github.com/mdyhakash/gearup-frontend",
    caseStudy: "gearup",
  },
];
