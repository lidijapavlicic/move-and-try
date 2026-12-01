/* December story: show the canonical Journal article only when publicly available. */
export async function mountDecemberStory(root, language) {
  const card = root.querySelector('[data-december-journal]');
  if (!card || card.dataset.loading === '1') return;
  const feed = window.MoveTryJournalPublicFeed;
  if (!feed) return;
  card.dataset.loading = '1';
  const lang = language === 'en' ? 'en' : 'hr';
  try {
    const {items, columns} = await feed.fetchFeed();
    if (!card.isConnected) return;
    const article = items.find(item =>
      item?.columnSlug === 'nikolina' &&
      String(item.titleHr || '').trim().replace(/[?？]$/, '') === 'Što djeca zapravo pamte od blagdana'
    );
    const column = columns.find(item => item?.slug === 'nikolina');
    const post = article && feed.localizePost(article, lang, column);
    if (!post) return;
    const copy = card.querySelector('.dec-sidecopy');
    if (!copy) return;
    const make = (tag, cls, value) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (value) node.textContent = value;
      return node;
    };
    const eyebrow = make('div', 'dec-eyebrow', lang === 'hr' ? 'PROSINAČKA KOLUMNA' : 'DECEMBER COLUMN');
    const title = make('h3', '', post.title);
    const author = make('p', 'dec-story-author', 'Nikolina Đurić');
    const desc = make('p', 'dec-story-excerpt', post.description);
    const link = make('a', 'dec-cta dec-story-link', lang === 'hr' ? 'PROČITAJ PRIČU →' : 'READ THE STORY →');
    link.href = post.url;
    const art = card.querySelector('.dec-journal-art');
    if (post.image && art) {
      const image = make('img', 'dec-story-image');
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('load', () => art.classList.add('dec-story-has-image'), {once:true});
      image.addEventListener('error', () => { image.remove(); art.classList.remove('dec-story-has-image'); }, {once:true});
      art.prepend(image);
      image.src = post.image;
    }
    copy.replaceChildren(eyebrow, title, author, desc, link);
    card.classList.add('dec-story-published');
  } catch (error) {
    console.warn('MOVE&TRY December Journal story:', error);
  } finally {
    delete card.dataset.loading;
  }
}
