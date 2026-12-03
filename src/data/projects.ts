export interface WorkProject {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  year: string;
  href: string;
  external?: boolean;
  externalTag?: "live" | "demo";
  badge?: string;
  image01: string;
  imageClass?: string;
  imageBg?: string;
  date?: string;
  summary?: string[];
  externalCta?: { label: string; url: string };
  galleryImages?: string[];
  metadata?: {
    lastUpdated: string;
    stack?: string;
    impact?: string;
    role?: string;
  };
}

export const FLAGSHIP_AWARDS = [
  {
    title: "Hug Mae Hackathon",
    prize: "1,000,000 THB",
    badge: "1st Nationwide",
    detail: "1st Place Nationwide with UpFound",
    year: "2026",
    image: "/awards/hug-mae.jpg",
    objectPos: "object-top",
  },
  {
    title: "TED Fund",
    prize: "1,000,000 THB",
    badge: "Startup Grant",
    detail: "Startup Grant Recipient for Norwick",
    year: "2025",
    image: "/awards/ted-fund.png",
    objectPos: "object-center",
  },
];

export const OTHER_AWARDS = [
  {
    title: "AI Preneur",
    badge: "Top 10 National",
    detail: "1st in Central Region, out of 137 Teams",
    year: "2026",
    image: "/awards/ai-preneur.jpg",
    objectPos: "object-top",
  },
  {
    title: "IdeaForge Hackathon",
    badge: "Top 4",
    detail: "National Finalist",
    year: "2026",
    image: "/awards/ideaforge.jpg",
    objectPos: "object-center",
  },
  {
    title: "Startup Thailand League",
    badge: "Top 11",
    detail: "National Finalist",
    year: "2026",
    image: "/awards/startup-thailand.jpg",
    objectPos: "object-[50%_28%]",
  },
];

export const SKILL_GROUPS = [
  {
    category: "Languages",
    items: ["TypeScript", "Python", "Kotlin", "SQL", "C++"],
  },
  {
    category: "Backend & Web",
    items: ["NestJS", "FastAPI", "Ktor", "Next.js", "React"],
  },
  {
    category: "Data & Infra",
    items: ["PostgreSQL", "Redis", "Docker", "AWS"],
  },
  {
    category: "AI & Vision",
    items: ["PyTorch", "YOLO", "CLIP", "TensorRT"],
  },
];

