---
order: 9                       # position in your story, higher is later
chapter: own                   # early, engr or own (see _data/chapters.yml)
short: Two words               # label on the route map
title: A title that says what happened
summary: One sentence. What was the problem, and what did you find?
when: January 2027
made: "2027-01"                # year and month, used for sorting
team_size: 1
number: 25%                    # the headline result
finding: less time to do the thing
ref: B2                        # shown in the formula bar
formula: "=SUM(B3:B20)"        # one real formula from the project
who: Me
tools: [Python, Excel]
skills: [Python, Statistics]   # searchable in the SQL table on the Projects page
cover: my-picture.png          # a file in assets/img, used on the home page
# links:
#   - name: Code
#     url: https://github.com/jungbinj/your-repo
---

Open with the problem, in two or three sentences. Who had it?

## How it works

Code goes between three backticks, with the language after the first three:

```sql
SELECT * FROM projects;
```

## What I tried first

Write normally. Leave an empty line between paragraphs.
**Bold** and [links](https://example.com) work like this.

{% include figure.html image="my-picture.png" caption="What the reader should notice." %}

## What changed

- A list item
- Another one

## What I took from it

What would you do differently?
