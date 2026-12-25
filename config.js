/**
 * Central branding & copy configuration for Vela Workshop.
 * Edit this single file to customize name, tagline, hero copy, and links.
 */
window.APP_CONFIG = {
  brandName: "Vela Workshop",
  brandTagline: "Client Portal",
  defaultTheme: "dark", // "dark" or "light"

  hero: {
    // Matched dark & light architectural glass sculptures. Clear both strings to use the live WebGL shader instead.
    darkImage: "assets/hero-dark.jpg",
    lightImage: "assets/hero-light.jpg",
    badge: "Client Portal · Live Beta",
    slides: [
      {
        title: "Give every client a calm, premium workspace.",
        subtitle: "Replace messy WhatsApp threads and scattered Drive links with one branded portal for milestones, approvals, and invoices.",
        meta: "Portals · Approvals · Invoices"
      },
      {
        title: "Get feedback faster. Get paid on time.",
        subtitle: "Share deliverables with version tags, collect one-click approvals, and turn completed milestones into printable invoices.",
        meta: "Faster Sign-offs · Zero Chasing"
      },
      {
        title: "Preview exactly what your clients see.",
        subtitle: "Switch between Freelancer Mode and Client View instantly — multi-currency ready for USD, INR, and EUR projects.",
        meta: "Built for Freelancers & Agencies"
      }
    ],
    slideIntervalMs: 6500
  },

  copy: {
    signIn: {
      heading: "Sign in to Vela Workshop",
      subheading: "Manage clients, deliverable approvals, and invoices in one place.",
      submitLabel: "Enter workshop",
      switchPrompt: "New to Vela Workshop?",
      switchAction: "Create an account"
    },
    signUp: {
      heading: "Launch your client portal",
      subheading: "Set up your Vela Workshop workspace in seconds — no credit card required.",
      submitLabel: "Create workshop account",
      switchPrompt: "Already have a workshop?",
      switchAction: "Sign in"
    },
    forgot: {
      heading: "Reset your password",
      subheading: "Enter the email linked to your Vela Workshop account and we'll send a reset link.",
      submitLabel: "Send reset link",
      backLabel: "Back to sign in"
    }
  },

  socialProviders: [
    { id: "google", label: "Google", enabled: true },
    { id: "apple", label: "Apple", enabled: true },
    { id: "github", label: "GitHub", enabled: true }
  ],

  footer: {
    termsUrl: "#terms",
    privacyUrl: "#privacy",
    copyright: "© 2027 Vela Workshop"
  }
};
