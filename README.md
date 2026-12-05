# Dandi Prayogo (Binbin) — Digital Showroom

Personal portfolio / digital showroom untuk Dandi Prayogo (Binbin) — Web Developer & Android Developer.

Live: https://dandiprayogo.github.io/

---

## Tentang

Website statis bergaya curated gallery dengan scroll-driven storytelling. Fokus pada:

- Kejelasan alur dan keterbacaan kode
- Tools nyata untuk workflow sehari-hari
- Tampilan tenang dengan aksen emas (#D9C175)

---

## Fitur

- Responsif penuh (mobile & desktop)
- Dark / light mode (respect prefers-color-scheme, tersimpan di localStorage)
- Command palette (Ctrl/Cmd + K) untuk navigasi cepat
- Scroll reveal halus (IntersectionObserver)
- Scroll progress indicator
- Galeri dinamis dari gallery.json
- Case study page (workflow-task-board.html)
- Aksesibilitas: skip link, aria-current, fokus terlihat, prefers-reduced-motion
- SEO: OG meta, robots.txt, sitemap.xml

---

## Struktur

    /
    ├── index.html
    ├── workflow-task-board.html   <- case study
    ├── style.css
    ├── case-study.css
    ├── main.js
    ├── gallery.json
    ├── favicon.svg
    ├── robots.txt
    ├── sitemap.xml
    └── .nojekyll

---

## Development

Karena menggunakan fetch untuk gallery.json, JANGAN buka index.html langsung via file://.
Gunakan server lokal:

    # Python
    python3 -m http.server 8000

    # Atau Node
    npx serve .

Buka http://localhost:8000

---

## Update Konten

Edit gallery.json untuk menambah/mengubah proyek.

Format data:

    {
      "lastUpdated": "Desember 2025",
      "showcase": [
        {
          "title": "...",
          "stack": "...",
          "desc": "...",
          "detail": "...",
          "link": "...",
          "linkLabel": "...",
          "image": "..."
        }
      ],
      "archive": [
        {
          "title": "...",
          "stack": "...",
          "date": "...",
          "desc": "...",
          "link": "..."
        }
      ]
    }

---

## Kontak

- GitHub: https://github.com/dandiprayogo

---

© Dandi Prayogo (Binbin). Built with plain HTML, CSS & JS.
