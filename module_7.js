/**
 * Модуль 7: Дивергентное мышление и креативность (Домен Gr)
 * 10 психометрических заданий:
 * - Задания 1–5: Тест отдалённых ассоциаций Медника (RAT)
 * - Задания 6–7: Тест Гилфорда (Нестандартное использование предметов — AUT, 90 сек)
 * - Задание 8: Визуальная интерпретация абстрактной фигуры (тест Торренса, 60 сек)
 * - Задания 9–10: Генерация нестандартных гипотез и разрешение противоречий
 */

(function () {
    function makeMednickTask(config) {
        return {
            id: config.id,
            category: 'remote_associates_rat',
            promptSummary: 'Тест Медника (RAT): ' + config.words.join(' / '),
            render(container, submit) {
                container.innerHTML = `
                    <div style="text-align:center;">
                        <span class="badge" style="margin-bottom:10px; display:inline-block;">Ассоциативный синтез (Тест Медника)</span>
                        <div class="task-prompt">Подберите <strong>ОДНО слово</strong>, которое образует устойчивое словосочетание или смысловую связку с каждым из трёх слов ниже:</div>
                        <div class="task-subtext">${config.hint || 'Слово может стоять как перед, так и после данных слов (допускается изменение падежа/окончания).'}</div>
                        <div class="task-visual" style="gap:20px; padding:26px;">
                            ${config.words.map(w => `
                                <div style="background:#181b24; border:2px solid #6366f1; padding:14px 24px; border-radius:12px; font-size:1.35rem; font-weight:800; letter-spacing:0.04em; color:#f1f5f9;">
                                    ${w}
                                </div>
                            `).join('')}
                        </div>
                        <div style="max-width:420px; margin:0 auto;">
                            <input type="text" id="rat-input" placeholder="Введите одно связующее слово..." autocomplete="off">
                        </div>
                        <div style="margin-top:20px; display:flex; justify-content:center; gap:12px;">
                            <button type="button" class="btn btn-secondary" id="btn-rat-skip">Не знаю, пропустить</button>
                            <button type="button" class="btn btn-primary btn-lg" id="btn-rat-submit">Проверить слово →</button>
                        </div>
                    </div>
                `;

                const input = container.querySelector('#rat-input');
                input.focus();

                function checkAndSubmit(skipped = false) {
                    const raw = skipped ? '' : input.value.trim().toLowerCase().replace(/ё/g, 'е');
                    if (!skipped && raw.length < 2) {
                        alert('Введите слово или нажмите «Пропустить».');
                        return;
                    }
                    const isMatch = !skipped && config.validAnswers.some(ans => raw === ans || (raw.startsWith(ans.slice(0, -1)) && Math.abs(raw.length - ans.length) <= 2));
                    submit({
                        isCorrect: isMatch,
                        score: isMatch ? 1 : 0,
                        maxScore: 1,
                        userAnswer: skipped ? '[Пропущено]' : input.value.trim(),
                        correctAnswer: config.displayAnswer
                    });
                }

                container.querySelector('#btn-rat-submit').addEventListener('click', () => checkAndSubmit(false));
                container.querySelector('#btn-rat-skip').addEventListener('click', () => checkAndSubmit(true));
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') checkAndSubmit(false);
                });
            }
        };
    }

    function makeDivergentListTask(config) {
        return {
            id: config.id,
            category: config.category,
            promptSummary: config.promptSummary,
            render(container, submit, app) {
                const limitSec = config.timeLimitSec || 90;
                let timeLeft = limitSec;
                let ideas = [];
                let ideaTimestamps = [];
                let started = false;
                let startTime = 0;

                container.innerHTML = `
                    <div style="text-align:center;">
                        <span class="badge" style="margin-bottom:10px; display:inline-block;">Дивергентная генерация • Лимит: ${limitSec} сек</span>
                        <div class="task-prompt">${config.prompt}</div>
                        <div class="task-subtext">${config.subtext}</div>
                        ${config.visualHtml ? `<div class="task-visual">${config.visualHtml}</div>` : ''}
                        <div id="div-stage">
                            <button type="button" class="btn btn-primary btn-lg" id="btn-div-start">Запустить таймер (${limitSec} сек) и начать</button>
                        </div>
                    </div>
                `;

                const stage = container.querySelector('#div-stage');

                function finishTask() {
                    app.clearTaskTimers();
                    const cleanIdeas = ideas.map(x => x.trim()).filter(Boolean);
                    const halfTimeMs = (limitSec * 1000) / 2;
                    const firstHalfCount = ideaTimestamps.filter(t => t <= halfTimeMs).length;
                    const secondHalfCount = ideaTimestamps.filter(t => t > halfTimeMs).length;

                    submit({
                        isCorrect: null,
                        score: cleanIdeas.length,
                        maxScore: 10,
                        userAnswer: cleanIdeas.length ? cleanIdeas.join(' | ') : '[Нет идей]',
                        correctAnswer: 'Беглость: ' + cleanIdeas.length + ' идей',
                        extraMetrics: {
                            fluencyCount: cleanIdeas.length,
                            firstHalfIdeas: firstHalfCount,
                            secondHalfIdeas: secondHalfCount,
                            ideasList: cleanIdeas
                        }
                    });
                }

                container.querySelector('#btn-div-start').addEventListener('click', () => {
                    if (started) return;
                    started = true;
                    startTime = performance.now();

                    stage.innerHTML = `
                        <div style="display:flex; justify-content:space-between; align-items:center; max-width:640px; margin:0 auto 14px auto; background:#0f1117; padding:10px 18px; border-radius:10px; border:1px solid #2e3446;">
                            <span style="font-size:0.9rem; color:#94a3b8;">Идей записано: <strong id="idea-counter" style="color:#10b981; font-size:1.1rem;">0</strong></span>
                            <span style="font-family:monospace; font-size:1.2rem; font-weight:700; color:#f59e0b;" id="div-countdown">${limitSec} сек</span>
                        </div>
                        <div style="display:flex; gap:10px; max-width:640px; margin:0 auto;">
                            <input type="text" id="idea-input" placeholder="${config.placeholder}" autocomplete="off">
                            <button type="button" class="btn btn-primary" id="btn-add-idea">Добавить (Enter)</button>
                        </div>
                        <div id="ideas-chips" style="display:flex; flex-wrap:wrap; gap:8px; max-width:640px; margin:16px auto; min-height:60px; justify-content:flex-start;"></div>
                        <div style="margin-top:16px;">
                            <button type="button" class="btn btn-secondary btn-small" id="btn-div-early">Завершить досрочно</button>
                        </div>
                    `;

                    const input = stage.querySelector('#idea-input');
                    const chips = stage.querySelector('#ideas-chips');
                    const counter = stage.querySelector('#idea-counter');
                    const countdownEl = stage.querySelector('#div-countdown');
                    input.focus();

                    function addIdea() {
                        const val = input.value.trim();
                        if (!val) return;
                        ideas.push(val);
                        ideaTimestamps.push(Math.round(performance.now() - startTime));
                        input.value = '';
                        counter.textContent = ideas.length;

                        const chip = document.createElement('span');
                        chip.style.cssText = 'background:#252a38; border:1px solid #3b4259; padding:6px 12px; border-radius:8px; font-size:0.88rem; color:#e2e8f0;';
                        chip.textContent = ideas.length + '. ' + val;
                        chips.appendChild(chip);
                        input.focus();
                    }

                    stage.querySelector('#btn-add-idea').addEventListener('click', addIdea);
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') addIdea();
                    });
                    stage.querySelector('#btn-div-early').addEventListener('click', finishTask);

                    app.registerInterval(() => {
                        timeLeft--;
                        countdownEl.textContent = Math.max(0, timeLeft) + ' сек';
                        if (timeLeft <= 15) countdownEl.style.color = '#ef4444';
                        if (timeLeft <= 0) {
                            finishTask();
                        }
                    }, 1000);
                });
            }
        };
    }

    function makeCreativeCaseTask(config) {
        return {
            id: config.id,
            category: config.category,
            promptSummary: config.promptSummary,
            render(container, submit) {
                container.innerHTML = `
                    <div>
                        <span class="badge" style="margin-bottom:10px; display:inline-block;">Изобретательский синтез (Открытый кейс)</span>
                        <div class="task-prompt">${config.prompt}</div>
                        <div class="task-subtext">${config.subtext}</div>
                        <textarea id="creative-case-ans" rows="5" placeholder="${config.placeholder}"></textarea>
                        <div style="display:flex; justify-content:flex-end; margin-top:16px;">
                            <button type="button" class="btn btn-primary btn-lg" id="btn-case-submit">Сохранить решение →</button>
                        </div>
                    </div>
                `;

                container.querySelector('#btn-case-submit').addEventListener('click', () => {
                    const val = container.querySelector('#creative-case-ans').value.trim();
                    if (val.length < 15) {
                        alert('Опишите ваше решение чуть подробнее (минимум 15 символов).');
                        return;
                    }
                    submit({
                        isCorrect: null,
                        score: 1,
                        maxScore: 1,
                        userAnswer: val,
                        correctAnswer: config.evaluationCriteria,
                        extraMetrics: {
                            charLength: val.length
                        }
                    });
                });
            }
        };
    }

    const tasks = [
        makeMednickTask({
            id: 'gr_01_rat',
            words: ['ЗУБ', 'ЧАСОВАЯ', 'КОРОНА'],
            validAnswers: ['стрелка', 'стрелки'],
            displayAnswer: 'СТРЕЛКА (зубчатая стрелка / часовая стрелка / стрелка короны)'
        }),
        makeMednickTask({
            id: 'gr_02_rat',
            words: ['БЕЛЫЙ', 'ЛЕТУЧАЯ', 'КОМПЬЮТЕРНАЯ'],
            validAnswers: ['мышь', 'мышка'],
            displayAnswer: 'МЫШЬ (белая мышь, летучая мышь, компьютерная мышь)'
        }),
        makeMednickTask({
            id: 'gr_03_rat',
            words: ['ЧЁРНАЯ', 'ЗАМОЧНАЯ', 'ВОЗДУШНАЯ'],
            validAnswers: ['дыра', 'дырка', 'скважина', 'яма'],
            displayAnswer: 'ДЫРА / ЯМА (чёрная дыра, замочная скважина/дырка, воздушная яма)'
        }),
        makeMednickTask({
            id: 'gr_04_rat',
            words: ['СОЛНЕЧНЫЙ', 'ШТРАФНОЙ', 'ТЕПЛОВОЙ'],
            validAnswers: ['удар'],
            displayAnswer: 'УДАР (солнечный удар, штрафной удар, тепловой удар)'
        }),
        makeMednickTask({
            id: 'gr_05_rat',
            words: ['КАМЕННЫЙ', 'ЛЕДНИКОВЫЙ', 'ЗОЛОТОЙ'],
            validAnswers: ['век', 'период'],
            displayAnswer: 'ВЕК / ПЕРИОД (каменный век, ледниковый период, золотой век)'
        }),
        makeDivergentListTask({
            id: 'gr_06_guilford_brick',
            category: 'divergent_fluency_aut',
            promptSummary: 'Тест Гилфорда: нестандартное использование кирпича (90 сек)',
            prompt: 'Придумайте как можно больше <strong>нестандартных способов использования обычного строительного кирпича</strong>.',
            subtext: 'Обычная стройка и кладка стен не считаются. Старайтесь выходить за рамки одного шаблона (разные сферы: быт, физика, искусство, спорт, выживание).',
            placeholder: 'Напишите идею и нажмите Enter...',
            timeLimitSec: 90
        }),
        makeDivergentListTask({
            id: 'gr_07_guilford_clip',
            category: 'divergent_fluency_aut',
            promptSummary: 'Тест Гилфорда: нестандартное использование канцелярской скрепки (90 сек)',
            prompt: 'Придумайте как можно больше <strong>необычных применений металлической канцелярской скрепки</strong>.',
            subtext: 'Скрепление бумаги не считается. Включайте воображение: скрепку можно разгибать, намагничивать, нагревать, использовать как деталь механизма.',
            placeholder: 'Напишите идею и нажмите Enter...',
            timeLimitSec: 90
        }),
        makeDivergentListTask({
            id: 'gr_08_torrance_visual',
            category: 'figural_divergence',
            promptSummary: 'Тест Торренса: многозначная интерпретация абстрактной фигуры (60 сек)',
            prompt: 'Посмотрите на эту абстрактную фигуру. На что она похожа? Придумайте как можно больше <strong>разных образов, предметов или ракурсов</strong>, которые можно в ней увидеть.',
            subtext: 'Не ограничивайтесь первым очевидным образом — меняйте масштаб и точку зрения (вид сверху, в разрезе, символ, механизм).',
            visualHtml: `<svg width="160" height="140" viewBox="0 0 160 140">
                <path d="M 30 110 Q 80 20 130 110" fill="none" stroke="#a5b4fc" stroke-width="4" stroke-linecap="round"/>
                <circle cx="80" cy="48" r="10" fill="none" stroke="#38bdf8" stroke-width="3"/>
                <line x1="20" y1="110" x2="140" y2="110" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>
            </svg>`,
            placeholder: 'Например: восход солнца над мостом...',
            timeLimitSec: 60
        }),
        makeCreativeCaseTask({
            id: 'gr_09_triz_paradox',
            category: 'inventive_synthesis',
            promptSummary: 'Решение изобретательского противоречия без новых ресурсов',
            prompt: 'Ситуация: На заводе по трубопроводу под высоким давлением перекачивают поток мелкой абразивной крошки. На резком повороте трубы стенка быстро стирается и прорывается через каждые 2 недели. Ставить более толстую или дорогую трубу нельзя — бюджет исчерпан.',
            subtext: 'Предложите <strong>1–2 элегантных инженерно-физических решения</strong>, как сделать так, чтобы поворот трубы перестал стираться, используя только сам поток или простейшую геометрию.',
            placeholder: 'Опишите принцип вашего решения...',
            evaluationCriteria: 'Классическое ТРИЗ-решение: сделать в повороте глухой карман-ловушку, где абразивная крошка сама забьётся и образует защитный слой.'
        }),
        makeCreativeCaseTask({
            id: 'gr_10_counterfactual',
            category: 'consequence_generation',
            promptSummary: 'Дивергентное прогнозирование: мир без забывания',
            prompt: 'Представьте гипотетическое изменение: <strong>с завтрашнего дня человеческий мозг полностью утратил способность забывать</strong> — каждый человек с точностью до секунды помнит абсолютно всё, что видел, слышал и чувствовал за всю жизнь.',
            subtext: 'Назовите <strong>3 неочевидных (небанальных) последствия</strong> этого для общества, психики или профессии через 5 лет. Избегайте очевидного вроде «все сдадут экзамены».',
            placeholder: '1. ...&#10;2. ...&#10;3. ...',
            evaluationCriteria: 'Глубина причинно-следственных цепочек и выход за пределы клише.'
        })
    ];

    window.NeuroModules['module_7'] = {
        id: 'module_7',
        code: 'Домен Gr',
        title: 'Дивергентное мышление и креативность',
        description: 'Оценка способности мозга выходить за пределы шаблонов, находить неочевидные связи между далёкими понятиями и генерировать поток нестандартных идей в условиях жёсткого тайминга.',
        timerMode: 'Комбинированный (скорость инсайта + обратный отсчёт 60–90 сек на генерацию)',
        rules: 'В модуле <strong>10 заданий</strong>. В заданиях 1–5 нужно найти одно связующее слово, а в заданиях 6–8 — набросать максимум идей за отведённое время. Не фильтруйте идеи слишком строго — фиксируйте всё, что приходит в голову!',
        tasks: tasks
    };
})();
