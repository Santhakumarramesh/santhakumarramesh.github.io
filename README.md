# Healthcare Data Scientist Portfolio

Personal portfolio for **Santhakumar Ramesh**, a data scientist working on healthcare and biomedical research: interpretable machine learning on clinical, public health, motion-capture and genomic data.

**Live site:** [santhakumarramesh.github.io](https://santhakumarramesh.github.io)

## What the site includes

| Area | Purpose |
|------|---------|
| **Hero** | Split layout: positioning, photo, profile links, illustrative signal panel. |
| **Featured research** | OpenCap gait analysis, military TBI outcome prediction, Indian ASCVD Genomic Atlas, Parkinsonian balance phenotypes. Figures show study design only. |
| **Research map** | Interactive diagram linking data sources, methods and health questions through ten projects. On small screens it becomes three tappable lists. Selecting an item filters the directory. |
| **Research directory** | Expandable case studies with question, data, approach, status and code links, plus a manuscript status table. |
| **Interactive Research Lab** | Five browser demos: SHAP explanation, EEG rhythms, gait cycle, decision threshold with ROC and confusion matrix, survey weights. Each has a reset button, instructions, live chart annotations and links to related projects. |
| **Research interests** | Computational neuroscience, EEG and brain-computer interfaces, human movement science. |
| **Experience, skills, certifications, contact** | Match the resume. |

All demo data is generated in the browser and labelled synthetic on the page. No participant data and no unpublished results are in this repo.

## Repo structure

No build step and no dependencies. Every path is relative, so it runs on GitHub Pages as is.

```
├── index.html                    # page structure and copy
├── assets/
│   ├── css/site.css              # design tokens and all styles
│   ├── js/
│   │   ├── theme.js              # marks JS as available; applies a saved Light/Dark choice before first paint
│   │   ├── content.js            # projects, data sources, methods, health questions
│   │   ├── site.js               # theme selector, menu, research map, directory, demo picker
│   │   └── demos.js              # the five lab demos
│   └── img/
│       ├── profile.jpg           # optimised portrait (640x800)
│       ├── og-image.png          # 1200x630 social sharing image
│       ├── favicon.svg, favicon-32.png, apple-touch-icon.png
├── profile.png                   # original portrait, kept for existing links
├── Santhakumar_Ramesh_Resume_DataScientist.pdf
├── .nojekyll
└── README.md
```

## Colour system ("Scientific Intelligence")

Tokens are defined once at the top of `assets/css/site.css`. Charts read the same tokens, so they follow the theme.

| Token | Light | Dark | Use |
|-------|-------|------|-----|
| `--paper` | `#F8FAFC` | `#0B1120` | Page background (about 60%) |
| `--surface` | `#FFFFFF` | `#182235` | Panels and cards (about 30%) |
| `--teal` | `#0F766E` | `#2DD4BF` | Primary accent (about 10% with indigo) |
| `--indigo` | `#4338CA` | `#818CF8` | Secondary accent |
| `--ink` | `#0F172A` | `#F1F5F9` | Primary text |
| `--muted` | `#475569` | `#94A3B8` | Secondary text |

The header has a Light / Dark / System selector. System follows the device setting.

## Editing content

- **Projects** live in the `P` array in `assets/js/content.js`. Each lists its data sources (`d`), methods (`m`) and health questions (`o`); the research map, filters and manuscript table are drawn from those. Give a project a `paper` field to list it in the manuscript table.
- **Featured research** cards and their figures are plain HTML in `index.html`.
- **Without JavaScript**, visitors see a static copy of the project list and manuscript table inside `<noscript>` blocks in `index.html`. If you change a project in `content.js`, update that copy too.
- **Canonical URL, Open Graph tags and structured data** are in the `<head>` of `index.html` and assume the site is served at `https://santhakumarramesh.github.io/`.

## Deploying

Commit everything to `main`. GitHub Pages serves `index.html` from the repository root; there is nothing to build.

## Canonical timeline (match resume and site)

- **Central Michigan University**, Data Scientist, Sep 2026 to present
- **Department of Precision Medicine, SRM Trichy**, Research Volunteer, Oct 2026 to present
- **University at Buffalo, School of Public Health**, Research Data Analyst, Aug 2025 to July 2026
- **University at Buffalo**, MPS Data Science and Applications, Jan 2025 to Dec 2025 (GPA 3.097)
- **Rajalakshmi Engineering College**, B.E. ECE, Oct 2020 to May 2024 (CGPA 7.83)

## Run locally

```bash
open index.html
```

## Contact

- **Email:** santhar1500@gmail.com
- **LinkedIn:** [linkedin.com/in/ramesh-santhakumar](https://linkedin.com/in/ramesh-santhakumar)
- **GitHub:** [github.com/Santhakumarramesh](https://github.com/Santhakumarramesh)
