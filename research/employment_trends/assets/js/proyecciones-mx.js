(() => {
    const english = document.documentElement.lang === 'en';
    const observed = [
        [2019, 211751], [2020, 230546], [2021, 263708], [2022, 326049],
        [2023, 362887], [2024, 382128], [2025, 370654], [2026, 390092]
    ];
    const [baseYear, base] = observed[observed.length - 1];
    const years = Array.from({length: 5}, (_, i) => baseYear + i);
    const byId = id => document.getElementById(id);
    const format = new Intl.NumberFormat(english ? 'en-US' : 'es-MX', {maximumFractionDigits: 0}).format;

    function growth(start) {
        const [, initial] = observed.find(([year]) => year === start);
        return (base / initial) ** (1 / (baseYear - start)) - 1;
    }

    // La cobertura aumenta de cero en 2026 al valor seleccionado en 2030.
    function trajectory(rate, coverage = 0, productivity = 0) {
        return years.map((year, n) => {
            const reference = base * (1 + rate) ** n;
            const saved = (n / 4) * coverage * productivity / (1 + productivity);
            return [year, reference * (1 - saved)];
        });
    }

    function add(parent, tag, attrs, text) {
        const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
        if (text !== undefined) element.textContent = text;
        parent.appendChild(element);
        return element;
    }

    function chart(svg, series, historical = false) {
        svg.replaceChildren();
        const first = historical ? 2019 : baseYear;
        const x = year => 80 + (year - first) * 756 / (2030 - first);
        const y = value => 315 - (value - 180000) * 285 / 290000;
        if (historical) {
            add(svg, 'rect', {x: x(baseYear), y: 20, width: 836 - x(baseYear), height: 295, fill: '#edf5fa'});
            add(svg, 'text', {x: x(baseYear) + 10, y: 34}, english ? 'Simulation' : 'Simulación');
        }
        for (let v = 200000; v <= 450000; v += 50000) {
            add(svg, 'line', {x1: 80, x2: 836, y1: y(v), y2: y(v), class: 'grid'});
            add(svg, 'text', {x: 68, y: y(v) + 5, 'text-anchor': 'end'}, v / 1000 + (english ? 'k' : ' mil'));
        }
        for (let year = first; year <= 2030; year++) {
            add(svg, 'text', {x: x(year), y: 345, 'text-anchor': 'middle'}, year);
        }
        for (const [name, color, data] of series) {
            const points = data.map(([year, value]) => x(year) + ',' + y(value)).join(' ');
            add(svg, 'polyline', {
                points, stroke: color, fill: 'none', 'stroke-width': 3.6,
                'stroke-dasharray': historical && data !== observed ? '7 5' : 'none'
            });
            for (const [year, value] of data) {
                const dot = add(svg, 'circle', {cx: x(year), cy: y(value), r: 4, fill: color, stroke: 'white'});
                add(dot, 'title', {}, name + ' · ' + year + ' · ' + format(value));
                if (year === 2030) add(svg, 'text', {x: 844, y: y(value) + 5, 'font-weight': 700}, format(value));
            }
        }
    }

    function update() {
        const rate = growth(Number(byId('rate').value));
        const percent = byId('coverage').value + (english ? '%' : ' %');
        const coverage = Number(byId('coverage').value) / 100;
        const scenarios = [
            [english ? 'Baseline' : 'Referencia', '#287ba8', trajectory(rate)],
            ['Cui', '#308a74', trajectory(rate, coverage, 0.2608)],
            ['He', '#bf6d5b', trajectory(rate, coverage, 1.09)]
        ];
        chart(byId('work'), scenarios);
        byId('covout').textContent = percent;
        ['b2030', 'm2030', 'h2030'].forEach((id, i) => {
            byId(id).textContent = format(scenarios[i][2][4][1]);
        });
        byId('mdesc').textContent = english ? 'Cui · ' + percent + ' of hours affected'
            : 'Cui · efecto sobre el ' + percent + ' de las horas';
        byId('hdesc').textContent = english ? 'He · ' + percent + ' of hours affected'
            : 'He · efecto sobre el ' + percent + ' de las horas';
    }

    chart(byId('historical'), [
        [english ? 'Observed employment' : 'Ocupación observada', '#215a86', observed],
        ['Continuidad del 2.44 %', '#308a74', trajectory(growth(2023))],
        ['Continuidad del 1.04 %', '#bd9163', trajectory(growth(2024))]
    ], true);
    byId('rate').addEventListener('change', update);
    byId('coverage').addEventListener('input', update);
    update();
})();
