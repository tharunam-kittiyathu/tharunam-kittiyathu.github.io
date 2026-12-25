// Turn each episode's list into one card per artwork: the picture, a download sized for
// this screen, and the other sizes folded away. Without it the plain list stays.
(() => {
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(screen.width * ratio);
  const height = Math.round(screen.height * ratio);

  // The closest shape first, then the smallest size that covers the screen.
  function best(links) {
    const sizes = links.map((link) => {
      const [, w, h] = link.textContent.match(/(\d+)×(\d+)/) || [];
      return { link, w: Number(w), h: Number(h) };
    }).filter((size) => size.w && !/^Original/.test(size.link.textContent));
    const off = (size) => Math.abs(Math.log((size.w / size.h) / (width / height)));
    const closest = Math.min(...sizes.map(off));
    const same = sizes.filter((size) => off(size) - closest < 0.05).sort((a, b) => a.w * a.h - b.w * b.h);
    // Scaled screens report a pixel or two over their real size.
    return same.find((size) => size.w >= width - 4 && size.h >= height - 4) || same[same.length - 1];
  }

  // Pressing a size shows that very file, with a button to download it.
  const dialog = document.createElement("dialog");
  dialog.className = "size-dialog";
  dialog.setAttribute("aria-labelledby", "size-title");
  dialog.innerHTML = `<h3 id="size-title"></h3><p></p><img alt="">
    <a class="get" download>Download</a>
    <form method="dialog"><button>Close</button></form>`;
  const [heading, detail, picture, download] = dialog.querySelectorAll("h3, p, img, a");
  if (dialog.showModal) document.body.append(dialog);
  // A press on the dimmed page around the box closes it.
  dialog.addEventListener("click", (event) => {
    // The box's own padding counts as the dialog too, so check where the press landed.
    const box = dialog.getBoundingClientRect();
    const outside = event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom;
    if (event.target === dialog && outside) dialog.close();
  });

  function show(link, title) {
    const file = link.getAttribute("href");
    heading.textContent = title;
    detail.textContent = link.textContent;
    picture.removeAttribute("src");
    const [, w, h] = link.textContent.match(/(\d+)×(\d+)/) || [];
    if (w) { picture.width = Number(w); picture.height = Number(h); }
    picture.alt = `${title}, ${link.textContent}`;
    picture.src = file;
    download.href = file;
    dialog.showModal();
  }

  for (const section of document.querySelectorAll(".episode")) {
    const grid = document.createElement("div");
    grid.className = "arts";
    for (const list of section.querySelectorAll("ul.downloads")) {
      const card = document.createElement("div");
      card.className = "art";
      const parts = [];
      for (let el = list.previousElementSibling; el && el.matches("img, h3"); el = el.previousElementSibling) {
        parts.unshift(el);
      }
      parts.sort((a, b) => (a.tagName === "IMG" ? -1 : b.tagName === "IMG" ? 1 : 0));
      card.append(...parts);
      // The episode's first artwork has no title of its own.
      if (!card.querySelector("h3")) {
        const title = document.createElement("h3");
        title.textContent = "Cover art";
        card.append(title);
      }

      const pick = best([...list.querySelectorAll("a")]);
      if (pick) {
        const get = document.createElement("a");
        get.className = "get";
        get.href = pick.link.getAttribute("href");
        get.download = "";
        get.textContent = `Download for this screen · ${pick.w}×${pick.h}`;
        const more = document.createElement("details");
        const summary = document.createElement("summary");
        summary.textContent = "All sizes";
        more.append(summary, list);
        card.append(get, more);
      } else {
        card.append(list);
      }
      list.addEventListener("click", (event) => {
        const link = event.target.closest("a");
        // Ctrl, Shift and Cmd presses keep their usual meaning.
        if (!link || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        show(link, card.querySelector("h3").textContent);
      });
      grid.append(card);
    }
    section.append(grid);
  }

  // The page opens on a list of episodes; #ep01 shows that episode's wallpapers. It waits
  // until the page's own script has shown every episode that is out.
  const PER_PAGE = 6;
  document.addEventListener("DOMContentLoaded", () => {
    const episodes = [...document.querySelectorAll(".episode:not([hidden])")];
    if (!episodes.length) return;

    const list = document.createElement("ul");
    list.className = "episode-list";
    const pager = document.createElement("nav");
    pager.className = "pager";
    pager.setAttribute("aria-label", "Pages of episodes");
    const all = document.createElement("a");
    all.className = "all-episodes";
    all.href = "#page-1";
    all.textContent = "← All episodes";
    episodes[0].before(all, list);
    document.querySelector("main").append(pager);

    const entries = episodes.map((section) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${section.id}`;
      const picture = section.querySelector("img");
      if (picture) link.append(picture.cloneNode());
      const title = document.createElement("h2");
      title.textContent = section.querySelector("h2").textContent;
      const count = section.querySelectorAll("ul.downloads").length;
      const detail = document.createElement("p");
      detail.textContent = count === 1 ? "1 wallpaper" : `${count} wallpapers`;
      link.append(title, detail);
      item.append(link);
      return item;
    });
    const pages = Math.ceil(entries.length / PER_PAGE);
    let page = 1;

    function pageLink(number, text, current) {
      const link = document.createElement(number ? "a" : "span");
      if (number) link.href = `#page-${number}`;
      if (current) link.setAttribute("aria-current", "page");
      link.textContent = text;
      return link;
    }

    function render() {
      const id = location.hash.slice(1);
      const open = episodes.find((section) => section.id === id);
      const asked = Number((id.match(/^page-(\d+)$/) || [])[1]);
      // "All episodes" goes back to the page of the list that was left.
      if (open) page = Math.floor(episodes.indexOf(open) / PER_PAGE) + 1;
      else page = Math.min(Math.max(asked || 1, 1), pages);

      for (const section of episodes) section.hidden = section !== open;
      all.hidden = !open;
      all.href = `#page-${page}`;
      list.hidden = !!open;
      pager.hidden = !!open || pages < 2;
      list.replaceChildren(...entries.slice((page - 1) * PER_PAGE, page * PER_PAGE));
      const numbers = Array.from({ length: pages }, (_, i) => pageLink(i + 1, String(i + 1), i + 1 === page));
      pager.replaceChildren(pageLink(page > 1 ? page - 1 : 0, "← Newer"), ...numbers,
        pageLink(page < pages ? page + 1 : 0, "Older →"));
    }

    render();
    addEventListener("hashchange", () => {
      if (dialog.open) dialog.close(); // Back leaves the episode the popup belongs to.
      render();
      scrollTo(0, 0);
    });
  });
})();
