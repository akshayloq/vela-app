/**
 * Vela Workshop (Akshay Kumar's Workshop) — Marketplace, Talent, Services,
 * Proposals, Tasks, Contracts, Reviews, Messaging, Trust & Admin Seed Data.
 * All base amounts are calibrated in INR (default currency!) with USD/EUR auto-conversion.
 */
window.WORKSHOP_SEED = {
  profile: {
    id: "usr_akshay",
    role: "freelancer",
    fullName: "Akshay Kumar",
    email: "akshay80775@gmail.com",
    avatarUrl: "",
    headline: "Full-Stack Product Designer & Web Developer",
    niche: "Web & Portals",
    introVideoUrl: "https://akshayloq.github.io/vela-app/",
    responseTime: "~45 mins",
    availability: "Available Now",
    languages: ["English", "Hindi"],
    bio: "Helping startups, SaaS founders, and D2C brands ship clean websites, client portals, and high-converting UI systems.",
    skills: ["UI/UX Design", "React & Web Apps", "Branding", "Motion & Reels", "Supabase"],
    experienceYears: 4,
    hourlyRateInr: 1800,
    companyName: "Vela Workshop",
    companyWebsite: "https://akshayloq.github.io/vela-app/",
    verifiedBadge: true,
    privacyPublicProfile: true
  },
  portfolio: [
    {
      id: "pf_1",
      ownerId: "usr_akshay",
      title: "Kova Coffee Brand & Packaging",
      category: "Branding",
      imageUrl: "assets/hero-dark.jpg",
      projectUrl: "https://akshayloq.github.io/vela-app/",
      summary: "Complete identity, foil bag dielines, and print packaging book."
    },
    {
      id: "pf_2",
      ownerId: "usr_akshay",
      title: "Nori Labs SaaS Launch Site",
      category: "Web Design",
      imageUrl: "assets/hero-light.jpg",
      projectUrl: "https://akshayloq.github.io/vela-app/",
      summary: "High-converting responsive launch site with interactive pricing calculator."
    }
  ],
  talent: [
    {
      id: "usr_akshay",
      fullName: "Akshay Kumar",
      headline: "Full-Stack Product Designer & Web Developer",
      niche: "Web & Portals",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      responseTime: "~45 mins",
      availability: "Available Now",
      languages: ["English", "Hindi"],
      bio: "Helping startups, SaaS founders, and D2C brands ship clean websites, client portals, and high-converting UI systems.",
      skills: ["UI/UX Design", "React & Web Apps", "Branding", "Supabase"],
      experienceYears: 4,
      hourlyRateInr: 1800,
      rating: 4.9,
      completedProjects: 24,
      verifiedBadge: true,
      companyName: "Vela Workshop",
      shortlisted: false
    },
    {
      id: "tal_ananya",
      fullName: "Ananya Verma",
      headline: "Brand Identity & Packaging Specialist",
      niche: "Brand & Packaging",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      responseTime: "~1 hr",
      availability: "30+ hrs/wk",
      languages: ["English", "Hindi"],
      bio: "Designing memorable visual systems, typography, and print-ready packaging for modern D2C brands across India.",
      skills: ["Branding", "Packaging", "Illustration", "Figma"],
      experienceYears: 5,
      hourlyRateInr: 2200,
      rating: 5.0,
      completedProjects: 31,
      verifiedBadge: true,
      companyName: "Studio Ananya",
      shortlisted: true
    },
    {
      id: "tal_rohan",
      fullName: "Rohan Deshmukh",
      headline: "Video Editor & Motion Reel Director",
      niche: "Reels & Video Editors",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      responseTime: "~30 mins",
      availability: "Available Now",
      languages: ["English", "Hindi", "Marathi"],
      bio: "Crafting retention-focused Reels, YouTube intros, SaaS product launch trailers, and clean kinetic typography.",
      skills: ["Premiere Pro", "After Effects", "Reels", "Sound Design"],
      experienceYears: 3,
      hourlyRateInr: 1400,
      rating: 4.8,
      completedProjects: 19,
      verifiedBadge: true,
      companyName: "FrameCraft Media",
      shortlisted: false
    },
    {
      id: "tal_sana",
      fullName: "Sana Qureshi",
      headline: "Next.js, Shopify & Razorpay Engineer",
      niche: "Webflow & Next.js Devs",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      responseTime: "~2 hrs",
      availability: "Part-Time",
      languages: ["English", "Hindi"],
      bio: "Fast e-commerce stores, custom checkout integrations (UPI + Cards), and SEO-ready web apps.",
      skills: ["Next.js", "Shopify", "Razorpay", "Node.js"],
      experienceYears: 4,
      hourlyRateInr: 2000,
      rating: 4.9,
      completedProjects: 27,
      verifiedBadge: false,
      companyName: "BuildWithSana",
      shortlisted: false
    }
  ],
  jobs: [
    {
      id: "job_1",
      clientId: "cli_nori",
      clientName: "Daniel Park",
      companyName: "Nori Labs",
      title: "SaaS Dashboard & Marketing Website Redesign",
      description: "Looking for a clean editorial designer & frontend developer to revamp our landing page and customer dashboard with dark/light modes.",
      category: "Web Design",
      experienceLevel: "Intermediate",
      pricingType: "fixed",
      budgetInr: 65000,
      maxBids: 10,
      clientHireRate: 94,
      verifiedPayment: true,
      deadline: "2027-01-25",
      skillsRequired: ["UI/UX Design", "HTML/CSS/JS", "Responsive"],
      status: "Open",
      saved: false,
      createdAt: "2 hours ago"
    },
    {
      id: "job_2",
      clientId: "cli_kova",
      clientName: "Meera Nair",
      companyName: "Kova Coffee Co.",
      title: "D2C Packaging Refresh & Social Launch Kit",
      description: "Need fresh winter-blend bag labels, box inserts, and 6 Instagram announcement graphics with print-ready CMYK exports.",
      category: "Branding",
      experienceLevel: "Intermediate",
      pricingType: "fixed",
      budgetInr: 38000,
      maxBids: 8,
      clientHireRate: 100,
      verifiedPayment: true,
      deadline: "2027-01-18",
      skillsRequired: ["Branding", "Packaging", "Figma"],
      status: "Open",
      saved: true,
      createdAt: "Yesterday"
    },
    {
      id: "job_3",
      clientId: "cli_sora",
      clientName: "Hannah Brooks",
      companyName: "Sora Wellness",
      title: "Ongoing Reels & Product Video Editor (Hourly)",
      description: "Need a reliable motion editor for 8–10 vertical launch reels per month with captions, sound design, and crisp color grading.",
      category: "Video & Motion",
      experienceLevel: "Beginner",
      pricingType: "hourly",
      budgetInr: 1200,
      maxBids: 12,
      clientHireRate: 88,
      verifiedPayment: true,
      deadline: "2027-02-05",
      skillsRequired: ["Reels", "Premiere Pro", "Motion"],
      status: "Open",
      saved: false,
      createdAt: "3 days ago"
    },
    {
      id: "job_4",
      clientId: "cli_arden",
      clientName: "Kabir Mehta",
      companyName: "Arden Studio",
      title: "Full-Stack Client Portal + Razorpay UPI Integration",
      description: "Experienced engineer needed to build a custom client approval workspace with milestone invoicing and Razorpay Card/UPI webhooks.",
      category: "Development",
      experienceLevel: "Expert",
      pricingType: "fixed",
      budgetInr: 95000,
      maxBids: 8,
      clientHireRate: 96,
      verifiedPayment: true,
      deadline: "2027-02-12",
      skillsRequired: ["JavaScript", "Supabase", "Razorpay"],
      status: "Open",
      saved: false,
      createdAt: "4 days ago"
    }
  ],
  proposals: [
    {
      id: "prop_1",
      jobId: "job_1",
      freelancerId: "usr_akshay",
      freelancerName: "Akshay Kumar",
      coverLetter: "Hi Daniel — I specialize in calm, editorial SaaS interfaces with dark/light theme support and fast zero-bloat builds. I can deliver wireframes in 3 days and production UI in 12 days.",
      bidInr: 62000,
      deliveryDays: 12,
      termsNotes: "50% upfront milestone, 50% on final launch.",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      milestonesPlan: "1. Wireframes & Direction (3d · ₹18,600) | 2. Responsive Build & QA (6d · ₹24,800) | 3. Launch & Handoff (3d · ₹18,600)",
      status: "Shortlisted",
      updatedAt: "3 hours ago"
    },
    {
      id: "prop_2",
      jobId: "job_2",
      freelancerId: "tal_ananya",
      freelancerName: "Ananya Verma",
      coverLetter: "Love Kova Coffee's earthy aesthetic! Attached similar coffee sleeve and foil packaging samples I designed last quarter.",
      bidInr: 36000,
      deliveryDays: 8,
      termsNotes: "Includes 2 rounds of print-Vendor dieline revisions.",
      introVideoUrl: "https://akshayloq.github.io/vela-app/",
      milestonesPlan: "1. Packaging Concept & Label System (4d · ₹18,000) | 2. Print CMYK & Social Kit (4d · ₹18,000)",
      status: "Negotiating",
      updatedAt: "Yesterday"
    }
  ],
  services: [
    {
      id: "srv_1",
      freelancerId: "usr_akshay",
      freelancerName: "Akshay Kumar",
      title: "High-Converting SaaS Landing Page & Auth UI",
      category: "Web Design",
      summary: "Custom editorial landing page + dark/light mode + responsive mobile layout delivered ready to deploy.",
      sampleUrl: "https://akshayloq.github.io/vela-app/",
      packages: {
        basic: { label: "Basic", priceInr: 18000, days: 5, deliverables: "Hero + 3 sections, responsive HTML/CSS" },
        standard: { label: "Standard", priceInr: 35000, days: 10, deliverables: "Full landing + pricing + login UI + SEO" },
        premium: { label: "Premium", priceInr: 65000, days: 16, deliverables: "Full site + Supabase Auth + Razorpay checkout" }
      },
      addons: [
        { id: "add_1", name: "Extra page / Case study", priceInr: 4500 },
        { id: "add_2", name: "Priority 48-hour delivery", priceInr: 6000 }
      ]
    },
    {
      id: "srv_2",
      freelancerId: "tal_ananya",
      freelancerName: "Ananya Verma",
      title: "Complete D2C Brand Identity & Packaging Suite",
      category: "Branding",
      summary: "Logo suite, color typography system, box/pouch packaging dielines, and print-ready CMYK handover.",
      sampleUrl: "https://akshayloq.github.io/vela-app/",
      packages: {
        basic: { label: "Basic", priceInr: 15000, days: 5, deliverables: "Logo suite + color palette + font pairing" },
        standard: { label: "Standard", priceInr: 32000, days: 10, deliverables: "Logo + 2 packaging SKUs + social kit" },
        premium: { label: "Premium", priceInr: 58000, days: 15, deliverables: "Full brand book + 5 packaging SKUs + 3D mockups" }
      },
      addons: [
        { id: "add_3", name: "Additional packaging flavor SKU", priceInr: 4000 },
        { id: "add_4", name: "Editable Canva social templates", priceInr: 3500 }
      ]
    },
    {
      id: "srv_3",
      freelancerId: "tal_rohan",
      freelancerName: "Rohan Deshmukh",
      title: "Viral Launch Reels & SaaS Motion Demo Pack",
      category: "Video & Motion",
      summary: "Clean kinetic typography, UI screen animations, sound effects, and captions tuned for retention.",
      sampleUrl: "https://akshayloq.github.io/vela-app/",
      packages: {
        basic: { label: "Basic", priceInr: 9000, days: 4, deliverables: "3 edited vertical reels (up to 45s each)" },
        standard: { label: "Standard", priceInr: 22000, days: 8, deliverables: "8 reels + custom animated captions & SFX" },
        premium: { label: "Premium", priceInr: 40000, days: 14, deliverables: "15 reels + 60s SaaS product launch trailer" }
      },
      addons: [
        { id: "add_5", name: "Raw Premiere / AE project files", priceInr: 5000 }
      ]
    }
  ],
  tasks: [
    { id: "tsk_1", projectId: "prj_1", title: "Finalize foil stamp bleed margins", assignee: "Akshay", priority: "High", dueDate: "2027-01-04", status: "Doing" },
    { id: "tsk_2", projectId: "prj_1", title: "Export CMYK print-ready PDF pack", assignee: "Akshay", priority: "Medium", dueDate: "2027-01-07", status: "Todo" },
    { id: "tsk_3", projectId: "prj_2", title: "Connect pricing toggle with INR/USD", assignee: "Akshay", priority: "High", dueDate: "2027-01-12", status: "Done" },
    { id: "tsk_4", projectId: "prj_2", title: "Run mobile viewport Lighthouse QA", assignee: "Sana", priority: "Medium", dueDate: "2027-01-16", status: "Todo" }
  ],
  contracts: [
    {
      id: "ctr_1",
      projectId: "prj_1",
      title: "Kova Coffee — Brand Identity Agreement",
      terms: "Scope covers logo suite, 2 packaging dielines, and up to 2 revision rounds. 50% advance paid; final 50% due upon final CMYK file approval.",
      amountInr: 120000,
      escrowProtected: true,
      signedByFreelancer: true,
      signedByClient: true,
      signedAt: "2026-12-02"
    },
    {
      id: "ctr_2",
      projectId: "prj_2",
      title: "Nori Labs — SaaS Launch Statement of Work",
      terms: "Includes responsive marketing website, dark/light theme system, and handover documentation. Net-14 payment terms via UPI or Card.",
      amountInr: 190000,
      escrowProtected: true,
      signedByFreelancer: true,
      signedByClient: false,
      signedAt: ""
    }
  ],
  directThreads: [
    {
      id: "thr_meera",
      partnerId: "cli_kova",
      partnerName: "Meera Nair",
      partnerCompany: "Kova Coffee Co.",
      contextLabel: "Brand Identity & Packaging",
      unread: 1,
      blocked: false,
      messages: [
        { id: "dm_1", from: "partner", sender: "Meera Nair", time: "10:15 AM", body: "Hi Akshay! Can you share the updated label bleed spec before our printer call?" },
        { id: "dm_2", from: "me", sender: "You", time: "10:24 AM", body: "Uploaded v2.1 to Deliverables! Check the 3mm trim lines and let me know." },
        { id: "dm_3", from: "partner", sender: "Meera Nair", time: "2m ago", body: "Looks crisp! Reviewing with our packaging vendor right now." }
      ]
    },
    {
      id: "thr_daniel",
      partnerId: "cli_nori",
      partnerName: "Daniel Park",
      partnerCompany: "Nori Labs",
      contextLabel: "Proposal #prop_1 · SaaS Website",
      unread: 0,
      blocked: false,
      messages: [
        { id: "dm_4", from: "partner", sender: "Daniel Park", time: "Yesterday", body: "We shortlisted your proposal! Can we split the payment into two ₹31,000 milestones?" },
        { id: "dm_5", from: "me", sender: "You", time: "Yesterday", body: "Yes, 50% at wireframe sign-off and 50% at production launch works cleanly." }
      ]
    }
  ],
  reviews: [
    {
      id: "rev_1",
      reviewerName: "Kabir Mehta",
      revieweeId: "usr_akshay",
      revieweeName: "Akshay Kumar",
      reviewerRole: "client",
      projectTitle: "Architect Portfolio Redesign",
      rating: 5,
      comment: "Cleanest client portal experience we've ever used — zero confusion on milestones and fast handover.",
      verified: true,
      createdAt: "Dec 12, 2026"
    },
    {
      id: "rev_2",
      reviewerName: "Akshay Kumar",
      revieweeId: "cli_arden",
      revieweeName: "Kabir Mehta (Arden Studio)",
      reviewerRole: "freelancer",
      projectTitle: "Architect Portfolio Redesign",
      rating: 5,
      comment: "Clear feedback on every milestone and paid invoice within 24 hours via UPI.",
      verified: true,
      createdAt: "Dec 12, 2026"
    }
  ],
  notifications: [
    { id: "ntf_1", kind: "message", title: "New message from Meera Nair", body: "Reviewing v2.1 with packaging vendor right now.", linkTab: "messages", isRead: false, time: "2m ago" },
    { id: "ntf_2", kind: "proposal", title: "Proposal Shortlisted", body: "Nori Labs shortlisted your bid for SaaS Dashboard Redesign.", linkTab: "proposals", isRead: false, time: "3h ago" },
    { id: "ntf_3", kind: "payment", title: "Overdue invoice reminder", body: "INV-2042 (Nori Labs) is past due — send a 1-tap reminder.", linkTab: "invoices", isRead: false, time: "5h ago" },
    { id: "ntf_4", kind: "deadline", title: "Upcoming milestone deadline", body: "Brand Identity & Packaging final handoff due Jan 08.", linkTab: "projects", isRead: true, time: "Yesterday" }
  ],
  transactions: [
    { id: "tx_1", txRef: "RZP_UPI_99281", invoiceId: "inv_1", kind: "invoice_payment", method: "UPI (GPay)", amountInr: 100800, status: "Completed", date: "2026-12-14", note: "Brand Identity Deposit (50%)" },
    { id: "tx_2", txRef: "RZP_CARD_88412", invoiceId: "inv_4", kind: "invoice_payment", method: "Card (Visa)", amountInr: 176400, status: "Completed", date: "2026-12-09", note: "Portfolio Design & Build" },
    { id: "tx_3", txRef: "RZP_UPI_77310", invoiceId: "inv_5", kind: "milestone", method: "UPI (PhonePe)", amountInr: 172200, status: "Completed", date: "2026-11-18", note: "Brand Strategy Workshop" }
  ],
  timeLogs: [
    { id: "tlg_1", projectId: "prj_3", loggedBy: "Akshay Kumar", workDate: "2026-12-24", hours: 3.5, hourlyRateInr: 1200, memo: "Cut first 4 launch reels & synced kinetic captions", billed: false },
    { id: "tlg_2", projectId: "prj_3", loggedBy: "Akshay Kumar", workDate: "2026-12-25", hours: 2.0, hourlyRateInr: 1200, memo: "Sound design hooks + color grade pass", billed: false }
  ],
  reports: [],
  blockedLabels: [],
  supportTickets: [
    {
      id: "sup_1",
      category: "help",
      subject: "Setting up Razorpay UPI & Card keys",
      message: "Added RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET under Supabase Edge Function secrets.",
      status: "Resolved",
      createdAt: "Dec 24, 2026"
    }
  ]
};
