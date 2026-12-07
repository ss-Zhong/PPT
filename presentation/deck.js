(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slides > section')];
  const contents = document.getElementById('contents');
  const viewer = document.getElementById('image-viewer');
  const speakerScript = document.getElementById('speaker-script');
  const dialogs = [contents, viewer, speakerScript];
  const counter = document.getElementById('slide-counter');
  const groups = new Map();
  slides.forEach((slide, index) => {
    if (!groups.has(slide.dataset.part)) groups.set(slide.dataset.part, []);
    groups.get(slide.dataset.part).push({ slide, index });
  });
  for (const [title, entries] of groups) {
    const group = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = `${title} · ${entries.length} 页`;
    const list = document.createElement('ol');
    entries.forEach(({ slide, index }) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.slideIndex = String(index);
      const number = document.createElement('span');
      number.textContent = String(index + 1).padStart(2, '0');
      button.append(number, document.createTextNode(slide.dataset.title));
      button.addEventListener('click', () => { contents.close(); Reveal.slide(index); });
      li.append(button); list.append(li);
    });
    group.append(heading, list);
    document.getElementById('contents-list').append(group);
  }
  const toggleContents = () => {
    if (viewer.open) viewer.close();
    if (speakerScript.open) speakerScript.close();
    if (contents.open) contents.close(); else contents.showModal();
  };
  document.getElementById('menu-toggle').addEventListener('click', toggleContents);
  document.getElementById('script-toggle').addEventListener('click', () => {
    const slide = Reveal.getCurrentSlide();
    if (!slide) return;
    const notes = slide.querySelector('.notes').cloneNode(true);
    document.getElementById('speaker-script-title').textContent = slide.dataset.title;
    document.getElementById('speaker-script-body').replaceChildren(...notes.childNodes);
    speakerScript.showModal();
  });
  document.getElementById('fullscreen-toggle').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else if (document.documentElement.webkitRequestFullscreen) document.documentElement.webkitRequestFullscreen();
    } catch (error) { console.warn('浏览器未允许全屏，请使用浏览器的全屏菜单。', error); }
  });
  for (const dialog of dialogs) {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) dialog.close();
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'm' && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); toggleContents(); }
  });
  for (const image of document.querySelectorAll('img[data-zoom]')) {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `${image.alt}，点击放大`);
    const openImage = () => {
      const enlarged = (image.closest('.labeled-evidence') || image).cloneNode(true);
      for (const item of enlarged.matches('img') ? [enlarged] : enlarged.querySelectorAll('img')) {
        item.removeAttribute('tabindex'); item.removeAttribute('role'); item.removeAttribute('aria-label'); item.removeAttribute('data-zoom');
      }
      viewer.querySelector('.image-scroll').replaceChildren(enlarged);
      viewer.showModal();
      viewer.querySelector('.image-scroll').scrollTo(0, 0);
    };
    image.addEventListener('click', openImage);
    image.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openImage(); }
    });
  }
  function updateState() {
    const slide = Reveal.getCurrentSlide();
    const index = slides.indexOf(slide);
    const chapter = slide.dataset.part.replace(/^0[1-4] /, '');
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${slides.length} · ${chapter}`;
    document.title = `${slide.dataset.title} · Agent 记忆项目二期验收`;
    document.querySelectorAll('[data-slide-index]').forEach(button => button.setAttribute('aria-current', String(Number(button.dataset.slideIndex) === index)));
  }
  Reveal.initialize({
    width:1280, height:720, margin:0.08, minScale:0.15, maxScale:3.0,
    center:false, hash:true, history:true, controls:true,
    controlsLayout:'edges', controlsBackArrows:'visible', progress:false,
    transition:'none',
    transitionSpeed:'fast', backgroundTransition:'none', navigationMode:'linear',
    scrollActivationWidth:0, showNotes:false, pdfSeparateFragments:false, pdfMaxPagesPerSlide:1,
    keyboardCondition:() => dialogs.every(dialog => !dialog.open),
    plugins:[RevealNotes]
  }).then(updateState);
  Reveal.on('slidechanged', updateState);
})();
