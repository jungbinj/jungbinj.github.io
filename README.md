# Jungbin Jin, portfolio

**[View the live site](https://jungbinj.github.io)**

A plain Jekyll site. GitHub builds it, so there is nothing to install.

## Edit an article

Each project is one file in `_projects`. Open it on GitHub, press the pencil, write, commit. The site updates by itself. The lines between the `---` marks at the top are the title, date and tools. Everything below is your article, in Markdown.

## Add a picture

1. Upload it to `assets/img`.
2. In the article, add this line where the picture should appear:
   `{% include figure.html image="my-picture.png" caption="What to notice." %}`

To use a picture on the home page as well, add `cover: my-picture.png` at the top of the file.

## Add a project

Copy `templates/new-project.md` into `_projects`, rename it (the file name becomes the web address), and fill it in. It appears on the home page and in the SQL table by itself.

## Where things are

| Folder | What it holds |
|---|---|
| `_projects` | your articles |
| `_data/chapters.yml` | the chapters on the home page |
| `_data/experience.yml` | jobs and internships, shown on the About page once you add one |
| `about.md`, `index.html` | About page, home page |
| `assets/css/style.css` | colors, type and layout |
| `assets/query.js` | the small SQL reader behind the Projects page table |
| `_includes/figures` | the charts |
