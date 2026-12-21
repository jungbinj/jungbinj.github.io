// Section links for each article.
{
  document.querySelectorAll('.post').forEach(post => {
    const toc = post.querySelector('.toc'), hs = [...post.querySelectorAll('.body h2[id]')];
    if (hs.length < 3) return;
    hs.forEach(h => { const a = document.createElement('a'); a.href = '#' + h.id; a.textContent = h.textContent; toc.append(a); });
  });
}
