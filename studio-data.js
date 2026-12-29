/**
 * Vela Studio — Default Seed Data (Freelancer Client Portal)
 * Loaded on first visit and persisted in localStorage so every change saves locally.
 */
window.VELA_SEED_DATA = {
  currency: "INR",
  settings: {
    studioName: "Vela Workshop",
    tagline: "Akshay Kumar's Workshop",
    accentHex: "#f5b971",
    logoDataUrl: "",
    businessAddress: "Indiranagar, Bengaluru · Remote Worldwide",
    taxRate: 0,
    upiId: "velaworkshop@upi",
    paymentLink: "https://razorpay.me/@velaworkshop",
    plan: "pro",
    trialEndsAt: "",
    trialUsed: false,
    customSlug: "vela-studio",
    customDomain: "",
    webhookUrl: "",
    apiKey: "",
    supabaseUrl: "",
    supabaseAnonKey: ""
  },
  exchangeRates: {
    INR: { symbol: "₹", rate: 84, locale: "en-IN", label: "INR ₹" },
    USD: { symbol: "$", rate: 1, locale: "en-US", label: "USD $" },
    EUR: { symbol: "€", rate: 0.92, locale: "de-DE", label: "EUR €" }
  },
  monthlyRevenueUsd: [
    { month: "Jul", amount: 2450 },
    { month: "Aug", amount: 3100 },
    { month: "Sep", amount: 2850 },
    { month: "Oct", amount: 4200 },
    { month: "Nov", amount: 3900 },
    { month: "Dec", amount: 5350 }
  ],
  clients: [
    {
      id: "cli_kova",
      name: "Meera Nair",
      company: "Kova Coffee Co.",
      email: "meera@kovacoffee.in",
      phone: "919876543210",
      color: "amber",
      joined: "2026-08-12"
    },
    {
      id: "cli_nori",
      name: "Daniel Park",
      company: "Nori Labs",
      email: "daniel@norilabs.io",
      phone: "14155550192",
      color: "blue",
      joined: "2026-09-24"
    },
    {
      id: "cli_sora",
      name: "Hannah Brooks",
      company: "Sora Wellness",
      email: "hannah@sorawellness.co",
      phone: "447700900412",
      color: "emerald",
      joined: "2026-10-30"
    },
    {
      id: "cli_arden",
      name: "Kabir Mehta",
      company: "Arden Studio",
      email: "kabir@ardenstudio.design",
      phone: "919811223344",
      color: "coral",
      joined: "2026-07-05"
    }
  ],
  projects: [
    {
      id: "prj_1",
      clientId: "cli_kova",
      title: "Brand Identity & Packaging",
      category: "Branding",
      status: "In Review",
      dueDate: "2027-01-08",
      budgetUsd: 2400,
      description: "Full visual identity, roast bag packaging, typography guide, and launch social kit for Kova Coffee's flagship winter line.",
      milestones: [
        { id: "m1", title: "Discovery & moodboard direction", done: true },
        { id: "m2", title: "Primary logo suite & monogram", done: true },
        { id: "m3", title: "Roast bag dielines & label system", done: true },
        { id: "m4", title: "Print-ready files & brand book", done: false }
      ],
      messages: [
        {
          id: "msg1",
          author: "client",
          sender: "Meera Nair",
          time: "2 hours ago",
          text: "Love the warm espresso and amber palette on v2! Sharing with our roaster tonight for final label check."
        },
        {
          id: "msg2",
          author: "freelancer",
          sender: "You",
          time: "1 hour ago",
          text: "Awesome! Once you hit Approve on the deliverable, I'll export the print-ready CMYK package and send the final milestone invoice."
        }
      ]
    },
    {
      id: "prj_2",
      clientId: "cli_nori",
      title: "SaaS Launch Website",
      category: "Web Design",
      status: "Active",
      dueDate: "2027-01-19",
      budgetUsd: 3800,
      description: "High-converting marketing site, interactive pricing calculator, responsive mobile build, and CMS documentation for Nori Labs' v2 release.",
      milestones: [
        { id: "m5", title: "Wireframes & copy hierarchy", done: true },
        { id: "m6", title: "Hero & feature visual design", done: true },
        { id: "m7", title: "Interactive pricing & demo pages", done: false },
        { id: "m8", title: "QA, SEO & production launch", done: false }
      ],
      messages: [
        {
          id: "msg3",
          author: "client",
          sender: "Daniel Park",
          time: "Yesterday",
          text: "Can we make the dark-mode hero subtle like your login screen? Our investors loved that clean glass feel."
        }
      ]
    },
    {
      id: "prj_3",
      clientId: "cli_sora",
      title: "Reels & Motion Launch Pack",
      category: "Video & Motion",
      status: "Active",
      dueDate: "2027-01-12",
      budgetUsd: 1650,
      description: "Twelve vertical launch reels, custom animated lower-thirds, sound-designed hooks, and editable caption templates.",
      milestones: [
        { id: "m9", title: "Hook scripts & visual storyboard", done: true },
        { id: "m10", title: "First batch (6 edited reels)", done: true },
        { id: "m11", title: "Color grade & sound mix polish", done: false },
        { id: "m12", title: "Final 4K exports & templates", done: false }
      ],
      messages: [
        {
          id: "msg4",
          author: "freelancer",
          sender: "You",
          time: "Dec 23",
          text: "Uploaded Batch 1 Reel Cut to the Deliverables tab. Check the pacing on the first 3 seconds!"
        }
      ]
    },
    {
      id: "prj_4",
      clientId: "cli_arden",
      title: "Architect Portfolio Redesign",
      category: "Web Design",
      status: "Completed",
      dueDate: "2026-12-10",
      budgetUsd: 2100,
      description: "Minimalist case-study portfolio showcasing 18 residential projects with fast image loading and inquiry routing.",
      milestones: [
        { id: "m13", title: "Content audit & sitemap", done: true },
        { id: "m14", title: "Editorial layout system", done: true },
        { id: "m15", title: "Responsive build & deployment", done: true }
      ],
      messages: [
        {
          id: "msg5",
          author: "client",
          sender: "Kabir Mehta",
          time: "Dec 11",
          text: "Portal experience was 10/10 — zero confusion during revisions. Already recommended you to two founder friends!"
        }
      ]
    }
  ],
  deliverables: [
    {
      id: "del_1",
      projectId: "prj_1",
      title: "Roast Bag Label System",
      version: "v2.1",
      type: "Packaging PDF · 14.2 MB",
      accent: "amber",
      status: "Pending Review",
      updatedAt: "2 hours ago",
      note: "Updated foil stamp margin and barcode contrast per print vendor spec."
    },
    {
      id: "del_2",
      projectId: "prj_2",
      title: "Homepage Hero & Pricing UI",
      version: "v1.4",
      type: "Figma Prototype · 8 Screens",
      accent: "blue",
      status: "Pending Review",
      updatedAt: "Yesterday",
      note: "Includes dark/light theme toggle and responsive mobile breakpoints."
    },
    {
      id: "del_3",
      projectId: "prj_3",
      title: "Launch Reels Batch 1 (Reels 01–06)",
      version: "v1.0",
      type: "4K MP4 Bundle · 420 MB",
      accent: "emerald",
      status: "Changes Requested",
      updatedAt: "Dec 23",
      note: "Client asked to trim intro title on Reel 03 by 0.6 seconds."
    },
    {
      id: "del_4",
      projectId: "prj_1",
      title: "Primary Logo Suite & Monogram",
      version: "v3.0",
      type: "SVG / EPS / PNG Pack",
      accent: "amber",
      status: "Approved",
      updatedAt: "Dec 18",
      note: "Approved by Meera — locked for final brand book."
    },
    {
      id: "del_5",
      projectId: "prj_4",
      title: "Production Website Handover",
      version: "Final",
      type: "Live Site + Guide PDF",
      accent: "coral",
      status: "Approved",
      updatedAt: "Dec 10",
      note: "Signed off and invoice settled."
    }
  ],
  invoices: [
    {
      id: "inv_1",
      number: "INV-2041",
      clientId: "cli_kova",
      projectId: "prj_1",
      issueDate: "2026-12-01",
      dueDate: "2026-12-15",
      amountUsd: 1200,
      status: "Paid",
      items: [
        { desc: "Brand Identity Deposit (50%)", qty: 1, rateUsd: 1200 }
      ]
    },
    {
      id: "inv_2",
      number: "INV-2042",
      clientId: "cli_nori",
      projectId: "prj_2",
      issueDate: "2026-12-10",
      dueDate: "2026-12-24",
      amountUsd: 1900,
      status: "Overdue",
      items: [
        { desc: "SaaS Website — Design Milestone (50%)", qty: 1, rateUsd: 1900 }
      ]
    },
    {
      id: "inv_3",
      number: "INV-2043",
      clientId: "cli_sora",
      projectId: "prj_3",
      issueDate: "2026-12-18",
      dueDate: "2027-01-02",
      amountUsd: 850,
      status: "Pending",
      items: [
        { desc: "Motion Launch Pack — Batch 1 (6 Reels)", qty: 1, rateUsd: 700 },
        { desc: "Custom Animated Lower-Thirds", qty: 1, rateUsd: 150 }
      ]
    },
    {
      id: "inv_4",
      number: "INV-2040",
      clientId: "cli_arden",
      projectId: "prj_4",
      issueDate: "2026-11-26",
      dueDate: "2026-12-10",
      amountUsd: 2100,
      status: "Paid",
      items: [
        { desc: "Portfolio Design & Responsive Build", qty: 1, rateUsd: 2100 }
      ]
    },
    {
      id: "inv_5",
      number: "INV-2039",
      clientId: "cli_kova",
      projectId: "prj_1",
      issueDate: "2026-11-05",
      dueDate: "2026-11-19",
      amountUsd: 2050,
      status: "Paid",
      items: [
        { desc: "Brand Strategy & Naming Workshop", qty: 1, rateUsd: 2050 }
      ]
    }
  ],
  activity: [
    { id: "a1", text: "Meera Nair commented on Brand Identity & Packaging", time: "2h ago", tone: "amber" },
    { id: "a2", text: "INV-2042 (Nori Labs) is now past due — send reminder", time: "5h ago", tone: "danger" },
    { id: "a3", text: "You uploaded Homepage Hero & Pricing UI v1.4", time: "Yesterday", tone: "blue" },
    { id: "a4", text: "Kabir Mehta approved Production Website Handover", time: "Dec 11", tone: "success" }
  ]
};