export const WORK_PROJECTS: WorkProject[] = [
  {
    id: "upfound",
    slug: "upfound",
    title: "UpFound",
    tagline:
      "Real-time CCTV lost-item detection and CLIP semantic search. 1M THB Winner.",
    year: "2025-2026",
    href: "/upfound",
    badge: "AI / Startup",
    image01: "/work/upfound_real.jpg",
    imageClass: "object-cover object-center",
    imageBg: "bg-[#e8f4fc]",
    date: "Dec 2025 - Present",
    summary: [
      "UpFound is an early-stage startup building automated lost-and-found detection for public spaces and university campuses. Won 1st Place Nationwide at Hug Mae Hackathon (1,000,000 THB prize) and placed 1st in the Central Region / Top 10 out of 137 teams at AI Preneur (2026).",
      "Built a real-time computer vision pipeline in Python that detects items left behind on live RTSP CCTV streams using YOLO, ByteTrack, and OpenCV on NVIDIA Jetson Nano with TensorRT.",
      "Built the FastAPI backend that ingests live camera events and matches user lost-item reports against detected items using CLIP text and image embeddings.",
    ],
    galleryImages: [
      "/work/upfound_real.jpg",
      "/awards/hug-mae.jpg",
      "/awards/ai-preneur.jpg",
    ],
    metadata: {
      lastUpdated: "2026",
      stack: "Python, YOLO, ByteTrack, TensorRT, Jetson Nano, FastAPI, CLIP",
      impact: "1st Nationwide (1M THB), AI Preneur Top 10",
      role: "Technical Lead & Co-Founder",
    },
  },
  {
    id: "cunex",
    slug: "cunex-poll",
    title: "CU NEX Poll (× KBTG)",
    tagline:
      "Campus voting backend load-tested to 250 concurrent users at 154ms p95.",
    year: "2026",
    href: "/cunex-poll",
    badge: "Backend",
    image01: "/work/cunex_real.png",
    imageClass: "object-contain p-8",
    imageBg: "bg-[#eaeced]",
    date: "Jul 2026 - Present",
    summary: [
      "Built the end-to-end Poll feature backend for the CU NEX university app at CU NEX Club with Kasikorn Business-Technology Group (KBTG).",
      "Implemented using NestJS, TypeScript, PostgreSQL, and Redis (BullMQ) to handle campus-wide voting traffic.",
      "Enforced one ballot per voter under concurrent traffic with PostgreSQL unique constraints and atomic upserts. Load-tested to 250 concurrent users at 154 ms p95 with 0% errors.",
    ],
    galleryImages: ["/work/cunex_real.png"],
    metadata: {
      lastUpdated: "2026",
      stack: "NestJS, TypeScript, PostgreSQL, Redis (BullMQ)",
      impact: "250 concurrent users at 154ms p95, 0% errors",
      role: "Backend Developer",
    },
  },
  {
    id: "shividni",
    slug: "shividni-pheedu",
    title: "SHIVIDNI PHEEDU",
    tagline:
      "QR ticketing and activity booking for 1,500+ attendees with zero overbooking.",
    year: "2026",
    href: "/shividni-pheedu",
    badge: "Web Platform",
    image01: "/work/shividni_emblem.png",
    imageClass: "object-contain p-5",
    imageBg: "bg-[#1d0b36]",
    date: "Sep 2026 - Oct 2026",
    summary: [
      "Led a 15-person team at Chulalongkorn University to build and deploy the SHIVIDNI PHEEDU Halloween Event website.",
      "Handled event registration, QR ticketing, and live activity booking with Next.js, TypeScript, Supabase, and Vercel for 1,500+ attendees.",
      "Prevented race conditions during peak booking spikes using row-level locking (SELECT ... FOR UPDATE) in PostgreSQL functions on Supabase, achieving zero overbooking.",
    ],
    externalCta: {
      label: "Visit shividnipheedu.intania.org ↗",
      url: "https://shividnipheedu.intania.org/",
    },
    galleryImages: ["/work/shividni_emblem.png", "/work/shividni_real.jpg"],
    metadata: {
      lastUpdated: "Oct 2026",
      stack: "Next.js, TypeScript, Supabase, PostgreSQL, Vercel",
      impact: "1,500+ attendees, 15-person team, 0 overbooking",
      role: "Tech Lead & Project Manager",
    },
  },
  {
    id: "receipt",
    slug: "receipt-scanner",
    title: "Receipt Scanner",
    tagline:
      "Gemini AI receipt OCR for Thai and English with automated club expense tracking.",
    year: "2026",
    href: "/receipt-scanner",
    badge: "AI / Full-Stack",
    image01: "/work/receipt_real.png",
    imageClass: "object-cover object-top",
    imageBg: "bg-[#121212]",
    date: "2026, Lumina Club (CEE Final Project)",
    summary: [
      "Snap a receipt, skip the manual entry. Receipt Scanner is a club expense-tracking web app built for Lumina Club (CEE Final Project 2026).",
      "Uses Gemini AI to read both Thai and English receipts, extracting shop names, dates, and totals automatically and sorting them into Food & Drinks, Transport, Printing, and Equipment.",
      "Built with TypeScript, Next.js, Google OAuth, and email/password login, deployed on Vercel.",
    ],
    externalCta: {
      label: "Open Receipt Scanner Live ↗",
      url: "https://receipt-scanner-nine-sigma.vercel.app",
    },
    galleryImages: ["/work/receipt_real.png"],
    metadata: {
      lastUpdated: "Nov 2026",
      stack: "TypeScript, Next.js, Gemini AI, OAuth, Vercel",
      impact: "Thai & English OCR, automated club expense tracking",
      role: "Full-Stack Developer",
    },
  },
];

export const STICKY_STATEMENTS = [
  "Engineering systems\nthat never break.",
  "Applied AI meets\nproduction backend.",
  "Zero overbooking.\nZero compromises.",
  "Ship fast.\nMeasure at scale.",
  "BUILD FOR\nIMPACT",
];
