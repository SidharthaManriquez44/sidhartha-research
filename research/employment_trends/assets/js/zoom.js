const zoom = document.getElementById('zoom');
const enlarged = zoom.querySelector('img');
document.querySelectorAll('.magnify').forEach(button => {
    button.addEventListener('click', () => {
        const chart = button.querySelector('img');
        enlarged.src = chart.src;
        enlarged.alt = chart.alt;
        zoom.querySelector('strong').textContent = chart.alt;
        zoom.showModal();
        zoom.scrollTop = 0;
        zoom.scrollLeft = 0;
    });
});
zoom.querySelector('button').onclick = () => zoom.close();
zoom.addEventListener('click', event => {
    if (event.target === zoom) zoom.close();
});
enlarged.onclick = () => enlarged.classList.toggle('actual');
zoom.onclose = () => enlarged.classList.remove('actual');
