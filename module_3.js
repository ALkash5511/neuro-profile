/**
 * Модуль 3: Рабочая память и когнитивный контроль (Домен Gwm)
 * 4 полноценных динамических психометрических теста:
 * 1. Тест Струпа (Интерференция и тормозной контроль — 20 стимулов на скорость и точность)
 * 2. Блоки Корси (Пространственно-последовательная рабочая память — адаптивный рост длины от 4 до 8)
 * 3. Динамический 2-Back (Обновление рабочей памяти в потоке символов — 22 шага)
 * 4. Ментальный аккумулятор (Удержание и параллельное обновление 3 переменных в уме)
 */

(function () {
    const tasks = [
        // =========================================================================
        // ЭТАП 1: ТЕСТ СТРУПА (ТОРМОЗНОЙ КОНТРОЛЬ И ПОМЕХОУСТОЙЧИВОСТЬ)
        // =========================================================================
        {
            id: 'gwm_01_stroop',
            category: 'inhibitory_control',
            promptSummary: 'Тест Струпа: подавление автоматического чтения (20 стимулов)',
            render(container, submit, app) {
                const COLORS = [
                    { name: 'КРАСНЫЙ', code: '#ef4444', key: 'red' },
                    { name: 'СИНИЙ', code: '#3b82f6', key: 'blue' },
                    { name: 'ЗЕЛЁНЫЙ', code: '#10b981', key: 'green' },
                    { name: 'ЖЁЛТЫЙ', code: '#eab308', key: 'yellow' }
                ];

                const TOTAL_TRIALS = 20;
                // Генерируем 20 стимулов (15 конфликтных, 5 конгруэнтных)
                const trials = [];
                for (let i = 0; i < TOTAL_TRIALS; i++) {
                    const textObj = COLORS[Math.floor(Math.random() * COLORS.length)];
                    let inkObj = COLORS[Math.floor(Math.random() * COLORS.length)];
                    // Первые 15 делаем преимущественно конфликтными
                    if (i < 15 && inkObj.key === textObj.key) {
                        inkObj = COLORS[(COLORS.indexOf(textObj) + 1 + Math.floor(Math.random() * 3)) % COLORS.length];
                    }
                    trials.push({ word: textObj.name, inkColor: inkObj.code, targetKey: inkObj.key, isConflict: textObj.key !== inkObj.key });
                }

                let currentIdx = 0;
                let correctCount = 0;
                let conflictTimes = [];
                let congruentTimes = [];
                let stimStart = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 1: Тест Струпа (Тормозной контроль)</div>
                        <div class="task-subtext">Нажимайте на кнопку <strong>ЦВЕТА ШРИФТА</strong>, игнорируя смысл написанного слова! Реагируйте максимально быстро и без ошибок.</div>
                        <div id="stroop-stage" style="min-height:220px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                            <button class="btn btn-primary btn-lg" id="btn-stroop-go">Готов, начать серию (20 слов)</button>
                        </div>
                    </div>
                `;

                const stage = container.querySelector('#stroop-stage');

                function showStimulus() {
                    if (currentIdx >= TOTAL_TRIALS) {
                        const avgConflict = conflictTimes.length ? Math.round(conflictTimes.reduce((a, b) => a + b, 0) / conflictTimes.length) : 0;
                        const avgCongruent = congruentTimes.length ? Math.round(congruentTimes.reduce((a, b) => a + b, 0) / congruentTimes.length) : 0;
                        const stroopEffectMs = avgConflict - avgCongruent;

                        submit({
                            isCorrect: correctCount >= 17,
                            score: correctCount,
                            maxScore: TOTAL_TRIALS,
                            userAnswer: `${correctCount}/${TOTAL_TRIALS} верно`,
                            correctAnswer: `${TOTAL_TRIALS}/${TOTAL_TRIALS}`,
                            extraMetrics: {
                                accuracyPercent: Math.round((correctCount / TOTAL_TRIALS) * 100),
                                avgConflictReactionMs: avgConflict,
                                avgCongruentReactionMs: avgCongruent,
                                stroopInterferenceCostMs: stroopEffectMs
                            }
                        });
                        return;
                    }

                    const item = trials[currentIdx];
                    stage.innerHTML = `
                        <div style="font-size:0.85rem; color:#64748b; margin-bottom:12px;">Стимул ${currentIdx + 1} из ${TOTAL_TRIALS}</div>
                        <div style="font-size:3rem; font-weight:900; letter-spacing:0.06em; color:${item.inkColor}; margin:20px 0 32px 0; user-select:none;">
                            ${item.word}
                        </div>
                        <div style="display:grid; grid-template-columns:repeat(4, minmax(110px, 1fr)); gap:12px; width:100%; max-width:560px;">
                            ${COLORS.map(c => `
                                <button type="button" class="btn btn-secondary stroop-btn" data-key="${c.key}" style="padding:14px 10px; border-bottom:4px solid ${c.code};">
                                    ${c.name}
                                </button>
                            `).join('')}
                        </div>
                    `;

                    stimStart = performance.now();

                    stage.querySelectorAll('.stroop-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const rt = Math.round(performance.now() - stimStart);
                            const chosen = btn.dataset.key;
                            if (chosen === item.targetKey) {
                                correctCount++;
                            }
                            if (item.isConflict) {
                                conflictTimes.push(rt);
                            } else {
                                congruentTimes.push(rt);
                            }
                            currentIdx++;
                            showStimulus();
                        });
                    });
                }

                container.querySelector('#btn-stroop-go').addEventListener('click', showStimulus);
            }
        },

        // =========================================================================
        // ЭТАП 2: БЛОКИ КОРСИ (ПРОСТРАНСТВЕННАЯ РАБОЧАЯ ПАМЯТЬ)
        // =========================================================================
        {
            id: 'gwm_02_corsi',
            category: 'visuospatial_working_memory',
            promptSummary: 'Тест Корси: воспроизведение вспыхивающих последовательностей (длины 4–8)',
            render(container, submit, app) {
                const SEQUENCE_LENGTHS = [4, 5, 6, 7, 8];
                let roundIdx = 0;
                let maxSpanReached = 0;
                let roundResults = [];

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 2: Пространственная память (Тест Корси)</div>
                        <div class="task-subtext">На сетке 4×4 будут по очереди вспыхивать ячейки. Запомните точный порядок и повторите его кликами после сигнала <strong>«Ваш ход»</strong>.</div>
                        <div id="corsi-status" style="font-weight:700; color:#a5b4fc; margin-bottom:16px; min-height:24px;">Нажмите «Старт», чтобы увидеть первую серию (4 ячейки)</div>
                        <div id="corsi-board" class="interactive-grid" style="grid-template-columns:repeat(4, 68px); grid-template-rows:repeat(4, 68px); width:fit-content;">
                            ${Array.from({ length: 16 }, (_, i) => `<div class="grid-cell" data-cell="${i}"></div>`).join('')}
                        </div>
                        <div style="margin-top:22px;" id="corsi-controls">
                            <button class="btn btn-primary btn-lg" id="btn-corsi-start">Старт</button>
                        </div>
                    </div>
                `;

                const statusEl = container.querySelector('#corsi-status');
                const cells = Array.from(container.querySelectorAll('.grid-cell'));
                const controlsEl = container.querySelector('#corsi-controls');

                let targetSeq = [];
                let userSeq = [];
                let isUserTurn = false;

                function startRound() {
                    if (roundIdx >= SEQUENCE_LENGTHS.length) {
                        finishCorsi();
                        return;
                    }

                    const len = SEQUENCE_LENGTHS[roundIdx];
                    isUserTurn = false;
                    userSeq = [];
                    targetSeq = [];

                    // Генерируем неповторяющуюся последовательность из 16 ячеек
                    const pool = Array.from({ length: 16 }, (_, i) => i);
                    for (let i = 0; i < len; i++) {
                        const pickIdx = Math.floor(Math.random() * pool.length);
                        targetSeq.push(pool.splice(pickIdx, 1)[0]);
                    }

                    cells.forEach(c => c.className = 'grid-cell');
                    statusEl.style.color = '#f59e0b';
                    statusEl.textContent = `Раунд ${roundIdx + 1} из ${SEQUENCE_LENGTHS.length} (длина: ${len}) — Смотрите внимательно...`;

                    let step = 0;
                    const interval = app.registerInterval(() => {
                        cells.forEach(c => c.classList.remove('active-flash'));
                        if (step < targetSeq.length) {
                            const cellIndex = targetSeq[step];
                            cells[cellIndex].classList.add('active-flash');
                            app.registerTimeout(() => {
                                cells[cellIndex].classList.remove('active-flash');
                            }, 550);
                            step++;
                        } else {
                            clearInterval(interval);
                            isUserTurn = true;
                            statusEl.style.color = '#10b981';
                            statusEl.textContent = `Ваш ход! Повторите ${len} ячеек в том же порядке (0 / ${len})`;
                        }
                    }, 850);
                }

                function finishCorsi() {
                    const passedRounds = roundResults.filter(r => r.passed).length;
                    submit({
                        isCorrect: maxSpanReached >= 6,
                        score: passedRounds,
                        maxScore: SEQUENCE_LENGTHS.length,
                        userAnswer: `Макс. длина: ${maxSpanReached} ячеек (${passedRounds}/${SEQUENCE_LENGTHS.length} раундов)`,
                        correctAnswer: 'Норма 6–7 ячеек',
                        extraMetrics: {
                            corsiMaxSpan: maxSpanReached,
                            roundsDetail: roundResults
                        }
                    });
                }

                cells.forEach(cell => {
                    cell.addEventListener('click', () => {
                        if (!isUserTurn) return;
                        const idx = parseInt(cell.dataset.cell, 10);
                        const expected = targetSeq[userSeq.length];
                        userSeq.push(idx);

                        if (idx === expected) {
                            cell.classList.add('correct-hit');
                            app.registerTimeout(() => cell.classList.remove('correct-hit'), 250);
                            statusEl.textContent = `Ваш ход! Повторите ${targetSeq.length} ячеек (${userSeq.length} / ${targetSeq.length})`;

                            if (userSeq.length === targetSeq.length) {
                                isUserTurn = false;
                                maxSpanReached = Math.max(maxSpanReached, targetSeq.length);
                                roundResults.push({ length: targetSeq.length, passed: true });
                                statusEl.style.color = '#10b981';
                                statusEl.textContent = `Отлично! Длина ${targetSeq.length} пройдена.`;
                                roundIdx++;
                                app.registerTimeout(startRound, 1100);
                            }
                        } else {
                            isUserTurn = false;
                            cell.classList.add('wrong-hit');
                            roundResults.push({ length: targetSeq.length, passed: false, failedAtStep: userSeq.length });
                            statusEl.style.color = '#ef4444';
                            statusEl.textContent = `Ошибка на шаге ${userSeq.length}! Переходим дальше...`;
                            roundIdx++;
                            app.registerTimeout(startRound, 1300);
                        }
                    });
                });

                container.querySelector('#btn-corsi-start').addEventListener('click', () => {
                    controlsEl.innerHTML = '';
                    startRound();
                });
            }
        },

        // =========================================================================
        // ЭТАП 3: ДИНАМИЧЕСКИЙ 2-BACK (ОБНОВЛЕНИЕ РАБОЧЕЙ ПАМЯТИ)
        // =========================================================================
        {
            id: 'gwm_03_2back',
            category: 'working_memory_updating',
            promptSummary: 'Тест 2-Back: непрерывное обновление буфера памяти (20 шагов)',
            render(container, submit, app) {
                const SYMBOLS = ['▲', '●', '■', '◆', '★'];
                const TOTAL_STEPS = 20; // первые 2 без совпадения, далее 18 оцениваемых
                const seq = [];

                // Формируем последовательность из 20 символов с ~35% целевых 2-back совпадений
                for (let i = 0; i < TOTAL_STEPS; i++) {
                    if (i >= 2 && Math.random() < 0.38) {
                        seq.push(seq[i - 2]);
                    } else {
                        let candidate = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
                        if (i >= 2 && candidate === seq[i - 2]) {
                            candidate = SYMBOLS[(SYMBOLS.indexOf(candidate) + 1) % SYMBOLS.length];
                        }
                        seq.push(candidate);
                    }
                }

                let step = 0;
                let hits = 0;         // Верно нажал "Совпадает"
                let falseAlarms = 0;  // Ложное нажатие "Совпадает"
                let misses = 0;       // Пропустил совпадение
                let correctRejects = 0;
                let respondedThisStep = false;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <div class="task-prompt">Этап 3: Динамический тест 2-Back</div>
                        <div class="task-subtext">На экране каждые <strong>2.2 секунды</strong> появляется символ. Нажимайте кнопку <strong>«СОВПАДАЕТ (2 шага назад)»</strong> только тогда, когда текущий символ такой же, как <strong>предпредыдущий</strong> (через один назад).</div>
                        <div id="nback-box" style="margin:20px auto; width:160px; height:160px; background:#0f1117; border:2px solid #2e3446; border-radius:16px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                            <span style="color:#64748b; font-size:0.9rem;">Ожидание старта</span>
                        </div>
                        <div id="nback-feedback" style="height:24px; font-size:0.9rem; font-weight:600; margin-bottom:14px;"></div>
                        <div id="nback-controls">
                            <button class="btn btn-primary btn-lg" id="btn-nback-start">Запустить поток (20 символов)</button>
                        </div>
                    </div>
                `;

                const box = container.querySelector('#nback-box');
                const fb = container.querySelector('#nback-feedback');
                const controls = container.querySelector('#nback-controls');

                function evaluatePreviousStep() {
                    if (step < 2) return;
                    const isTarget = seq[step] === seq[step - 2];
                    if (!respondedThisStep) {
                        if (isTarget) misses++;
                        else correctRejects++;
                    }
                }

                function runStep() {
                    if (step >= TOTAL_STEPS) {
                        const totalEvaluated = TOTAL_STEPS - 2; // 18 шагов
                        const accuracy = Math.round(((hits + correctRejects) / totalEvaluated) * 100);
                        submit({
                            isCorrect: accuracy >= 75,
                            score: hits + correctRejects,
                            maxScore: totalEvaluated,
                            userAnswer: `Точность ${accuracy}% (попаданий: ${hits}, пропусков: ${misses}, ложных нажатий: ${falseAlarms})`,
                            correctAnswer: 'Точность ≥ 75%',
                            extraMetrics: {
                                hits,
                                misses,
                                falseAlarms,
                                correctRejects,
                                accuracyPercent: accuracy
                            }
                        });
                        return;
                    }

                    respondedThisStep = false;
                    fb.textContent = '';
                    box.style.borderColor = '#6366f1';
                    box.innerHTML = `
                        <div style="font-size:0.75rem; color:#64748b; margin-bottom:6px;">Шаг ${step + 1} / ${TOTAL_STEPS}</div>
                        <div style="font-size:4rem; color:#f1f5f9; line-height:1;">${seq[step]}</div>
                    `;

                    // Мигание между одинаковыми символами подряд, чтобы глаз видел смену шага
                    app.registerTimeout(() => {
                        box.style.borderColor = '#2e3446';
                    }, 1600);

                    app.registerTimeout(() => {
                        evaluatePreviousStep();
                        step++;
                        runStep();
                    }, 2200);
                }

                container.querySelector('#btn-nback-start').addEventListener('click', () => {
                    controls.innerHTML = `<button class="btn btn-primary btn-lg" id="btn-match" style="min-width:260px;">СОВПАДАЕТ (2 шага назад)</button>`;
                    const matchBtn = controls.querySelector('#btn-match');

                    matchBtn.addEventListener('click', () => {
                        if (respondedThisStep || step < 2) return;
                        respondedThisStep = true;
                        const isTarget = seq[step] === seq[step - 2];
                        if (isTarget) {
                            hits++;
                            fb.style.color = '#10b981';
                            fb.textContent = '✓ Верное совпадение!';
                            box.style.borderColor = '#10b981';
                        } else {
                            falseAlarms++;
                            fb.style.color = '#ef4444';
                            fb.textContent = '✗ Ложная тревога (символ другой)';
                            box.style.borderColor = '#ef4444';
                        }
                    });

                    runStep();
                });
            }
        },

        // =========================================================================
        // ЭТАП 4: МЕНТАЛЬНЫЙ АККУМУЛЯТОР (УДЕРЖАНИЕ 3 ПЕРЕМЕННЫХ БЕЗ ЗАПИСИ)
        // =========================================================================
        {
            id: 'gwm_04_registers',
            category: 'working_memory_manipulation',
            promptSummary: 'Ментальный аккумулятор: удержание и обновление 3 счётчиков в уме',
            render(container, submit) {
                // Пошаговая подача инструкций по одной карточке, чтобы нельзя было посмотреть все сразу
                const steps = [
                    { text: 'Запомните стартовые значения трёх ячеек:<br><strong style="font-size:1.5rem; color:#a5b4fc;">А = 4 &nbsp;&nbsp;|&nbsp;&nbsp; Б = 7 &nbsp;&nbsp;|&nbsp;&nbsp; В = 2</strong>' },
                    { text: 'Операция 1:<br><strong style="font-size:1.35rem;">Прибавьте к ячейке А значение ячейки В</strong>' },
                    { text: 'Операция 2:<br><strong style="font-size:1.35rem;">Удвойте значение ячейки Б</strong>' },
                    { text: 'Операция 3:<br><strong style="font-size:1.35rem;">Вычтите из ячейки Б новое значение ячейки А</strong>' },
                    { text: 'Операция 4:<br><strong style="font-size:1.35rem;">Прибавьте к ячейке В текущее значение ячейки Б</strong>' }
                ];
                // Трассировка:
                // Старт: А=4, Б=7, В=2
                // 1) А = 4 + 2 = 6 (А=6, Б=7, В=2)
                // 2) Б = 7 * 2 = 14 (А=6, Б=14, В=2)
                // 3) Б = 14 - 6 = 8 (А=6, Б=8, В=2)
                // 4) В = 2 + 8 = 10 (А=6, Б=8, В=10)

                let idx = 0;

                function renderStep() {
                    if (idx < steps.length) {
                        container.innerHTML = `
                            <div style="text-align:center;">
                                <div class="task-prompt">Этап 4: Оперативный буфер (3 ячейки памяти)</div>
                                <div class="task-subtext">Выполняйте действия строго в уме. Вернуться к предыдущему шагу нельзя.</div>
                                <div class="task-visual" style="min-height:150px; flex-direction:column;">
                                    <div style="font-size:0.85rem; color:#64748b; margin-bottom:10px;">Шаг ${idx + 1} из ${steps.length}</div>
                                    <div>${steps[idx].text}</div>
                                </div>
                                <button class="btn btn-primary btn-lg" id="btn-next-reg">Запомнил, дальше →</button>
                            </div>
                        `;
                        container.querySelector('#btn-next-reg').addEventListener('click', () => {
                            idx++;
                            renderStep();
                        });
                    } else {
                        container.innerHTML = `
                            <div>
                                <div class="task-prompt">Введите итоговые значения всех трёх ячеек памяти:</div>
                                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:16px; max-width:520px; margin:24px auto;">
                                    <div>
                                        <label style="display:block; margin-bottom:6px; font-weight:700; color:#a5b4fc;">Ячейка А:</label>
                                        <input type="number" id="in-a" placeholder="?">
                                    </div>
                                    <div>
                                        <label style="display:block; margin-bottom:6px; font-weight:700; color:#a5b4fc;">Ячейка Б:</label>
                                        <input type="number" id="in-b" placeholder="?">
                                    </div>
                                    <div>
                                        <label style="display:block; margin-bottom:6px; font-weight:700; color:#a5b4fc;">Ячейка В:</label>
                                        <input type="number" id="in-c" placeholder="?">
                                    </div>
                                </div>
                                <div style="text-align:center; margin-top:24px;">
                                    <button class="btn btn-primary btn-lg" id="btn-submit-reg">Подтвердить ответ</button>
                                </div>
                            </div>
                        `;

                        container.querySelector('#btn-submit-reg').addEventListener('click', () => {
                            const a = parseInt(container.querySelector('#in-a').value, 10);
                            const b = parseInt(container.querySelector('#in-b').value, 10);
                            const c = parseInt(container.querySelector('#in-c').value, 10);

                            if (isNaN(a) || isNaN(b) || isNaN(c)) {
                                alert('Заполните все три поля числами.');
                                return;
                            }

                            const correctCount = (a === 6 ? 1 : 0) + (b === 8 ? 1 : 0) + (c === 10 ? 1 : 0);
                            submit({
                                isCorrect: correctCount === 3,
                                score: correctCount,
                                maxScore: 3,
                                userAnswer: `А=${a}, Б=${b}, В=${c}`,
                                correctAnswer: 'А=6, Б=8, В=10'
                            });
                        });
                    }
                }

                renderStep();
            }
        }
    ];

    window.NeuroModules['module_3'] = {
        id: 'module_3',
        code: 'Домен Gwm',
        title: 'Рабочая память и когнитивный контроль',
        description: 'Динамическая проверка объёма оперативной памяти мозга, способности обновлять информацию в потоке и подавлять импульсивные ошибочные реакции.',
        timerMode: 'Интерактивный миллисекундный замер реакций и интерференции',
        rules: 'Модуль состоит из <strong>4 интерактивных этапов</strong> (Тест Струпа, Блоки Корси, 2-Back и Ментальный аккумулятор). Ничего не записывайте — используйте только оперативную память мозга.',
        tasks: tasks
    };
})();
