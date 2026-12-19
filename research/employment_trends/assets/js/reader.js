// PDF.js 6.5.438 (legacy build), served locally with its Apache 2.0 license.
const english = document.documentElement.lang === 'en';
const $ = id => document.getElementById(id);
const field = $('page');
const main = document.querySelector('main');
const sheet = document.querySelector('article');
let pdf, current, factor = 1, revision = 0, active;

function error(reason) {
    console.error(reason);
    $('status').textContent = english
        ? 'Unable to open this page. Reload the reader and try again.'
        : 'No se pudo abrir esta página. Recarga el lector para volver a intentarlo.';
}

async function draw() {
    const id = ++revision;
    active?.cancel();
    $('status').textContent = english ? 'Loading…' : 'Cargando…';
    sheet.hidden = true;
    try {
        const page = await pdf.getPage(current);
        if (id !== revision) return;
        const available = main.clientWidth - 2 * parseFloat(getComputedStyle(main).paddingLeft);
        const width = Math.min(available, 920) * factor;
        const original = page.getViewport({scale: 1});
        const scale = Math.min(width * Math.min(devicePixelRatio || 1, 2) / original.width,
            3900 / Math.max(original.width, original.height));
        const viewport = page.getViewport({scale});
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.setAttribute('aria-hidden', 'true');
        active = page.render({canvasContext: canvas.getContext('2d'), viewport});
        await active.promise;
        if (id !== revision) return;
        active = null;
        sheet.style.width = width + 'px';
        sheet.replaceChildren(canvas);
        sheet.hidden = false;
        $('status').textContent = '';
        const text = await page.getTextContent();
        if (id !== revision) return;
        const transcript = document.createElement('div');
        transcript.className = 'sr';
        transcript.textContent = text.items.map(item => item.str).join(' ');
        sheet.append(transcript);
        page.cleanup();
    } catch (reason) {
        if (id === revision) error(reason);
    }
}

function go(number) {
    current = Math.min(pdf.numPages, Math.max(1, Math.trunc(number) || 1));
    field.value = current;
    $('previous').disabled = current === 1;
    $('next').disabled = current === pdf.numPages;
    history.replaceState(null, '', '#page=' + current);
    window.scrollTo(0, 0);
    main.scrollLeft = 0;
    draw();
}

function fromAddress() {
    go(Number(new URLSearchParams(location.hash.slice(1)).get('page')));
}

function zoom(step) {
    factor = Math.min(3, Math.max(0.5, factor + step));
    $('scale').textContent = Math.round(factor * 100) + '%';
    $('out').disabled = factor === 0.5;
    $('in').disabled = factor === 3;
    draw();
}

async function start() {
    const lib = await import('../vendor/pdfjs/pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    pdf = await lib.getDocument({
        url: new URL('../ensayo/ingenieria-y-futuro-del-trabajo.pdf', import.meta.url).href,
        // Revalidate the PDF even when a new edition keeps the same filename.
        httpHeaders: { 'Cache-Control': 'no-cache' },
        isEvalSupported: false
    }).promise;
    field.max = pdf.numPages;
    $('total').textContent = pdf.numPages;
    document.querySelectorAll('button,input').forEach(el => el.disabled = false);
    document.querySelector('form').onsubmit = event => {
        event.preventDefault();
        go(field.valueAsNumber);
        field.blur();
    };
    field.onchange = () => { if (field.valueAsNumber !== current) go(field.valueAsNumber); };
    $('previous').onclick = () => go(current - 1);
    $('next').onclick = () => go(current + 1);
    $('out').onclick = () => zoom(-0.25);
    $('in').onclick = () => zoom(0.25);
    window.addEventListener('hashchange', fromAddress);
    document.addEventListener('keydown', event => {
        if (event.target === field || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key === 'ArrowRight' && current < pdf.numPages) go(current + 1);
        if (event.key === 'ArrowLeft' && current > 1) go(current - 1);
    });
    let timer;
    window.addEventListener('resize', () => {
        clearTimeout(timer);
        timer = setTimeout(draw, 150);
    });
    fromAddress();
}
start().catch(error);
