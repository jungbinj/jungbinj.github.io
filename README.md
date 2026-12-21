# Jungbin Jin, portfolio

A plain Jekyll site. GitHub builds it, so there is nothing to install.

## Put it online

1. On GitHub, create a **public** repository named `jungbinj.github.io`.
2. Unzip the download, open the folder, select everything inside it and drag it onto the repository's upload page. Upload the contents, not the folder itself. Commit.
3. In the repository, open **Settings, Pages**. Under "Build and deployment" choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute or two the site is at https://jungbinj.github.io

## Edit an article

Each project is one file in `_projects`. Open it on GitHub, press the pencil, write, commit. The site updates by itself. The lines between the `---` marks at the top are the title, date and tools. Everything below is your article, in Markdown.

## Add a picture

1. Upload it to `assets/img`.
2. In the article, replace the matching `{% include figure.html need="..." %}` line with
   `{% include figure.html image="my-picture.png" caption="What to notice." %}`

To use a picture on the home page as well, add `cover: my-picture.png` at the top of the file.

## Add a project

Copy `templates/new-project.md` into `_projects`, rename it (the file name becomes the web address), and fill it in. It appears on the home page and in the SQL table by itself.

## Before you share it

Set `show_notes: false` in `_config.yml`. That hides every dashed "to do" box and image placeholder. 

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
