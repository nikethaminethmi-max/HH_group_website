# Voyage Lanka grupe — Corporate Group Website

A 5-page corporate group website uniting four Sri Lankan businesses under one central online presence, built with semantic HTML5, modular CSS3, and vanilla JavaScript with GSAP & ScrollTrigger.

## Project Structure

```text
├── index.html                              # Main Group Homepage (9 sections)
├── businesses/
│   ├── ahungalla-sea-turtles.html          # Marine Conservation (Home, About, Careers, Contact)
│   ├── ceylon-peacock-travels.html         # Luxury Tourism (Home, About, Careers, Contact)
│   ├── chalana-boat-yard.html              # Marine Engineering (Home, About, Careers, Contact)
│   └── hettihandi-auto-traders.html        # Automotive Trading (Home, About, Careers, Contact)
├── css/
│   ├── global.css                          # Shared variables, typography, header, footer, responsive rules
│   ├── homepage.css                        # Main homepage layout & sections
│   └── businesses.css                      # Per-business theme overrides & 4-section layout
├── js/
│   ├── main.js                             # Preloader & frontend form validation
│   ├── navigation.js                       # Sticky header & mobile drawer
│   └── animations.js                       # GSAP + ScrollTrigger animations (respects reduced-motion)
└── README.md
```

## Key Notes

1. **Working Group Name:** `Voyage Lanka grupe` is used as the working parent name and can be updated across the HTML files once confirmed.
2. **Editable Placeholders:** Unverified details (especially for *Hetti Handi Auto Traders* and unverified metrics) are marked with `.placeholder-tag` badges so no facts are fabricated.
3. **Contact Forms:** Forms include frontend validation and display a notice explaining that backend or email service integration (e.g., Formspree, EmailJS, or a Java/SMTP endpoint) is required for live submissions.
4. **Running Locally:** Open `index.html` directly in a browser or use VS Code **Live Server**.
