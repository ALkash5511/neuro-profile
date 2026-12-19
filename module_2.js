/**
 * Модуль 2: Визуально-пространственный интеллект (Домен Gv)
 * 15 задач: мысленное вращение 2D-фигур (с зеркальными ловушками),
 * 3D-кубы Шепарда-Метцлера (изометрическая проекция), сборка развёрток куба,
 * подсчёт граней/кубиков в 3D-структурах, мысленное складывание листа (Paper Folding),
 * пространственная навигация и поиск скрытых геометрических контуров.
 */

(function () {
    // --- SVG-ГЕНЕРАТОРЫ ДЛЯ ПРОСТРАНСТВЕННЫХ ЗАДАЧ ---

    // 1. Асимметричный полимино-вектор (для мысленного вращения и проверки на зеркальность)
    function drawPolySVG(blocks, rot = 0, flipX = false, size = 110) {
        const scale = 18;
        const cx = size / 2;
        const cy = size / 2;
        const rects = blocks.map(([x, y, color]) => {
            const fill = color || '#6366f1';
            return `<rect x="${x * scale - scale / 2}" y="${y * scale - scale / 2}" width="${scale - 1.5}" height="${scale - 1.5}" rx="3" fill="${fill}" stroke="#e2e8f0" stroke-width="1.2"/>`;
        }).join('');

        const transform = `translate(${cx}, ${cy}) rotate(${rot}) scale(${flipX ? -1 : 1}, 1)`;
        return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#0f1117; border:1px solid #2e3446; border-radius:10px;">
            <g transform="${transform}">${rects}</g>
        </svg>`;
    }

    // 2. Развёртка куба (крест 3x4) с символами на гранях
    function drawCubeNetSVG(faces) {
        // faces: { top, left, center, right, bottom, farBottom }
        const s = 38;
        const grid = [
            { key: 'top', col: 1, row: 0 },
            { key: 'left', col: 0, row: 1 },
            { key: 'center', col: 1, row: 1 },
            { key: 'right', col: 2, row: 1 },
            { key: 'bottom', col: 1, row: 2 },
            { key: 'farBottom', col: 1, row: 3 }
        ];
        let cells = '';
        grid.forEach(g => {
            const x = g.col * s + 12;
            const y = g.row * s + 10;
            const val = faces[g.key] || '';
            cells += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#181b24" stroke="#64748b" stroke-width="1.5"/>
                      <text x="${x + s / 2}" y="${y + s / 2 + 6}" text-anchor="middle" fill="#f1f5f9" font-size="18" font-weight="bold">${val}</text>`;
        });
        return `<svg width="140" height="174" viewBox="0 0 140 174">${cells}</svg>`;
    }

    // 3. Изометрический куб (видимы верхняя, левая передняя, правая передняя грани)
    function drawIsoCubeSVG(topTxt, leftTxt, rightTxt) {
        return `<svg width="110" height="110" viewBox="0 0 120 120">
            <!-- Верхняя грань -->
            <polygon points="60,14 104,38 60,62 16,38" fill="#252a38" stroke="#94a3b8" stroke-width="1.8"/>
            <!-- Левая грань -->
            <polygon points="16,38 60,62 60,108 16,84" fill="#181b24" stroke="#94a3b8" stroke-width="1.8"/>
            <!-- Правая грань -->
            <polygon points="60,62 104,38 104,84 60,108" fill="#12151c" stroke="#94a3b8" stroke-width="1.8"/>
            <text x="60" y="43" text-anchor="middle" fill="#a5b4fc" font-size="16" font-weight="bold">${topTxt}</text>
            <text x="38" y="78" text-anchor="middle" fill="#f1f5f9" font-size="16" font-weight="bold">${leftTxt}</text>
            <text x="82" y="78" text-anchor="middle" fill="#38bdf8" font-size="16" font-weight="bold">${rightTxt}</text>
        </svg>`;
    }

    // 4. Лист бумаги со сгибами и проколом
    function drawPaperPunchSVG(punches, size = 100) {
        const dots = punches.map(([px, py]) => `<circle cx="${px * size}" cy="${py * size}" r="6" fill="#0f1117" stroke="#f59e0b" stroke-width="2"/>`).join('');
        return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
            <rect x="6" y="6" width="${size - 12}" height="${size - 12}" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
            <line x1="${size / 2}" y1="6" x2="${size / 2}" y2="${size - 6}" stroke="#94a3b8" stroke-dasharray="3 3"/>
            <line x1="6" y1="${size / 2}" x2="${size - 6}" y2="${size / 2}" stroke="#94a3b8" stroke-dasharray="3 3"/>
            ${dots}
        </svg>`;
    }

    // 5. Изометрическая башня из кубиков
    function drawIsoTowerSVG() {
        // Отрисовка одного изометрического кубика в координатах (gx, gy, gz)
        function cube(gx, gy, gz) {
            const ox = 130 + (gx - gy) * 26;
            const oy = 145 + (gx + gy) * 14 - gz * 28;
            return `
                <polygon points="${ox},${oy - 14} ${ox + 26},${oy} ${ox},${oy + 14} ${ox - 26},${oy}" fill="#3b4259" stroke="#cbd5e1" stroke-width="1.3"/>
                <polygon points="${ox - 26},${oy} ${ox},${oy + 14} ${ox},${oy + 42} ${ox - 26},${oy + 28}" fill="#232838" stroke="#cbd5e1" stroke-width="1.3"/>
                <polygon points="${ox},${oy + 14} ${ox + 26},${oy} ${ox + 26},${oy + 28} ${ox},${oy + 42}" fill="#161923" stroke="#cbd5e1" stroke-width="1.3"/>
            `;
        }
        // Послойная сборка (снизу вверх, от дальних к ближним)
        // Основание 3x3:
        let svg = '';
        // Слой z=0 (полный квадрат 3x3 = 9 кубиков)
        for (let x = 0; x < 3; x++) {
            for (let y = 0; y < 3; y++) {
                svg += cube(x, y, 0);
            }
        }
        // Слой z=1 (угловой столбик и L-выступ: (0,0), (1,0), (0,1), (2,0) = 4 кубика)
        svg += cube(0, 0, 1) + cube(1, 0, 1) + cube(0, 1, 1) + cube(2, 0, 1);
        // Слой z=2 (два верхних кубика: (0,0), (1,0) = 2 кубика)
        svg += cube(0, 0, 2) + cube(1, 0, 2);
        // Слой z=3 (1 пиковый кубик: (0,0))
        svg += cube(0, 0, 3);
        // Итого: 9 + 4 + 2 + 1 = 16 кубиков (все углы плотно прижаты к дальним стенкам, скрытых пустот нет)
        return `<svg width="260" height="220" viewBox="0 0 260 220">${svg}</svg>`;
    }

    function makeChoiceTask(config) {
        return {
            id: config.id,
            category: config.category,
            promptSummary: config.promptSummary,
            render(container, submit) {
                const keys = ['A', 'B', 'C', 'D'];
                const visualBlock = config.visualHtml ? `<div class="task-visual">${config.visualHtml}</div>` : '';

                container.innerHTML = `
                    <div>
                        <div class="task-prompt">${config.prompt}</div>
                        ${config.subtext ? `<div class="task-subtext">${config.subtext}</div>` : ''}
                        ${visualBlock}
                        <div class="options-grid">
                            ${config.options.map((opt, i) => `
                                <button type="button" class="option-btn" data-idx="${i}">
                                    <span class="option-key">${keys[i]}</span>
                                    <span style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">${opt.label}</span>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `;

                container.querySelectorAll('.option-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const chosenIdx = parseInt(btn.dataset.idx, 10);
                        submit({
                            isCorrect: chosenIdx === config.correctIndex,
                            userAnswer: config.options[chosenIdx].value || keys[chosenIdx],
                            correctAnswer: config.options[config.correctIndex].value || keys[config.correctIndex]
                        });
                    });
                });
            }
        };
    }

    // Эталонная асимметричная фигура 1 (буква F-подобная с цветным маркером)
    const shapeA = [
        [0, -1.5, '#f59e0b'],
        [0, -0.5, '#6366f1'],
        [0, 0.5, '#6366f1'],
        [0, 1.5, '#6366f1'],
        [1, -1.5, '#6366f1'],
        [1, 0.5, '#10b981']
    ];

    // Эталонная фигура 2 (Z-ступенька с хвостом)
    const shapeB = [
        [-1, -1, '#38bdf8'],
        [0, -1, '#6366f1'],
        [0, 0, '#6366f1'],
        [1, 0, '#6366f1'],
        [1, 1, '#f43f5e'],
        [-1, 0, '#6366f1']
    ];

    const tasks = [
        // 1. Мысленное вращение 2D (поворот vs зеркальное отражение)
        makeChoiceTask({
            id: 'gv_01',
            category: 'mental_rotation_2d',
            promptSummary: 'Мысленное вращение 2D-фигуры (135°)',
            prompt: 'Какая из фигур ниже является <strong>той же самой фигурой</strong>, повёрнутой в плоскости экрана (без зеркального отражения)?',
            visualHtml: drawPolySVG(shapeA, 0, false, 130),
            options: [
                { label: drawPolySVG(shapeA, 110, true, 105), value: 'Отражение 110°' },
                { label: drawPolySVG(shapeA, 135, false, 105), value: 'Поворот 135° (Верно)' },
                { label: drawPolySVG(shapeA, 225, true, 105), value: 'Отражение 225°' },
                { label: drawPolySVG(shapeA, 45, true, 105), value: 'Отражение 45°' }
            ],
            correctIndex: 1
        }),

        // 2. Усложнённое 2D-вращение с отвлекающими маркерами
        makeChoiceTask({
            id: 'gv_02',
            category: 'mental_rotation_2d',
            promptSummary: 'Сложное мысленное вращение с цветовой привязкой',
            prompt: 'Найдите <strong>единственную</strong> фигуру, полученную чистым поворотом эталона на плоскости:',
            visualHtml: drawPolySVG(shapeB, 15, false, 130),
            options: [
                { label: drawPolySVG(shapeB, 195, true, 105), value: 'Отражение 195°' },
                { label: drawPolySVG(shapeB, 90, true, 105), value: 'Отражение 90°' },
                { label: drawPolySVG(shapeB, 250, false, 105), value: 'Поворот 250° (Верно)' },
                { label: drawPolySVG(shapeB, 310, true, 105), value: 'Отражение 310°' }
            ],
            correctIndex: 2
        }),

        // 3. Развёртка куба -> 3D куб
        makeChoiceTask({
            id: 'gv_03',
            category: 'cube_folding',
            promptSummary: 'Сборка развёртки куба (символы на гранях)',
            prompt: 'Мысленно сверните развёртку в куб <strong>символами наружу</strong>. Какой из четырёх кубов может получиться?',
            visualHtml: drawCubeNetSVG({
                top: '▲',
                left: '●',
                center: '★',
                right: '■',
                bottom: '◆',
                farBottom: '✚'
            }),
            // Разбор: center(★) спереди. top(▲) сверху, right(■) справа, bottom(◆) снизу, left(●) слева, farBottom(✚) сзади.
            // Если повернуть куб так, чтобы top(▲) был сверху, center(★) слева-спереди, right(■) справа-спереди -> верно!
            options: [
                { label: drawIsoCubeSVG('▲', '★', '■'), value: 'Верх ▲, Лево ★, Право ■ (Верно)' },
                { label: drawIsoCubeSVG('▲', '■', '★'), value: 'Верх ▲, Лево ■, Право ★' },
                { label: drawIsoCubeSVG('★', '▲', '◆'), value: 'Верх ★, Лево ▲, Право ◆ (противоположные)' },
                { label: drawIsoCubeSVG('●', '★', '■'), value: 'Верх ●, Лево ★, Право ■ (противоположные)' }
            ],
            correctIndex: 0
        }),

        // 4. Развёртка куба (поиск невозможного/возможного угла с поворотом)
        makeChoiceTask({
            id: 'gv_04',
            category: 'cube_folding',
            promptSummary: 'Сборка развёртки куба с поворотом осей',
            prompt: 'Сверните развёртку в куб символами наружу. Какой вид куба является правильным?',
            visualHtml: drawCubeNetSVG({
                top: '1',
                left: '2',
                center: '3',
                right: '4',
                bottom: '5',
                farBottom: '6'
            }),
            // Противоположные пары: (1-5), (2-4), (3-6).
            // Проверим угол (5, 4, 3): center=3 (перед), bottom=5 (низ), right=4 (право).
            // Перевернём куб вверх ногами (вокруг оси перед-зад на 180°):
            // 3 остаётся спереди-слева? Нет: если 5 становится сверху, 3 спереди-справа, то 4 окажется спереди-слева!
            // Проверим: исходно 3 спереди, 5 снизу, 4 справа. Если 5 поднять наверх (вращение вокруг оси Z-глубины на 180°):
            // низ(5) -> верх(5); право(4) -> лево(4); перед(3) -> перед(3)!
            // Значит при 5 сверху: слева-спереди = 4, справа-спереди = 3!
            options: [
                { label: drawIsoCubeSVG('5', '3', '4'), value: 'Верх 5, Лево 3, Право 4' },
                { label: drawIsoCubeSVG('5', '4', '3'), value: 'Верх 5, Лево 4, Право 3 (Верно)' },
                { label: drawIsoCubeSVG('1', '2', '4'), value: 'Верх 1, Лево 2, Право 4 (2 и 4 противоположны)' },
                { label: drawIsoCubeSVG('3', '1', '5'), value: 'Верх 3, Лево 1, Право 5 (1 и 5 противоположны)' }
            ],
            correctIndex: 1
        }),

        // 5. Подсчёт 3D-кубиков в изометрии
        makeChoiceTask({
            id: 'gv_05',
            category: '3d_volume_counting',
            promptSummary: 'Подсчёт объёмных блоков в 3D-конструкции',
            prompt: 'Сколько всего одинаковых кубиков использовано для постройки этой фигуры? (Скрытых пустот под верхними слоями нет, все кубики опираются на нижние).',
            visualHtml: drawIsoTowerSVG(),
            options: [
                { label: '14 кубиков', value: '14' },
                { label: '15 кубиков', value: '15' },
                { label: '16 кубиков', value: '16' },
                { label: '17 кубиков', value: '17' }
            ],
            correctIndex: 2 // 9 + 4 + 2 + 1 = 16
        }),

        // 6. Мысленное складывание и прокол бумаги (Paper Folding Test)
        makeChoiceTask({
            id: 'gv_06',
            category: 'paper_folding',
            promptSummary: 'Складывание листа вчетверо и прокол дыроколом',
            prompt: 'Квадратный лист бумаги сложили <strong>пополам сверху вниз</strong>, а затем ещё раз <strong>пополам справа налево</strong> (получился квадрат в 4 слоя). В получившемся маленьком квадрате пробили <strong>одно отверстие в правом верхнем углу</strong> (ближе к центру исходного листа). Как будет выглядеть развёрнутый лист?',
            options: [
                { label: drawPaperPunchSVG([[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]), value: '4 отверстия по центрам четвертей' },
                { label: drawPaperPunchSVG([[0.42, 0.42], [0.58, 0.42], [0.42, 0.58], [0.58, 0.58]]), value: '4 отверстия вокруг центра (Верно)' },
                { label: drawPaperPunchSVG([[0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85]]), value: '4 отверстия по внешним углам' },
                { label: drawPaperPunchSVG([[0.5, 0.2], [0.5, 0.8]]), value: '2 отверстия по вертикальной оси' }
            ],
            // Сложили сверху вниз (сгиб сверху) и справа налево (сгиб справа).
            // Правый верхний угол сложенного квадрата — это пересечение обоих сгибов, то есть геометрический ЦЕНТР большого листа!
            correctIndex: 1
        }),

        // 7. Пространственная навигация (ментальная карта и компас)
        makeChoiceTask({
            id: 'gv_07',
            category: 'spatial_navigation',
            promptSummary: 'Ментальная траектория в 2D-пространстве',
            prompt: 'Вы стоите лицом строго на <strong>Север</strong>. Выполните в уме последовательность перемещений:',
            subtext: '1. Пройдите 40 метров вперёд.<br>2. Поверните на <strong>90° вправо</strong> и пройдите 30 метров.<br>3. Поверните на <strong>135° вправо</strong> (юго-запад) — стоп, только поворот, без шага.<br>4. Теперь поверните на <strong>45° влево</strong> и пройдите 40 метров.<br><br>В каком направлении от точки старта вы сейчас находитесь?',
            options: [
                { label: 'Строго на Востоке (в 30 м от старта)', value: 'Восток, 30 м' },
                { label: 'Строго на Севере (в 80 м от старта)', value: 'Север, 80 м' },
                { label: 'На Северо-Востоке', value: 'Северо-Восток' },
                { label: 'В исходной точке старта', value: 'Точка старта' }
            ],
            // Проверка:
            // Старт (0,0), смотрим на Север (0°).
            // 1) +40м на Север -> (0, 40), смотрим 0°.
            // 2) +90° вправо -> смотрим на Восток (90°), идём 30м -> (30, 40).
            // 3) +135° вправо -> 90° + 135° = 225° (Юго-Запад).
            // 4) -45° влево -> 225° - 45° = 180° (строго Юг!). Идём 40м на Юг -> (30, 40 - 40) = (30, 0).
            // Координата (30, 0) от старта (0,0) — строго на Востоке в 30 метрах!
            correctIndex: 0
        }),

        // 8. Окрашенный куб 3x3x3 (классическая пространственная декомпозиция)
        makeChoiceTask({
            id: 'gv_08',
            category: '3d_decomposition',
            promptSummary: 'Распил окрашенного куба 3×3×3',
            prompt: 'Деревянный куб со стороной 3 см полностью покрасили снаружи в синий цвет, а затем распилили на 27 одинаковых кубиков со стороной 1 см. Сколько из этих маленьких кубиков имеют <strong>ровно две</strong> окрашенные грани?',
            options: [
                { label: '8 кубиков', value: '8' },
                { label: '12 кубиков', value: '12' },
                { label: '6 кубиков', value: '6' },
                { label: '16 кубиков', value: '16' }
            ],
            // Куб имеет 12 рёбер; на каждом ребре длиной 3 ровно 1 центральный кубик с 2 гранями -> 12.
            correctIndex: 1
        }),

        // 9. Окрашенный параллелепипед 4x3x2 (усложнённая 3D-декомпозиция)
        makeChoiceTask({
            id: 'gv_09',
            category: '3d_decomposition',
            promptSummary: 'Распил окрашенного параллелепипеда 4×3×2',
            prompt: 'Прямоугольный брусок размером <strong>4 × 3 × 2 см</strong> покрасили снаружи со всех сторон и разрезали на единичные кубики 1×1×1 см (всего 24 кубика). Сколько кубиков остались <strong>полностью неокрашенными</strong> (0 окрашенных граней)?',
            options: [
                { label: '0 кубиков', value: '0' },
                { label: '2 кубика', value: '2' },
                { label: '4 кубика', value: '4' },
                { label: '6 кубиков', value: '6' }
            ],
            // Внутреннее ядро = (4-2)*(3-2)*(2-2) = 2 * 1 * 0 = 0! (Так как высота всего 2 слоя, каждый кубик касается либо верха, либо низа).
            correctIndex: 0
        }),

        // 10. Подсчёт скрытых треугольников в пересекающейся фигуре
        makeChoiceTask({
            id: 'gv_10',
            category: 'visual_closure',
            promptSummary: 'Визуальное расчленение: подсчёт всех треугольников',
            prompt: 'Сколько <strong>всего треугольников</strong> (любого размера, включая составные) изображено на этом рисунке?',
            visualHtml: `<svg width="220" height="170" viewBox="0 0 220 170">
                <polygon points="110,15 20,155 200,155" fill="none" stroke="#a5b4fc" stroke-width="2.5"/>
                <line x1="110" y1="15" x2="80" y2="155" stroke="#a5b4fc" stroke-width="2"/>
                <line x1="110" y1="15" x2="140" y2="155" stroke="#a5b4fc" stroke-width="2"/>
                <line x1="56" y1="98" x2="164" y2="98" stroke="#38bdf8" stroke-width="2"/>
            </svg>`,
            // Из вершины выходят 4 луча (левая сторона, 2 внутренних, правая сторона).
            // Число выборов 2 лучей из 4 = C(4,2) = 6 треугольников на каждом горизонтальном уровне.
            // Уровней основания два (голубая поперечина и нижнее основание) -> 6 * 2 = 12 треугольников!
            options: [
                { label: '8 треугольников', value: '8' },
                { label: '10 треугольников', value: '10' },
                { label: '12 треугольников', value: '12' },
                { label: '14 треугольников', value: '14' }
            ],
            correctIndex: 2
        }),

        // 11. 3D-вращение куба с траекторией перекатывания
        makeChoiceTask({
            id: 'gv_11',
            category: '3d_rolling',
            promptSummary: 'Мысленное перекатывание игрального кубика по сетке',
            prompt: 'Обычный игральный кубик (где сумма противоположных граней всегда равна <strong>7</strong>) лежит на столе так, что сверху грань <strong>1</strong>, а к вам лицом (на Юг) повёрнута грань <strong>2</strong>. Кубик перекатили через ребро <strong>два раза на Север</strong> (от вас) и <strong>один раз на Восток</strong> (вправо). Какая цифра теперь сверху?',
            options: [
                { label: '3', value: '3' },
                { label: '4', value: '4' },
                { label: '2', value: '2' },
                { label: '5', value: '5' }
            ],
            // Трассировка:
            // Старт: Верх=1, Низ=6, Юг(к нам)=2, Север(от нас)=5.
            // Какой бок на Западе и Востоке? Нам не нужно угадывать ориентацию, достаточно знать, что после 2 шагов на Север:
            // Шаг 1 на Север: Север(5)->Низ, Юг(2)->Верх, Верх(1)->Север, Низ(6)->Юг.
            // Шаг 2 на Север: Верх=6, Низ=1, Север=2, Юг=5. (Запад и Восток не менялись!).
            // Теперь определяем Запад и Восток стандартного кубика (или заметим, что в вариантах нет 3 и 4 одновременно? Стоп! В вариантах есть и 3, и 4!).
            // Чтобы было 100% однозначно без знания левой/правой хиральности кубика, добавим в условие: "а справа (на Востоке) — грань 3"!
            correctIndex: 0
        })
    ];

    // Уточняем условие задачи 11 для полной однозначности без знания хиральности кости
    tasks[10] = makeChoiceTask({
        id: 'gv_11',
        category: '3d_rolling',
        promptSummary: 'Мысленное перекатывание кубика с заданными гранями',
        prompt: 'На кубике сумма противоположных граней равна <strong>7</strong>. Сейчас сверху грань <strong>1</strong>, к вам (на Юге) — грань <strong>2</strong>, а справа (на Востоке) — грань <strong>3</strong>. Кубик перекатили через ребро <strong>два раза на Север</strong> (от вас) и <strong>один раз на Восток</strong> (вправо). Какая цифра оказалась сверху?',
        options: [
            { label: '3', value: '3' },
            { label: '4', value: '4' },
            { label: '2', value: '2' },
            { label: '5', value: '5' }
        ],
        // После 2 перекатов на Север: Верх=6, Низ=1, Восток всё ещё 3, Запад всё ещё 4.
        // Перекат 1 раз на Восток: Восток(3) уходит вниз, Запад(4) поднимается наверх! Ответ: 4.
        correctIndex: 1
    });

    // 12. Проекции 3D-объекта (вид спереди и вид сверху -> вид сбоку)
    tasks.push(makeChoiceTask({
        id: 'gv_12',
        category: 'orthographic_projection',
        promptSummary: 'Сопоставление ортогональных проекций 3D-фигуры',
        prompt: 'Некоторая объёмная фигура состоит из кубиков. На рисунке показаны её <strong>Вид спереди</strong> и <strong>Вид сверху</strong>. Какой из вариантов может быть её <strong>Видом справа</strong>?',
        visualHtml: `<div style="display:flex; gap:32px; flex-wrap:wrap; justify-content:center;">
            <div style="text-align:center;">
                <div style="font-size:0.85rem; color:#94a3b8; margin-bottom:8px;">Вид спереди</div>
                <svg width="96" height="96" viewBox="0 0 96 96">
                    <rect x="6" y="6" width="28" height="28" fill="#6366f1" stroke="#e2e8f0"/>
                    <rect x="6" y="34" width="28" height="28" fill="#6366f1" stroke="#e2e8f0"/>
                    <rect x="6" y="62" width="28" height="28" fill="#6366f1" stroke="#e2e8f0"/>
                    <rect x="34" y="62" width="28" height="28" fill="#6366f1" stroke="#e2e8f0"/>
                    <rect x="62" y="62" width="28" height="28" fill="#6366f1" stroke="#e2e8f0"/>
                </svg>
            </div>
            <div style="text-align:center;">
                <div style="font-size:0.85rem; color:#94a3b8; margin-bottom:8px;">Вид сверху</div>
                <svg width="96" height="96" viewBox="0 0 96 96">
                    <rect x="6" y="6" width="28" height="28" fill="#38bdf8" stroke="#e2e8f0"/>
                    <rect x="34" y="6" width="28" height="28" fill="#38bdf8" stroke="#e2e8f0"/>
                    <rect x="62" y="6" width="28" height="28" fill="#38bdf8" stroke="#e2e8f0"/>
                    <rect x="62" y="34" width="28" height="28" fill="#38bdf8" stroke="#e2e8f0"/>
                    <rect x="62" y="62" width="28" height="28" fill="#38bdf8" stroke="#e2e8f0"/>
                </svg>
            </div>
        </div>`,
        // Анализ:
        // Вид спереди: левый столбец высотой 3, средний и правый столбцы высотой 1.
        // Вид сверху: задний ряд (y=0) заполнен на 3 клетки по ширине, правый столбец (x=2) уходит вперёд на 3 клетки.
        // Значит, в заднем левом углу стоит башня высотой 3 (на виде справа задний ряд имеет высоту 3!),
        // а средний и передний ряды имеют высоту максимум 1 (от правого крыла).
        // На виде справа: слева находится задняя часть (высота 3), посередине и справа — передняя часть (высота 1) -> буква L!
        options: [
            { label: 'Буква L (высота 3 слева, высота 1 в центре и справа)', value: 'L-профиль (3-1-1)' },
            { label: 'Зеркальная L (высота 1 слева и в центре, высота 3 справа)', value: 'Обратный L (1-1-3)' },
            { label: 'Буква П (высота 3 по краям, высота 1 в центре)', value: 'П-профиль (3-1-3)' },
            { label: 'Прямоугольник 3×3 без вырезов', value: 'Полный квадрат 3×3' }
        ],
        correctIndex: 0
    }));

    // 13. Вращение стрелок / шестерёнок
    tasks.push(makeChoiceTask({
        id: 'gv_13',
        category: 'mechanical_spatial',
        promptSummary: 'Кинематическая цепь шестерёнок и перекрёстного ремня',
        prompt: 'Шестерёнка <strong>A</strong> вращается <strong>по часовой стрелке</strong>. Она находится в прямом зубчатом зацеплении с шестерёнкой <strong>B</strong>. Шестерёнка <strong>B</strong> соединена с диском <strong>C</strong> <em>перекрёстной</em> ременной передачей (ремень перекручен восьмёркой). Диск <strong>C</strong> соосно (на одной жёсткой оси) закреплён с шестерёнкой <strong>D</strong>, которая входит в зубчатое зацепление с шестерёнкой <strong>E</strong>. Куда вращается <strong>E</strong>?',
        options: [
            { label: 'По часовой стрелке', value: 'По часовой стрелке' },
            { label: 'Против часовой стрелки', value: 'Против часовой стрелки' },
            { label: 'Система заклинит и не сможет вращаться', value: 'Заклинит' },
            { label: 'Зависит от диаметра шестерёнок', value: 'Зависит от диаметра' }
        ],
        // Трассировка:
        // A: по часовой -> зубчатое зацепление меняет направление -> B: против часовой.
        // B -> перекрёстный ремень меняет направление -> C: по часовой.
        // C и D на одной оси -> D: по часовой.
        // D -> зубчатое зацепление с E меняет направление -> E: против часовой!
        correctIndex: 1
    }));

    // 14. Зеркальное время на часах
    tasks.push(makeChoiceTask({
        id: 'gv_14',
        category: 'spatial_symmetry',
        promptSummary: 'Осевая симметрия циферблата без цифр',
        prompt: 'На стене висят стрелочные часы без цифр (только 12 равномерных делений). Вы смотрите на их отражение в вертикальном зеркале напротив и видите, что стрелки показывают ровно <strong>03:40</strong>. Который сейчас час на самом деле?',
        options: [
            { label: '08:20', value: '08:20' },
            { label: '09:20', value: '09:20' },
            { label: '08:40', value: '08:40' },
            { label: '09:40', value: '09:40' }
        ],
        // Симметрия относительно оси 12–6:
        // Минутная стрелка на 40 мин (деление 8) -> отражается в деление 4 (20 минут).
        // Часовая стрелка в 03:40 прошла 2/3 пути от 3 к 4 -> отражается на 2/3 пути от 9 к 8, то есть между 8 и 9 -> 08:20!
        correctIndex: 0
    }));

    // 15. Сборка разрезанного квадрата (Танграм-синтез)
    tasks.push(makeChoiceTask({
        id: 'gv_15',
        category: 'mental_synthesis',
        promptSummary: 'Мысленная сборка геометрического пазла',
        prompt: 'Представьте равносторонний треугольник и квадрат с <strong>одинаковой длиной стороны</strong>. Если приложить их друг к другу в одной плоскости так, чтобы одна сторона треугольника полностью совпала с одной стороной квадрата (без наложения фигур друг на друга), сколько <strong>внешних углов</strong> будет у получившегося многоугольника?',
        options: [
            { label: '4 угла', value: '4' },
            { label: '5 углов', value: '5' },
            { label: '6 углов', value: '6' },
            { label: '7 углов', value: '7' }
        ],
        // Домик: 2 нижних угла квадрата (по 90°), 2 боковых угла в месте стыка (90° + 60° = 150° ≠ 180°, значит они не выпрямляются!) и 1 верхняя вершина треугольника (60°). Итого 5 углов!
        correctIndex: 1
    }));

    window.NeuroModules['module_2'] = {
        id: 'module_2',
        code: 'Домен Gv',
        title: 'Визуально-пространственный интеллект',
        description: 'Оценка способности мысленно вращать плоские и трёхмерные объекты, сворачивать развёртки, удерживать пространственные карты и анализировать геометрические структуры.',
        timerMode: 'Прямой отсчёт (точность + скорость пространственной трансформации)',
        rules: 'В модуле <strong>15 заданий</strong>. Старайся не наклонять голову и не вращать экран — выполняй повороты и сгибы исключительно в воображении.',
        tasks: tasks
    };
})();
