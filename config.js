/**
 * Central branding & copy configuration.
 * Edit this single file to rebrand the login page for your app.
 */
window.APP_CONFIG = {
  brandName: "Vela",
  brandTagline: "Workspace",
  defaultTheme: "dark", // "dark" or "light"

  hero: {
    // Matched dark & light architectural glass sculptures. Clear both strings to use the live WebGL shader instead.
    darkImage: "assets/hero-dark.jpg",
    lightImage: "assets/hero-light.jpg",
    badge: "Early Access · 2027",
    slides: [
      {
        title: "Every great idea deserves a calm place to begin.",
        subtitle: "Sign in to pick up right where you left off across every device, synced effortlessly in real time.",
        meta: "Design · Craft · Velocity"
      },
      {
        title: "Built for focus. Tuned for speed.",
        subtitle: "Zero clutter, instant keyboard flow, and thoughtful details that stay out of your way until you need them.",
        meta: "99.99% Uptime · Edge Synced"
      },
      {
        title: "Private by default, ready for your team.",
        subtitle: "End-to-end session security, passkey-ready flows, and granular workspace permissions out of the box.",
        meta: "SOC 2 Ready · Zero-Trust"
      }
    ],
    slideIntervalMs: 6500
  },

  copy: {
    signIn: {
      heading: "Welcome back",
      subheading: "Sign in to your account to continue.",
      submitLabel: "Sign in",
      switchPrompt: "New here?",
      switchAction: "Create an account"
    },
    signUp: {
      heading: "Create your account",
      subheading: "Get started in seconds — no credit card required.",
      submitLabel: "Create account",
      switchPrompt: "Already have an account?",
      switchAction: "Sign in"
    },
    forgot: {
      heading: "Reset your password",
      subheading: "Enter the email linked to your account and we'll send a reset link.",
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
    copyright: "© 2027 Vela Inc."
  }
};
