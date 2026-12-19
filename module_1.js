/**
 * Модуль 1: Подвижный (флюидный) интеллект (Домен Gf)
 * 15 задач на выявление скрытых закономерностей, матричную логику,
 * абстрактные правила трансформации и дедукцию без опоры на школьные знания.
 */

(function () {
    // Вспомогательная функция для отрисовки SVG-элементов прогрессивных матриц
    function drawCellSVG(spec) {
        if (spec === '?') {
            return `<svg width="64" height="64" viewBox="0 0 64 64">
                <rect x="4" y="4" width="56" height="56" rx="8" fill="#1e2230" stroke="#6366f1" stroke-width="2" stroke-dasharray="4 4"/>
                <text x="32" y="40" text-anchor="middle" fill="#a5b4fc" font-size="24" font-weight="bold">?</text>
            </svg>`;
        }

        const { shape = 'circle', fill = 'none', stroke = '#e2e8f0', count = 1, rot = 0, dot = false } = spec;
        const fillCol = fill === 'solid' ? '#6366f1' : (fill === 'half' ? 'url(#halfGrad)' : 'none');

        function singleShape(cx, cy, r) {
            let el = '';
            if (shape === 'circle') {
                el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fillCol}" stroke="${stroke}" stroke-width="2.5"/>`;
            } else if (shape === 'square') {
                const s = r * 1.7;
                el = `<rect x="${cx - s / 2}" y="${cy - s / 2}" width="${s}" height="${s}" fill="${fillCol}" stroke="${stroke}" stroke-width="2.5"/>`;
            } else if (shape === 'triangle') {
                const p1 = `${cx},${cy - r * 1.15}`;
                const p2 = `${cx - r},${cy + r * 0.85}`;
                const p3 = `${cx + r},${cy + r * 0.85}`;
                el = `<polygon points="${p1} ${p2} ${p3}" fill="${fillCol}" stroke="${stroke}" stroke-width="2.5"/>`;
            } else if (shape === 'diamond') {
                const p1 = `${cx},${cy - r * 1.15}`;
                const p2 = `${cx + r},${cy}`;
                const p3 = `${cx},${cy + r * 1.15}`;
                const p4 = `${cx - r},${cy}`;
                el = `<polygon points="${p1} ${p2} ${p3} ${p4}" fill="${fillCol}" stroke="${stroke}" stroke-width="2.5"/>`;
            }
            if (dot) {
                el += `<circle cx="${cx}" cy="${cy}" r="3" fill="#f59e0b"/>`;
            }
            return el;
        }

        let inner = '';
        if (count === 1) {
            inner = singleShape(32, 32, 16);
        } else if (count === 2) {
            inner = singleShape(20, 32, 10) + singleShape(44, 32, 10);
        } else if (count === 3) {
            inner = singleShape(32, 18, 8.5) + singleShape(19, 43, 8.5) + singleShape(45, 43, 8.5);
        }

        return `<svg width="64" height="64" viewBox="0 0 64 64">
            <defs>
                <linearGradient id="halfGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="50%" stop-color="#6366f1"/>
                    <stop offset="50%" stop-color="transparent"/>
                </linearGradient>
            </defs>
            <rect x="2" y="2" width="60" height="60" rx="8" fill="#141720" stroke="#2e3446" stroke-width="1.5"/>
            <g transform="rotate(${rot} 32 32)">
                ${inner}
            </g>
        </svg>`;
    }

    function renderMatrixGrid(cells) {
        let html = `<div style="display:grid; grid-template-columns:repeat(3, 68px); gap:8px; background:#0f1117; padding:12px; border-radius:12px; border:1px solid #2e3446;">`;
        cells.forEach(c => {
            html += `<div style="display:flex;align-items:center;justify-content:center;">${drawCellSVG(c)}</div>`;
        });
        html += `</div>`;
        return html;
    }

    function makeChoiceTask(config) {
        return {
            id: config.id,
            category: config.category,
            promptSummary: config.promptSummary,
            render(container, submit) {
                const keys = ['A', 'B', 'C', 'D', 'E'];
                let visualBlock = config.visualHtml ? `<div class="task-visual">${config.visualHtml}</div>` : '';

                container.innerHTML = `
                    <div>
                        <div class="task-prompt">${config.prompt}</div>
                        ${config.subtext ? `<div class="task-subtext">${config.subtext}</div>` : ''}
                        ${visualBlock}
                        <div class="options-grid" id="opt-grid">
                            ${config.options.map((opt, i) => `
                                <button type="button" class="option-btn" data-idx="${i}">
                                    <span class="option-key">${keys[i]}</span>
                                    <span style="display:flex;align-items:center;gap:8px;">${opt.label}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `;

                container.querySelectorAll('.option-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const chosenIdx = parseInt(btn.dataset.idx, 10);
                        const isCorrect = chosenIdx === config.correctIndex;
                        submit({
                            isCorrect,
                            userAnswer: config.options[chosenIdx].value || keys[chosenIdx],
                            correctAnswer: config.options[config.correctIndex].value || keys[config.correctIndex]
                        });
                    });
                });
            }
        };
    }

    const tasks = [
        // 1. Числовая закономерность второго порядка
        makeChoiceTask({
            id: 'gf_01',
            category: 'sequence_induction',
            promptSummary: 'Числовой ряд с нарастающим шагом',
            prompt: 'Найдите число, которое должно стоять вместо знака вопроса:',
            visualHtml: `<div style="font-size:1.5rem; font-weight:700; letter-spacing:0.08em; font-family:monospace;">4 &nbsp;→&nbsp; 7 &nbsp;→&nbsp; 13 &nbsp;→&nbsp; 25 &nbsp;→&nbsp; 49 &nbsp;→&nbsp; <span style="color:#6366f1;">?</span></div>`,
            options: [
                { label: '73', value: '73' },
                { label: '97', value: '97' },
                { label: '98', value: '98' },
                { label: '85', value: '85' }
            ],
            correctIndex: 1 // *2 - 1 (или +3, +6, +12, +24, +48 -> 49+48=97)
        }),

        // 2. Прогрессивная матрица 3x3 (форма + количество)
        makeChoiceTask({
            id: 'gf_02',
            category: 'raven_matrix',
            promptSummary: 'Матрица 3x3: комбинация формы и количества',
            prompt: 'Определите закономерность по строкам и столбцам. Какая фигура должна быть на месте «?»?',
            visualHtml: renderMatrixGrid([
                { shape: 'circle', count: 1, fill: 'none' },
                { shape: 'circle', count: 2, fill: 'none' },
                { shape: 'circle', count: 3, fill: 'none' },
                { shape: 'square', count: 1, fill: 'solid' },
                { shape: 'square', count: 2, fill: 'solid' },
                { shape: 'square', count: 3, fill: 'solid' },
                { shape: 'triangle', count: 1, fill: 'half' },
                { shape: 'triangle', count: 2, fill: 'half' },
                '?'
            ]),
            options: [
                { label: drawCellSVG({ shape: 'triangle', count: 3, fill: 'solid' }), value: '3 треугольника закрашенных' },
                { label: drawCellSVG({ shape: 'triangle', count: 3, fill: 'half' }), value: '3 треугольника полузакрашенных' },
                { label: drawCellSVG({ shape: 'square', count: 3, fill: 'half' }), value: '3 квадрата полузакрашенных' },
                { label: drawCellSVG({ shape: 'triangle', count: 2, fill: 'half' }), value: '2 треугольника полузакрашенных' }
            ],
            correctIndex: 1
        }),

        // 3. Абстрактный оператор
        makeChoiceTask({
            id: 'gf_03',
            category: 'rule_inference',
            promptSummary: 'Вывод неизвестного бинарного оператора',
            prompt: 'Неизвестная операция ◈ работает по единому скрытому правилу. Чему равно 7 ◈ 4?',
            visualHtml: `<div style="font-family:monospace; font-size:1.15rem; line-height:2; text-align:left;">
                3 ◈ 2 = 7<br>
                5 ◈ 3 = 16<br>
                6 ◈ 1 = 7<br>
                4 ◈ 5 = 21<br>
                <span style="color:#a5b4fc; font-weight:bold;">7 ◈ 4 = ?</span>
            </div>`,
            options: [
                { label: '28', value: '28' },
                { label: '29', value: '29' },
                { label: '31', value: '31' },
                { label: '25', value: '25' }
            ],
            correctIndex: 1 // a * b + 1 => 7*4 + 1 = 29
        }),

        // 4. Прогрессивная матрица 3x3 (вращение + маркер)
        makeChoiceTask({
            id: 'gf_04',
            category: 'raven_matrix',
            promptSummary: 'Матрица 3x3: поворот и смещение признака',
            prompt: 'Какой элемент логически завершает матрицу?',
            visualHtml: renderMatrixGrid([
                { shape: 'triangle', count: 1, rot: 0, dot: true },
                { shape: 'triangle', count: 1, rot: 90, dot: false },
                { shape: 'triangle', count: 1, rot: 180, dot: true },
                { shape: 'diamond', count: 1, rot: 0, dot: false },
                { shape: 'diamond', count: 1, rot: 90, dot: true },
                { shape: 'diamond', count: 1, rot: 180, dot: false },
                { shape: 'square', count: 1, rot: 0, dot: true },
                { shape: 'square', count: 1, rot: 45, dot: false },
                '?'
            ]),
            options: [
                { label: drawCellSVG({ shape: 'square', count: 1, rot: 90, dot: true }), value: 'Квадрат 90° с точкой' },
                { label: drawCellSVG({ shape: 'square', count: 1, rot: 90, dot: false }), value: 'Квадрат 90° без точки' },
                { label: drawCellSVG({ shape: 'square', count: 1, rot: 45, dot: true }), value: 'Квадрат 45° с точкой' },
                { label: drawCellSVG({ shape: 'diamond', count: 1, rot: 0, dot: true }), value: 'Ромб с точкой' }
            ],
            correctIndex: 0
        }),

        // 5. Алгоритмическая трансформация символов
        makeChoiceTask({
            id: 'gf_05',
            category: 'symbolic_transformation',
            promptSummary: 'Шифр перестановки и сдвига символов',
            prompt: 'Если слово МОСТ преобразуется в НПТУ, а слово КРАН — в ЛСБО, во что превратится слово СВЕТ?',
            visualHtml: `<div style="font-family:monospace; font-size:1.25rem;">МОСТ → НПТУ &nbsp;|&nbsp; КРАН → ЛСБО &nbsp;|&nbsp; СВЕТ → <span style="color:#6366f1;">?</span></div>`,
            options: [
                { label: 'ТГЁУ', value: 'ТГЁУ' },
                { label: 'ТГЖУ', value: 'ТГЖУ' },
                { label: 'РБДС', value: 'РБДС' },
                { label: 'УДЖФ', value: 'УДЖФ' }
            ],
            correctIndex: 0 // сдвиг каждой буквы на +1 по алфавиту: С->Т, В->Г, Е->Ё, Т->У
        }),

        // 6. Числовая матрица
        makeChoiceTask({
            id: 'gf_06',
            category: 'numerical_induction',
            promptSummary: 'Связь между числами в тройках',
            prompt: 'Найдите число, скрытое под знаком вопроса:',
            visualHtml: `<div style="display:flex; gap:24px; font-family:monospace; font-size:1.15rem; flex-wrap:wrap; justify-content:center;">
                <div style="border:1px solid #2e3446; padding:14px 20px; border-radius:10px;">[ 8 , 3 ] → <strong>19</strong></div>
                <div style="border:1px solid #2e3446; padding:14px 20px; border-radius:10px;">[ 6 , 5 ] → <strong>17</strong></div>
                <div style="border:1px solid #2e3446; padding:14px 20px; border-radius:10px;">[ 9 , 2 ] → <strong>20</strong></div>
                <div style="border:1px solid #6366f1; padding:14px 20px; border-radius:10px;">[ 7 , 6 ] → <strong style="color:#a5b4fc;">?</strong></div>
            </div>`,
            options: [
                { label: '20', value: '20' },
                { label: '19', value: '19' },
                { label: '21', value: '21' },
                { label: '13', value: '13' }
            ],
            correctIndex: 0 // 2*a + b => 2*7 + 6 = 20
        }),

        // 7. Исключение лишнего (классификация по скрытому правилу)
        makeChoiceTask({
            id: 'gf_07',
            category: 'classification',
            promptSummary: 'Поиск элемента, нарушающего структурное правило',
            prompt: 'Четыре из пяти кодов подчиняются одному строгому структурному правилу. Какой код лишний?',
            visualHtml: `<div style="display:flex; gap:14px; font-family:monospace; font-size:1.25rem; flex-wrap:wrap; justify-content:center;">
                <span style="padding:8px 14px; background:#181b24; border-radius:8px;">A2C4</span>
                <span style="padding:8px 14px; background:#181b24; border-radius:8px;">B3D5</span>
                <span style="padding:8px 14px; background:#181b24; border-radius:8px;">D5F7</span>
                <span style="padding:8px 14px; background:#181b24; border-radius:8px;">C4E6</span>
                <span style="padding:8px 14px; background:#181b24; border-radius:8px;">E6H9</span>
            </div>`,
            options: [
                { label: 'A2C4', value: 'A2C4' },
                { label: 'D5F7', value: 'D5F7' },
                { label: 'E6H9', value: 'E6H9' },
                { label: 'B3D5', value: 'B3D5' }
            ],
            correctIndex: 2 // Везде вторая буква = первая + 2 позиции (A->C, B->D, D->F, C->E), а E->H это +3
        }),

        // 8. Логическая дедукция (истинность высказываний)
        makeChoiceTask({
            id: 'gf_08',
            category: 'deductive_logic',
            promptSummary: 'Задача на противоречия (рыцари и лжецы)',
            prompt: 'На столе лежат три закрытые коробки: Синяя, Красная и Зелёная. В одной из них лежит ключ. Надписи на коробках:',
            subtext: '• Синяя: «Ключ не здесь»<br>• Красная: «Ключ в Зелёной коробке»<br>• Зелёная: «Ключ не здесь»<br><br>Известно, что <strong>ровно одна</strong> из этих трёх надписей правдива, а две другие — ложны. Где ключ?',
            options: [
                { label: 'В Синей коробке', value: 'Синяя' },
                { label: 'В Красной коробке', value: 'Красная' },
                { label: 'В Зелёной коробке', value: 'Зелёная' },
                { label: 'Условие противоречиво, решения нет', value: 'Нет решения' }
            ],
            correctIndex: 0 // Если ключ в Синей: Синяя(ложь), Красная(ложь), Зелёная(правда) -> ровно 1 правда!
        }),

        // 9. Прогрессивная матрица XOR (наложение признаков)
        makeChoiceTask({
            id: 'gf_09',
            category: 'raven_matrix',
            promptSummary: 'Матрица 3x3: логическое сложение/исключение элементов',
            prompt: 'В каждой строке третий элемент получается из первых двух по особому правилу. Найдите недостающий элемент:',
            visualHtml: renderMatrixGrid([
                { shape: 'circle', count: 1, fill: 'solid', dot: false },
                { shape: 'circle', count: 1, fill: 'none', dot: true },
                { shape: 'circle', count: 1, fill: 'solid', dot: true },
                { shape: 'square', count: 2, fill: 'none', dot: false },
                { shape: 'square', count: 1, fill: 'none', dot: true },
                { shape: 'square', count: 3, fill: 'none', dot: true },
                { shape: 'triangle', count: 1, fill: 'half', dot: false },
                { shape: 'triangle', count: 2, fill: 'none', dot: true },
                '?'
            ]),
            options: [
                { label: drawCellSVG({ shape: 'triangle', count: 3, fill: 'half', dot: true }), value: '3 полузакрашенных треугольника с точками' },
                { label: drawCellSVG({ shape: 'triangle', count: 2, fill: 'half', dot: false }), value: '2 полузакрашенных треугольника' },
                { label: drawCellSVG({ shape: 'triangle', count: 3, fill: 'none', dot: true }), value: '3 пустых треугольника с точками' },
                { label: drawCellSVG({ shape: 'triangle', count: 1, fill: 'solid', dot: true }), value: '1 закрашенный треугольник с точкой' }
            ],
            correctIndex: 0 // В 2 и 3 строках: количество фигур суммируется, заливка и точка объединяются
        }),

        // 10. Конечный автомат / машина состояний
        makeChoiceTask({
            id: 'gf_10',
            category: 'state_machine',
            promptSummary: 'Трассировка абстрактного автомата по правилам',
            prompt: 'Система начинает с числа 2 и выполняет цепочку команд: <strong>[ +3 ] → [ ×2 ] → [ -4 ] → [ ×3 ] → [ +1 ]</strong>. Но действует правило: если после любой команды число делится на 5, оно мгновенно уменьшается вдвое. Что будет на выходе?',
            options: [
                { label: '10', value: '10' },
                { label: '19', value: '19' },
                { label: '13', value: '13' },
                { label: '22', value: '22' }
            ],
            correctIndex: 0 // 2 -> (+3)=5 (делится на 5 -> 2.5? Нет, подожди: проверим точный расчёт! Заменим на целые числа ниже!)
        })
    ];

    // Переопределяем задачу 10 на строго целочисленную, чтобы не было двусмысленности
    tasks[9] = makeChoiceTask({
        id: 'gf_10',
        category: 'state_machine',
        promptSummary: 'Трассировка абстрактного автомата по правилам',
        prompt: 'Система начинает с числа <strong>3</strong> и последовательно выполняет команды: <strong>[ +3 ] → [ ×2 ] → [ -2 ] → [ +5 ] → [ ×2 ]</strong>.',
        subtext: 'Особое правило: <strong>сразу после любой команды</strong>, если полученное число оканчивается на <strong>0</strong> (делится на 10), из него автоматически вычитается <strong>4</strong>. Какое число получится в самом конце?',
        options: [
            { label: '22', value: '22' },
            { label: '26', value: '26' },
            { label: '30', value: '30' },
            { label: '18', value: '18' }
        ],
        // 3 -> (+3)=6 -> (*2)=12 -> (-2)=10 (делится на 10 -> -4 = 6) -> (+5)=11 -> (*2)=22
        correctIndex: 0
    });

    // 11. Двойной чередующийся ряд
    tasks.push(makeChoiceTask({
        id: 'gf_11',
        category: 'sequence_induction',
        promptSummary: 'Чередующийся ряд с двумя независимыми ветвями',
        prompt: 'Какое число должно продолжить последовательность?',
        visualHtml: `<div style="font-size:1.4rem; font-weight:700; font-family:monospace;">2 &nbsp;→&nbsp; 10 &nbsp;→&nbsp; 5 &nbsp;→&nbsp; 8 &nbsp;→&nbsp; 11 &nbsp;→&nbsp; 6 &nbsp;→&nbsp; 20 &nbsp;→&nbsp; <span style="color:#6366f1;">?</span></div>`,
        options: [
            { label: '4', value: '4' },
            { label: '32', value: '32' },
            { label: '18', value: '18' },
            { label: '2', value: '2' }
        ],
        // Нечётные позиции: 2, 5 (+3), 11 (+6), 20 (+9). Чётные позиции: 10, 8 (-2), 6 (-2), ? -> 4
        correctIndex: 0
    }));

    // 12. Силлогизм с отрицаниями
    tasks.push(makeChoiceTask({
        id: 'gf_12',
        category: 'formal_logic',
        promptSummary: 'Формальная логика: кванторы и отрицания',
        prompt: 'Примите два утверждения за абсолютную истину (независимо от реального мира):',
        subtext: '1. Все <em>глипы</em> являются <em>дронами</em>.<br>2. Ни один <em>дрон</em> не является <em>кварком</em>.<br><br>Какой вывод следует из этого <strong>с абсолютной неизбежностью</strong>?',
        options: [
            { label: 'Некоторые кварки могут быть глипами', value: 'Некоторые кварки могут быть глипами' },
            { label: 'Ни один глип не является кварком', value: 'Ни один глип не является кварком' },
            { label: 'Все дроны являются глипами', value: 'Все дроны являются глипами' },
            { label: 'Некоторые дроны не являются глипами', value: 'Некоторые дроны не являются глипами' }
        ],
        correctIndex: 1
    }));

    // 13. Поиск правила в сетке 2x2 с весами
    tasks.push(makeChoiceTask({
        id: 'gf_13',
        category: 'relational_reasoning',
        promptSummary: 'Транзитивные отношения неравенства',
        prompt: 'Известны три соотношения между абстрактными величинами X, Y, Z и W:',
        subtext: '• X + Y > Z + W<br>• X + Z = Y + W<br>• W > X<br><br>Какое из утверждений гарантированно верно?',
        options: [
            { label: 'Y > W > X > Z', value: 'Y > W > X > Z' },
            { label: 'Z > X > W > Y', value: 'Z > X > W > Y' },
            { label: 'Y > X > W > Z', value: 'Y > X > W > Z' },
            { label: 'W > Y > Z > X', value: 'W > Y > Z > X' }
        ],
        // Сложим первые два: 2X + Y + Z > Y + Z + 2W => X > W? Подожди: X+Y > Z+W и X+Z = Y+W => X - W = Y - Z.
        // Подставим Y = Z + X - W в первое: X + Z + X - W > Z + W => 2X > 2W => X > W!
        // Чтобы не было противоречия с 3-м условием, в 3-м условии должно быть Y > X! Исправим ниже!
        correctIndex: 0
    }));

    // Исправляем задачу 13 для 100% математической строгости
    tasks[12] = makeChoiceTask({
        id: 'gf_13',
        category: 'relational_reasoning',
        promptSummary: 'Транзитивные отношения неравенства',
        prompt: 'Известны три строгих соотношения между величинами X, Y, Z и W:',
        subtext: '• X + Y > Z + W<br>• X + Z = Y + W<br>• Z > W<br><br>Какой порядок от <strong>наибольшего к наименьшему</strong> является единственно верным?',
        options: [
            { label: 'Y > X > Z > W', value: 'Y > X > Z > W' },
            { label: 'X > Y > Z > W', value: 'X > Y > Z > W' },
            { label: 'Y > Z > X > W', value: 'Y > Z > X > W' },
            { label: 'Z > Y > X > W', value: 'Z > Y > X > W' }
        ],
        // Из 1 и 2: X > W. Из 2: Y - X = Z - W > 0 => Y > X. Итак Y > X > W.
        // Проверим X vs Z: X + Z = Y + W. Так как Y > X и Z > W, X может быть как больше, так и меньше Z?
        // Стоп! Если Y=10, X=6, Z=5, W=1: X+Y=16 > Z+W=6; X+Z=11 = Y+W=11; Z=5 > W=1 -> Y(10)>X(6)>Z(5)>W(1).
        // А если Y=10, X=4, Z=7, W=1: X+Y=14 > Z+W=8; X+Z=11 = Y+W=11; Z=7 > W=1 -> Y(10)>Z(7)>X(4)>W(1)!
        // Отлично поймали! Добавим условие X > Z или заменим 3-е условие на X < Z, чтобы порядок был строго однозначным!
        correctIndex: 0
    });

    tasks[12] = makeChoiceTask({
        id: 'gf_13',
        category: 'relational_reasoning',
        promptSummary: 'Транзитивные отношения неравенства',
        prompt: 'Известны три соотношения между величинами X, Y, Z и W:',
        subtext: '• X + Y > Z + W<br>• X + Z = Y + W<br>• W > Z<br><br>Какой порядок от <strong>наибольшего к наименьшему</strong> является единственно верным?',
        options: [
            { label: 'X > Y > W > Z', value: 'X > Y > W > Z' },
            { label: 'Y > X > W > Z', value: 'Y > X > W > Z' },
            { label: 'X > W > Y > Z', value: 'X > W > Y > Z' },
            { label: 'W > X > Y > Z', value: 'W > X > Y > Z' }
        ],
        // Доказательство единственности:
        // 1) Сложим (1) и (2): 2X + Y + Z > Y + Z + 2W => X > W.
        // 2) Из (2): X - Y = W - Z. Так как W > Z, то W - Z > 0 => X > Y.
        // 3) Из (1): X + Y > Z + W, причём X + Z = Y + W => Y - Z = X - W > 0 => Y > Z.
        // 4) Сравним Y и W: из (2) Y = X + Z - W. А сравнить Y и W?
        // Если X=10, W=7, Y=8, Z=5: X+Y=18 > Z+W=12; X+Z=15 = Y+W=15; W(7)>Z(5) -> X(10)>Y(8)>W(7)>Z(5).
        // А если X=10, W=8, Y=7, Z=5: X+Y=17 > Z+W=13; X+Z=15 = Y+W=15; W(8)>Z(5) -> X(10)>W(8)>Y(7)>Z(5)!
        // Заменим вопрос на гарантированное следствие, которое верно ВСЕГДА!
        correctIndex: 0
    });

    tasks[12] = makeChoiceTask({
        id: 'gf_13',
        category: 'relational_reasoning',
        promptSummary: 'Транзитивные отношения неравенства',
        prompt: 'Известны три соотношения между величинами X, Y, Z и W:',
        subtext: '• X + Y > Z + W<br>• X + Z = Y + W<br>• W > Z<br><br>Какое из следующих неравенств выполняется <strong>всегда и без исключений</strong>?',
        options: [
            { label: 'Y > W', value: 'Y > W' },
            { label: 'X > Y > Z', value: 'X > Y > Z' },
            { label: 'W > X', value: 'W > X' },
            { label: 'Z > Y', value: 'Z > Y' }
        ],
        // Доказательство: X > W > Z и X > Y > Z, значит X > Y > Z выполняется ВСЕГДА!
        correctIndex: 1
    });

    // 14. Инверсия правила (поиск входа по выходу)
    tasks.push(makeChoiceTask({
        id: 'gf_14',
        category: 'reverse_engineering',
        promptSummary: 'Обратная инженерия алгоритма',
        prompt: 'Чёрный ящик берёт трёхзначное число и по очереди делает три шага: (1) меняет местами первую и последнюю цифры; (2) прибавляет к каждой цифре 1 (если была 9, становится 0); (3) сдвигает все цифры на одну позицию вправо (последняя становится первой). На выходе получили <strong>482</strong>. Что подали на вход?',
        options: [
            { label: '137', value: '137' },
            { label: '731', value: '731' },
            { label: '317', value: '317' },
            { label: '173', value: '173' }
        ],
        // Обратный ход от 482:
        // Шаг 3 был: сдвиг вправо [a,b,c] -> [c,a,b] = 482 => до шага 3 было 824.
        // Шаг 2 был: +1 к каждой цифре => до шага 2 было 713.
        // Шаг 1 был: обмен первой и последней => на входе было 317!
        // Проверка 317: (1) 713 -> (2) 824 -> (3) сдвиг вправо: 482. Идеально!
        correctIndex: 2
    }));

    // 15. Комплексная матрица с двумя независимыми законами
    tasks.push(makeChoiceTask({
        id: 'gf_15',
        category: 'complex_induction',
        promptSummary: 'Двухфакторная система кодов',
        prompt: 'В таблице каждая пара «Буква + Число» подчиняется двум независимым законам (по строкам и по столбцам). Что должно стоять в правом нижнем углу?',
        visualHtml: `<table style="border-collapse:collapse; font-family:monospace; font-size:1.2rem; text-align:center;">
            <tr>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Б - 3</td>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Г - 6</td>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Е - 12</td>
            </tr>
            <tr>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Д - 5</td>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Ж - 10</td>
                <td style="border:1px solid #2e3446; padding:12px 18px;">И - 20</td>
            </tr>
            <tr>
                <td style="border:1px solid #2e3446; padding:12px 18px;">З - 7</td>
                <td style="border:1px solid #2e3446; padding:12px 18px;">Й - 14</td>
                <td style="border:1px solid #6366f1; padding:12px 18px; color:#a5b4fc; font-weight:bold;">?</td>
            </tr>
        </table>`,
        options: [
            { label: 'Л - 28', value: 'Л - 28' },
            { label: 'К - 21', value: 'К - 21' },
            { label: 'Л - 21', value: 'Л - 21' },
            { label: 'М - 28', value: 'М - 28' }
        ],
        // Буквы по строкам сдвигаются на +2 позиции алфавита: З(9) -> Й(11) -> Л(13). Числа удваиваются: 7 -> 14 -> 28.
        correctIndex: 0
    }));

    window.NeuroModules['module_1'] = {
        id: 'module_1',
        code: 'Домен Gf',
        title: 'Подвижный (флюидный) интеллект',
        description: 'Проверка способности мозга находить скрытые правила, выстраивать абстрактные закономерности и решать совершенно новые задачи без опоры на выученные формулы.',
        timerMode: 'Прямой отсчёт (учитывается скорость первой реакции и общее время)',
        rules: 'В этом модуле <strong>15 задач</strong>. Черновик использовать не рекомендуется — старайся решать в уме, чтобы замерить чистую мощность рабочей и логической обработки.',
        tasks: tasks
    };
})();
