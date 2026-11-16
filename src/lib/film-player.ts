// Ładuje iframe YouTube (youtube-nocookie.com) dopiero po kliknięciu plakatu.

function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
}

function createFrame(id: string, title: string): HTMLIFrameElement {
  const frame = document.createElement('iframe');
  frame.src = embedUrl(id);
  frame.title = title;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.allowFullscreen = true;
  frame.loading = 'lazy';
  frame.className = 'film-frame';
  return frame;
}

function toButton(link: HTMLAnchorElement): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = link.className;
  button.append(...link.childNodes);
  link.replaceWith(button);
  return button;
}

function enhance(player: HTMLElement): void {
  const link = player.querySelector<HTMLAnchorElement>('[data-film-open]');
  const { id, title } = player.dataset;
  if (!link || !id) return;
  const button = toButton(link);
  button.addEventListener('click', () => {
    const frame = createFrame(id, title ?? '');
    button.replaceWith(frame);
    frame.focus();
  });
}

export function initFilmPlayers(): void {
  for (const player of document.querySelectorAll<HTMLElement>('[data-film]')) enhance(player);
}
