function simulate([graduates, participation, growth, exits, rotation, pending, salary, surcharge, payroll, additional]) {
    const cost = salary * 12 * (1 + surcharge / 100) / (payroll / 100) / (additional / 100) / 1e6;
    let previous = 390092, target = previous, keep = 0, invest = 0;
    const initialPending = pending;
    return [383574.28, 376901.41, 370071.04, 363080.74].map((demand, year) => {
        const entrants = graduates * participation / 100 * (1 + growth / 100) ** year;
        const seekers = pending + entrants + previous * (rotation - exits) / 100;
        const hires = Math.max(0, demand - previous * (1 - rotation / 100));
        pending = Math.max(0, seekers - hires);
        const targetHires = entrants + target * (rotation - exits) / 100;
        target += entrants - target * exits / 100;
        const jobs = Math.max(0, target - demand);
        const annual = jobs * cost;
        const fixed = (390092 - demand) * cost;
        invest += annual;
        keep += fixed;
        previous = demand;
        return [demand, entrants, seekers, hires, seekers ? hires / seekers * 100 : null, pending,
            target, jobs, annual, invest, fixed, keep, (390092 - demand) * salary * 12 / 1e6,
            targetHires + initialPending ? 100 * targetHires / (targetHires + initialPending) : null];
    });
}

const english = document.documentElement.lang === 'en';
const form = document.querySelector('#model');
const message = document.querySelector('#status');
const output = document.querySelector('#output');
function render() {
    const values = Array.from(form.querySelectorAll('input'), input => input.valueAsNumber);
    output.innerHTML = '';
    if (!form.checkValidity() || values[3] > values[4]) {
        message.textContent = english
            ? 'Check the inputs. Permanent exits cannot exceed total turnover.'
            : 'Revise los valores. Las salidas definitivas deben ser menores o iguales a la rotación.';
        return;
    }
    const years = simulate(values);
    const format = (n, digits = 0) => n === null ? '—' : n.toLocaleString(english ? 'en-US' : 'es-MX', {minimumFractionDigits: digits, maximumFractionDigits: digits});
    message.textContent = years.some(row => row[3] > row[2])
        ? english ? 'Too few workers are available to fill these openings. Required placement may exceed 100%.'
            : 'La oferta es insuficiente para cubrir las altas requeridas. La absorción requerida puede superar el 100 %.'
        : english ? 'Cumulative spending to stabilize the backlog by 2030 · MXN ' + format(years[3][9]) + ' million'
            : 'Gasto acumulado para estabilizar el rezago en 2030 · ' + format(years[3][9]) + ' mdp';
    const labels = english ? [
        'Baseline jobs', 'New entrants', 'Job seekers', 'Hires needed', 'Placement (%)',
        'Still seeking work', 'Stable backlog · jobs', 'Jobs to fund',
        'Stable backlog · annual MXN millions', 'Stable backlog · cumulative MXN millions',
        'Constant workforce · annual MXN millions', 'Constant workforce · cumulative MXN millions',
        'Annual earnings gap (MXN millions)', 'Placement with stable backlog (%)'
    ] : ['Continuidad · puestos', 'Nuevos aspirantes', 'Personas en búsqueda', 'Altas requeridas',
        'Absorción (%)', 'Pendientes', 'Rezago estable · puestos', 'Puestos por financiar',
        'Rezago estable · mdp anuales', 'Rezago estable · mdp acumulados', 'Plantilla constante · mdp anuales',
        'Plantilla constante · mdp acumulados', 'Brecha salarial anual (mdp)', 'Absorción con rezago estable (%)'];
    output.innerHTML = labels.map((label, i) => '<tr><th scope="row">' + label + '</th>' +
        years.map(row => '<td>' + format(row[i], [4,13].includes(i) ? 2 : 0) + '</td>').join('') + '</tr>').join('');
}
form.addEventListener('input', render);
form.addEventListener('reset', () => setTimeout(render, 0));
render();
