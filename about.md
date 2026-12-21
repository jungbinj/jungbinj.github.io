---
layout: default
title: About
permalink: /about/
summary: How I got from Tokyo to industrial engineering at Michigan.
---
<div class="about wrap" markdown="1">

# About

I grew up in Tokyo and speak English, Japanese and Korean at a native level. I am now in Ann Arbor, studying industrial and operations engineering at the University of Michigan.

In my first semester I took an engineering course built around healthcare. Our team ran an optimization model that gave four hospital residents exactly 23 shifts each. The solution was mathematically optimal, yet one resident's workload was uneven from month to month. That experience shaped my interest in how models represent, or fail to represent, the people they affect.

I am interested in roles that connect operations, data and decision-making, including operations research, consulting, analytics and technology.

{% include note.html text="This is your story, so make it sound like you. Why industrial engineering? What was school in Tokyo like? What do you do outside class?" %}

{% if site.data.experience and site.data.experience.size > 0 %}
## Experience

<ul class="jobs">{% for j in site.data.experience %}<li><b>{{ j.role }}, {{ j.place }}</b><time>{{ j.dates }}</time><p>{{ j.text }}</p></li>{% endfor %}</ul>
{% endif %}

## Education

<ul class="jobs"><li><b>University of Michigan, Ann Arbor</b><time>Expected May 2030</time><p>Bachelor of Science in Engineering, Industrial and Operations Engineering. So far: introduction to industrial and operations engineering, introduction to engineering, programming, calculus and chemistry.</p></li></ul>

## Tools I have used

Python, SQL (DuckDB), Gurobi, Excel, Tableau, Java and Git.

## Contact

The best way to reach me is [LinkedIn]({{ site.linkedin }}). My code is on [GitHub]({{ site.github }}).

</div>
