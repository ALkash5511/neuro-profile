/**
 * Модуль 4: Скорость обработки информации и внимание (Домен Gs)
 * 4 динамических психометрических теста:
 * 1. Таблица Шульте 5×5 (периферическое зрение и скорость визуального сканирования от 1 до 25)
 * 2. Красно-чёрная таблица Шульте-Горбова (переключение и распределение внимания: 1-чёрн, 12-красн, 2-чёрн, 11-красн...)
 * 3. Корректурная проба Бурдона (фильтрация визуального шума: поиск целевых символов в матрице на скорость)
 * 4. Тест переключения правил / Task Switching (24 стимула с непредсказуемой сменой критерия классификации)
 */

(function () {
    function shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    const tasks = [
        // =========================================================================
        // ЭТАП 1: КЛАССИЧЕСКАЯ ТАБЛИЦА ШУЛЬТЕ (5x5, ЧИСЛА 1–25)
        // =========================================================================
        {
            id: 'gs_01_schulte',
            category: 'visual_scanning_speed',
            promptSummary: 'Таблица Шульте 5×5: скорость зрительного поиска (1–25)',
            render(container, submit) {
                const nums = shuffle(Array.from({ length: 25 }, (_, i) => i + 1));
                let nextExpected = 1;
                let errors = 0;
                let stepTimestamps = [];
                let startTime = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 1: Таблица Шульте (Скорость сканирования)</div>
                        <div class="task-subtext">Нажимайте числа по порядку от <strong>1 до 25</strong> как можно быстрее. Старайтесь смотреть в центр таблицы, охватывая поле периферическим зрением.</div>
                        <div id="schulte-header" style="margin-bottom:14px; font-weight:700; color:#a5b4fc;">
                            Нажмите «Старт» для генерации сетки
                        </div>
                        <div id="schulte-area" style="min-height:310px; display:flex; align-items:center; justify-content:center;">
                            <button class="btn btn-primary btn-lg" id="btn-schulte-start">Старт (5×5)</button>
                        </div>
                    </div>
                `;

                const headerEl = container.querySelector('#schulte-header');
                const areaEl = container.querySelector('#schulte-area');

                container.querySelector('#btn-schulte-start').addEventListener('click', () => {
                    startTime = performance.now();
                    stepTimestamps = [startTime];
                    headerEl.innerHTML = `Ищите число: <span id="schulte-target" style="font-size:1.35rem; color:#10b981;">1</span> &nbsp;|&nbsp; Ошибок: <span id="schulte-err">0</span>`;

                    const grid = document.createElement('div');
                    grid.className = 'interactive-grid';
                    grid.style.gridTemplateColumns = 'repeat(5, 62px)';
                    grid.style.gridTemplateRows = 'repeat(5, 62px)';

                    nums.forEach(num => {
                        const cell = document.createElement('div');
                        cell.className = 'grid-cell';
                        cell.textContent = num;
                        cell.addEventListener('click', () => {
                            if (num === nextExpected) {
                                stepTimestamps.push(performance.now());
                                cell.classList.add('correct-hit');
                                setTimeout(() => cell.classList.remove('correct-hit'), 200);
                                nextExpected++;

                                if (nextExpected > 25) {
                                    const totalSec = +((performance.now() - startTime) / 1000).toFixed(2);
                                    // Вычисляем темп по пятичленкам (врабатываемость и истощаемость)
                                    const splits = [];
                                    for (let s = 0; s < 5; s++) {
                                        const dt = (stepTimestamps[(s + 1) * 5] - stepTimestamps[s * 5]) / 1000;
                                        splits.push(+dt.toFixed(2));
                                    }
                                    submit({
                                        isCorrect: totalSec <= 45 && errors <= 2,
                                        score: Math.max(0, 25 - errors),
                                        maxScore: 25,
                                        userAnswer: `Время: ${totalSec} сек (ошибок: ${errors})`,
                                        correctAnswer: 'Норма: 25–38 сек',
                                        extraMetrics: {
                                            totalSeconds: totalSec,
                                            errors: errors,
                                            fiveBlockSplitsSec: splits
                                        }
                                    });
                                } else {
                                    container.querySelector('#schulte-target').textContent = nextExpected;
                                }
                            } else {
                                errors++;
                                container.querySelector('#schulte-err').textContent = errors;
                                cell.classList.add('wrong-hit');
                                setTimeout(() => cell.classList.remove('wrong-hit'), 220);
                            }
                        });
                        grid.appendChild(cell);
                    });

                    areaEl.innerHTML = '';
                    areaEl.appendChild(grid);
                });
            }
        },

        // =========================================================================
        // ЭТАП 2: ТАБЛИЦА ШУЛЬТЕ-ГОРБОВА (ПЕРЕКЛЮЧЕНИЕ И РАСПРЕДЕЛЕНИЕ ВНИМАНИЯ)
        // =========================================================================
        {
            id: 'gs_02_gorbov',
            category: 'divided_attention',
            promptSummary: 'Красно-чёрная таблица Горбова: встречный счёт и переключение потоков',
            render(container, submit) {
                // 12 чёрных (1..12 по возрастанию) и 12 красных (12..1 по убыванию) = 24 клетки
                // Убираем 12-ю красную для сетки 5x5? Нет, сделаем 13 чёрных (1..13) и 12 красных (12..1) = 25 клеток!
                // Чередование: 1-Ч, 12-К, 2-Ч, 11-К, 3-Ч, 10-К ... 12-Ч, 1-К, 13-Ч!
                const sequence = [];
                for (let i = 1; i <= 12; i++) {
                    sequence.push({ num: i, color: 'black', label: `${i} Чёрное` });
                    sequence.push({ num: 13 - i, color: 'red', label: `${13 - i} Красное` });
                }
                sequence.push({ num: 13, color: 'black', label: '13 Чёрное' });

                const boardItems = shuffle(sequence);
                let stepIdx = 0;
                let errors = 0;
                let startTime = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 2: Красно-чёрная проба Горбова (Переключение внимания)</div>
                        <div class="task-subtext">Нажимайте числа попеременно: <strong>Чёрные по возрастанию (1 → 13)</strong>, <strong>Красные по убыванию (12 → 1)</strong>.<br>Порядок: <em>1 чёрное → 12 красное → 2 чёрное → 11 красное → ... → 13 чёрное</em>.</div>
                        <div id="gorbov-header" style="margin-bottom:14px; font-weight:700; color:#a5b4fc;">
                            Нажмите «Старт» для начала теста
                        </div>
                        <div id="gorbov-area" style="min-height:310px; display:flex; align-items:center; justify-content:center;">
                            <button class="btn btn-primary btn-lg" id="btn-gorbov-start">Старт пробы Горбова</button>
                        </div>
                    </div>
                `;

                const headerEl = container.querySelector('#gorbov-header');
                const areaEl = container.querySelector('#gorbov-area');

                function updateHint() {
                    const target = sequence[stepIdx];
                    const colorBadge = target.color === 'black'
                        ? `<span style="background:#e2e8f0; color:#0f1117; padding:2px 8px; border-radius:4px;">${target.num} ЧЁРНОЕ</span>`
                        : `<span style="background:#ef4444; color:#fff; padding:2px 8px; border-radius:4px;">${target.num} КРАСНОЕ</span>`;
                    headerEl.innerHTML = `Следующий элемент: ${colorBadge} &nbsp;|&nbsp; Ошибок: <span id="gorbov-err">${errors}</span>`;
                }

                container.querySelector('#btn-gorbov-start').addEventListener('click', () => {
                    startTime = performance.now();
                    updateHint();

                    const grid = document.createElement('div');
                    grid.className = 'interactive-grid';
                    grid.style.gridTemplateColumns = 'repeat(5, 62px)';
                    grid.style.gridTemplateRows = 'repeat(5, 62px)';

                    boardItems.forEach(item => {
                        const cell = document.createElement('div');
                        cell.className = 'grid-cell';
                        cell.textContent = item.num;
                        if (item.color === 'red') {
                            cell.style.background = 'rgba(239, 68, 68, 0.22)';
                            cell.style.borderColor = '#ef4444';
                            cell.style.color = '#fca5a5';
                        } else {
                            cell.style.background = '#1e2230';
                            cell.style.borderColor = '#64748b';
                            cell.style.color = '#f8fafc';
                        }

                        cell.addEventListener('click', () => {
                            const expected = sequence[stepIdx];
                            if (item.num === expected.num && item.color === expected.color) {
                                cell.style.opacity = '0.35';
                                stepIdx++;
                                if (stepIdx >= sequence.length) {
                                    const totalSec = +((performance.now() - startTime) / 1000).toFixed(2);
                                    submit({
                                        isCorrect: totalSec <= 75 && errors <= 3,
                                        score: Math.max(0, 25 - errors),
                                        maxScore: 25,
                                        userAnswer: `Время: ${totalSec} сек (ошибок переключения: ${errors})`,
                                        correctAnswer: 'Норма: 40–65 сек',
                                        extraMetrics: {
                                            totalSeconds: totalSec,
                                            switchingErrors: errors
                                        }
                                    });
                                } else {
                                    updateHint();
                                }
                            } else {
                                errors++;
                                container.querySelector('#gorbov-err').textContent = errors;
                                cell.classList.add('wrong-hit');
                                setTimeout(() => cell.classList.remove('wrong-hit'), 220);
                            }
                        });
                        grid.appendChild(cell);
                    });

                    areaEl.innerHTML = '';
                    areaEl.appendChild(grid);
                });
            }
        },

        // =========================================================================
        // ЭТАП 3: КОРРЕКТУРНАЯ ПРОБА БУРДОНА (ФИЛЬТРАЦИЯ ШУМА И УСТОЙЧИВОСТЬ)
        // =========================================================================
        {
            id: 'gs_03_bourdon',
            category: 'selective_attention',
            promptSummary: 'Корректурная проба: поиск всех целевых символов в матрице 8×10',
            render(container, submit) {
                // Похожие визуально символы для высокой нагрузки на избирательность внимания
                const NOISE_SYMBOLS = ['П', 'Н', 'Ц', 'Ш', 'Щ', 'Л', 'Д', 'М'];
                const TARGET_SYMBOL = 'И';
                const ROWS = 8;
                const COLS = 10;
                const TOTAL_CELLS = ROWS * COLS; // 80 символов
                const TARGET_COUNT = 14;

                let cellsData = Array(TARGET_COUNT).fill(TARGET_SYMBOL);
                while (cellsData.length < TOTAL_CELLS) {
                    cellsData.push(NOISE_SYMBOLS[Math.floor(Math.random() * NOISE_SYMBOLS.length)]);
                }
                cellsData = shuffle(cellsData);

                let selectedIndices = new Set();
                let startTime = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 3: Корректурная проба (Избирательность внимания)</div>
                        <div class="task-subtext">Найдите и выделите кликом <strong>ВСЕ буквы «И»</strong> в таблице ниже, затем сразу нажмите <strong>«Готово»</strong>. Работайте максимально быстро и без пропусков!</div>
                        <div id="bourdon-area" style="min-height:280px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                            <button class="btn btn-primary btn-lg" id="btn-bourdon-start">Показать матрицу символов</button>
                        </div>
                    </div>
                `;

                const areaEl = container.querySelector('#bourdon-area');

                container.querySelector('#btn-bourdon-start').addEventListener('click', () => {
                    startTime = performance.now();
                    let html = `<div style="display:grid; grid-template-columns:repeat(${COLS}, 42px); gap:6px; background:#0f1117; padding:14px; border-radius:12px; border:1px solid #2e3446; margin-bottom:20px; user-select:none;">`;
                    cellsData.forEach((ch, idx) => {
                        html += `<div class="bourdon-cell" data-idx="${idx}" style="width:42px; height:42px; display:flex; align-items:center; justify-content:center; background:#181b24; border:1px solid #2e3446; border-radius:6px; font-family:monospace; font-size:1.25rem; font-weight:700; cursor:pointer;">${ch}</div>`;
                    });
                    html += `</div>
                    <button class="btn btn-primary btn-lg" id="btn-bourdon-done">Готово, я нашёл все «И»</button>`;

                    areaEl.innerHTML = html;

                    areaEl.querySelectorAll('.bourdon-cell').forEach(el => {
                        el.addEventListener('click', () => {
                            const idx = parseInt(el.dataset.idx, 10);
                            if (selectedIndices.has(idx)) {
                                selectedIndices.delete(idx);
                                el.style.background = '#181b24';
                                el.style.borderColor = '#2e3446';
                                el.style.color = '#f1f5f9';
                            } else {
                                selectedIndices.add(idx);
                                el.style.background = 'rgba(99, 102, 241, 0.25)';
                                el.style.borderColor = '#6366f1';
                                el.style.color = '#a5b4fc';
                            }
                        });
                    });

                    areaEl.querySelector('#btn-bourdon-done').addEventListener('click', () => {
                        const totalSec = +((performance.now() - startTime) / 1000).toFixed(2);
                        let hits = 0;
                        let falsePositives = 0;

                        selectedIndices.forEach(idx => {
                            if (cellsData[idx] === TARGET_SYMBOL) hits++;
                            else falsePositives++;
                        });

                        const misses = TARGET_COUNT - hits;
                        const netScore = Math.max(0, hits - falsePositives);

                        submit({
                            isCorrect: misses <= 1 && falsePositives === 0 && totalSec <= 35,
                            score: netScore,
                            maxScore: TARGET_COUNT,
                            userAnswer: `Найдено ${hits} из ${TARGET_COUNT}, лишних: ${falsePositives}, время: ${totalSec} сек`,
                            correctAnswer: `Все ${TARGET_COUNT} символов без ошибок`,
                            extraMetrics: {
                                totalSeconds: totalSec,
                                hits,
                                misses,
                                falsePositives
                            }
                        });
                    });
                });
            }
        },

        // =========================================================================
        // ЭТАП 4: TASK SWITCHING (КОГНИТИВНАЯ ГИБКОСТЬ И СКОРОСТЬ ПЕРЕКЛЮЧЕНИЯ)
        // =========================================================================
        {
            id: 'gs_04_task_switch',
            category: 'cognitive_flexibility_speed',
            promptSummary: 'Task Switching: переключение между правилами классификации (20 стимулов)',
            render(container, submit) {
                // Появляется карточка: "буква + цифра" (например, "Г 7") и рамка:
                // СИНЯЯ рамка -> правило БУКВА (Гласная = Лево, Согласная = Право)
                // ОРАНЖЕВАЯ рамка -> правило ЦИФРА (Чётная = Лево, Нечётная = Право)
                const VOWELS = ['А', 'Е', 'И', 'О', 'У', 'Э', 'Ю', 'Я'];
                const CONSONANTS = ['Б', 'В', 'Г', 'Д', 'К', 'Л', 'М', 'Н', 'П', 'Р', 'С', 'Т'];
                const EVENS = [2, 4, 6, 8];
                const ODDS = [1, 3, 5, 7, 9];

                const TOTAL = 20;
                const trials = [];
                for (let i = 0; i < TOTAL; i++) {
                    const rule = Math.random() < 0.5 ? 'LETTER' : 'DIGIT';
                    const isVowel = Math.random() < 0.5;
                    const letter = isVowel
                        ? VOWELS[Math.floor(Math.random() * VOWELS.length)]
                        : CONSONANTS[Math.floor(Math.random() * CONSONANTS.length)];
                    const isEven = Math.random() < 0.5;
                    const digit = isEven
                        ? EVENS[Math.floor(Math.random() * EVENS.length)]
                        : ODDS[Math.floor(Math.random() * ODDS.length)];

                    const expectedSide = rule === 'LETTER'
                        ? (isVowel ? 'LEFT' : 'RIGHT')
                        : (isEven ? 'LEFT' : 'RIGHT');

                    const isSwitch = i > 0 && trials[i - 1].rule !== rule;
                    trials.push({ rule, pair: `${letter} ${digit}`, expectedSide, isSwitch });
                }

                let idx = 0;
                let correct = 0;
                let switchTimes = [];
                let repeatTimes = [];
                let stimStart = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 4: Переключение когнитивных установок (Task Switching)</div>
                        <div class="task-subtext">Смотрите на <strong>цвет рамки</strong> вокруг пары «Буква + Цифра»:<br>
                        🔵 <strong>СИНЯЯ рамка (БУКВА):</strong> Гласная → <em>ЛЕВО</em> &nbsp;|&nbsp; Согласная → <em>ПРАВО</em><br>
                        🟠 <strong>ОРАНЖЕВАЯ рамка (ЦИФРА):</strong> Чётная → <em>ЛЕВО</em> &nbsp;|&nbsp; Нечётная → <em>ПРАВО</em></div>
                        <div id="switch-stage" style="min-height:240px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                            <button class="btn btn-primary btn-lg" id="btn-switch-start">Начать серию (20 карточек)</button>
                        </div>
                    </div>
                `;

                const stage = container.querySelector('#switch-stage');

                function nextTrial() {
                    if (idx >= TOTAL) {
                        const avgSwitch = switchTimes.length ? Math.round(switchTimes.reduce((a, b) => a + b, 0) / switchTimes.length) : 0;
                        const avgRepeat = repeatTimes.length ? Math.round(repeatTimes.reduce((a, b) => a + b, 0) / repeatTimes.length) : 0;
                        const switchCostMs = avgSwitch - avgRepeat;

                        submit({
                            isCorrect: correct >= 17,
                            score: correct,
                            maxScore: TOTAL,
                            userAnswer: `${correct}/${TOTAL} верно (цена переключения: ${switchCostMs} мс)`,
                            correctAnswer: 'Точность ≥ 85%',
                            extraMetrics: {
                                accuracyPercent: Math.round((correct / TOTAL) * 100),
                                avgSwitchReactionMs: avgSwitch,
                                avgRepeatReactionMs: avgRepeat,
                                switchCostMs: switchCostMs
                            }
                        });
                        return;
                    }

                    const t = trials[idx];
                    const isLetter = t.rule === 'LETTER';
                    const borderCol = isLetter ? '#3b82f6' : '#f59e0b';
                    const badgeText = isLetter ? 'ПРАВИЛО: БУКВА' : 'ПРАВИЛО: ЦИФРА';

                    stage.innerHTML = `
                        <div style="font-size:0.85rem; color:#64748b; margin-bottom:10px;">Карточка ${idx + 1} из ${TOTAL}</div>
                        <div style="border:3px solid ${borderCol}; background:#0f1117; border-radius:16px; padding:18px 36px; margin-bottom:24px; min-width:240px;">
                            <div style="font-size:0.78rem; font-weight:700; color:${borderCol}; letter-spacing:0.06em; margin-bottom:8px;">${badgeText}</div>
                            <div style="font-size:3rem; font-weight:800; letter-spacing:0.15em; color:#f1f5f9;">${t.pair}</div>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; width:100%; max-width:480px;">
                            <button type="button" class="btn btn-secondary sw-btn" data-side="LEFT" style="padding:16px;">
                                ← ЛЕВО<br><span style="font-size:0.78rem; color:#94a3b8;">(Гласная / Чётная)</span>
                            </button>
                            <button type="button" class="btn btn-secondary sw-btn" data-side="RIGHT" style="padding:16px;">
                                ПРАВО →<br><span style="font-size:0.78rem; color:#94a3b8;">(Согласная / Нечётная)</span>
                            </button>
                        </div>
                    `;

                    stimStart = performance.now();

                    stage.querySelectorAll('.sw-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const rt = Math.round(performance.now() - stimStart);
                            if (btn.dataset.side === t.expectedSide) {
                                correct++;
                            }
                            if (t.isSwitch) switchTimes.push(rt);
                            else repeatTimes.push(rt);

                            idx++;
                            nextTrial();
                        });
                    });
                }

                container.querySelector('#btn-switch-start').addEventListener('click', nextTrial);
            }
        }
    ];

    window.NeuroModules['module_4'] = {
        id: 'module_4',
        code: 'Домен Gs',
        title: 'Скорость обработки и внимание',
        description: 'Измерение когнитивного темпа мозга, объёма периферического зрительного восприятия, избирательности внимания и стоимости переключения между задачами.',
        timerMode: 'Скоростной режим (критически важны секунды и миллисекунды)',
        rules: 'Модуль включает <strong>4 скоростных теста</strong> (Таблица Шульте, Проба Горбова, Корректурная проба и Task Switching). Перед каждым тестом есть кнопка старта — не нажимайте её, пока не прочитаете инструкцию.',
        tasks: tasks
    };
})();
