# Email draft to Agensi.io (English)

Subject: Re: MoonBazaar Helper Skill submission — willing to list free / low-cost and comply with security review

Dear Agensi Team,

Thank you for your review and feedback on our Skill submission. We are happy to list the Skill initially as **free** (or at a low introductory price of **$3–$5** once approved) and to comply fully with your security audit and listing requirements.

The Skill is strictly an assistive reading and writing tool: it extracts question stems and options from text the user provides, matches answer drafts to A–E options with negation protection, drafts polite email templates, and generates persona prompts. It does **not** auto-submit forms, bypass CAPTCHA, risk controls, or access restrictions, and it does **not** process or store usernames, passwords, license keys, API secrets, or session cookies.

All bundled scripts run locally with Node.js 18+ and make no network requests by default. There are no bundled dependencies, executables, obfuscated payloads, hidden backend domains, or hardcoded private keys. The package contains a single root `SKILL.md` with YAML frontmatter plus small, reviewable scripts under `scripts/`. We have run a local static scan covering secrets, dangerous commands, environment harvesting, network access, obfuscation, and prompt-injection phrases, with zero findings. Any optional OpenAI-compatible endpoint is configured solely by the end user through an environment variable; we do not embed any private key.

Code is MIT-licensed, while the MoonBazaar name, logo, icon, and official domains are reserved and not granted for reuse; derivative listings must use distinct branding and must not impersonate the official project. Buyer-facing listing text contains no external links.

Please let us know if any field, file, or wording needs adjustment for the 8-point security scan or editorial review. We are ready to revise and resubmit promptly.

Best regards,
MoonBazaar Helper Team
