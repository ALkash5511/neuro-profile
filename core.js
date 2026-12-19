/**
 * НейроПрофиль 8D — Серверное ядро платформы (core.js)
 * Проверяет одноразовые коды доступа через Google Apps Script,
 * ведёт высокоточный тайминг и отправляет итоговый JSON-отчёт в Google Таблицу.
 */

const SERVER_API_URL = 'https://script.google.com/macros/s/AKfycbzs1L-al7hrxGJW3QkDsuai5y91Dr8Hq0EQDCxKMPBsOPMfa5tkieCDuJ1BJqg3vED_/exec';

const MODULE_META = [
    {
        id: 'module_1',
        code: 'Домен Gf',
        title: 'Подвижный (флюидный) интеллект',
        shortDesc: 'Чистая мощность процессора: поиск скрытых закономерностей, матричная логика и решение незнакомых задач без опоры на опыт.'
    },
    {
        id: 'module_2',
        code: 'Домен Gv',
        title: 'Визуально-пространственный интеллект',
        shortDesc: '3D-видеокарта мозга: мысленное вращение объектов, сборка развёрток кубов, поиск скрытых структур и пространственная навигация.'
    },
    {
        id: 'module_3',
        code: 'Домен Gwm',
        title: 'Рабочая память и когнитивный контроль',
        shortDesc: 'Оперативная память и тормозной контроль: динамический N-Back, конфликт Струпа, пространственная память Корси и удержание переменных.'
    },
    {
        id: 'module_4',
        code: 'Домен Gs',
        title: 'Скорость обработки и внимание',
        shortDesc: 'Тактовая частота и фильтрация шума: таблицы Шульте, корректурная проба на поиск символов и скорость переключения правил.'
    },
    {
        id: 'module_5',
        code: 'Домен Gq',
        title: 'Количественно-структурное мышление',
        shortDesc: 'Чувство числа и пропорций: интуитивная оценка вероятностей, балансировка систем, поиск аномалий в данных и комбинаторика.'
    },
    {
        id: 'module_6',
        code: 'Домен Gc*',
        title: 'Вербально-семантический интеллект',
        shortDesc: 'Работа со смыслами и символами: глубокие семантические аналогии, логические ловушки в тексте и точное сжатие смыслов.'
    },
    {
        id: 'module_7',
        code: 'Домен Gr',
        title: 'Дивергентное мышление и креативность',
        shortDesc: 'Генератор нестандартных связей: поиск отдалённых ассоциаций, выход за рамки шаблонов и генерация идей в жёстком тайминге.'
    },
    {
        id: 'module_8',
        code: 'Домен ToM',
        title: 'Социально-когнитивный интеллект',
        shortDesc: 'Моделирование чужого сознания (Theory of Mind): многоуровневая рефлексия, скрытые мотивы, прогнозирование поведения людей.'
    }
];

window.NeuroModules = {};

const App = {
    STORAGE_KEY: 'neuro_profile_8d_server_v1',
    sessionAuth: null, // { code, userName, submitted }
    results: {},
    activeModule: null,
    currentTaskIndex: 0,
    sessionLog: null,

    // Таймеры
    moduleStartTime: 0,
    taskStartTime: 0,
    firstActionTime: null,
    timerInterval: null,
    activeTimeouts: [],
    activeIntervals: [],

    // Опросник
    feedbackData: { ease: null, interest: null, fatigue: null },

    init() {
        this.loadStorage();
        this.bindEvents();

        if (this.sessionAuth && this.sessionAuth.submitted) {
            this.updateHeaderUser();
            this.showScreen('done');
        } else if (this.sessionAuth && this.sessionAuth.code) {
            this.updateHeaderUser();
            this.renderMenu();
            this.showScreen('menu');
        } else {
            this.showScreen('auth');
        }
    },

    loadStorage() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                this.sessionAuth = parsed.sessionAuth || null;
                this.results = parsed.results || {};
            }
        } catch (e) {
            console.error('Ошибка чтения localStorage:', e);
            this.sessionAuth = null;
            this.results = {};
        }
    },

    saveStorage() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
                sessionAuth: this.sessionAuth,
                results: this.results
            }));
        } catch (e) {
            console.error('Ошибка сохранения в localStorage:', e);
        }
    },

    // Сброс локальной сессии (для запуска теста с новым кодом на том же устройстве)
    resetLocalSession(isAlreadySubmitted = false) {
        if (!isAlreadySubmitted) {
            const ok = confirm('Выйти из текущей сессии и вернуться на экран ввода кода? Неотправленный прогресс на этом устройстве будет очищен.');
            if (!ok) return;
        }

        this.clearModuleTimers();
        localStorage.removeItem(this.STORAGE_KEY);
        this.sessionAuth = null;
        this.results = {};
        this.activeModule = null;
        this.sessionLog = null;

        const input = document.getElementById('invite-code-input');
        const errBox = document.getElementById('auth-error-msg');
        const btn = document.getElementById('btn-verify-code');
        if (input) input.value = '';
        if (errBox) errBox.style.display = 'none';
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Активировать код и войти →';
        }

        this.updateHeaderUser();
        this.showScreen('auth');
    },

    bindEvents() {
        const btnVerify = document.getElementById('btn-verify-code');
        const codeInput = document.getElementById('invite-code-input');

        if (btnVerify) {
            btnVerify.addEventListener('click', () => this.verifyInviteCode());
        }
        if (codeInput) {
            codeInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') this.verifyInviteCode();
            });
        }

        document.getElementById('btn-start-module').addEventListener('click', () => {
            if (this.activeModule) {
                this.startModuleSession(this.activeModule.id);
            }
        });

        document.querySelectorAll('.rating-scale').forEach(scale => {
            const metric = scale.dataset.metric;
            scale.querySelectorAll('.rate-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    scale.querySelectorAll('.rate-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.feedbackData[metric] = parseInt(btn.dataset.val, 10);
                });
            });
        });

        document.getElementById('btn-save-feedback').addEventListener('click', () => {
            this.finalizeModuleSave();
        });

        const btnConfirmSend = document.getElementById('btn-confirm-server-send');
        if (btnConfirmSend) {
            btnConfirmSend.addEventListener('click', () => this.sendReportToServer());
        }
    },

    goHome() {
        if (!this.sessionAuth || !this.sessionAuth.code) {
            this.showScreen('auth');
            return;
        }
        if (this.sessionAuth.submitted) {
            this.showScreen('done');
            return;
        }
        if (this.activeModule && document.getElementById('screen-arena').classList.contains('active')) {
            this.abortModule();
            return;
        }
        this.renderMenu();
        this.showScreen('menu');
    },

    updateHeaderUser() {
        const actionsEl = document.getElementById('header-actions');
        const badgeEl = document.getElementById('user-display-badge');
        const submitBtn = document.getElementById('btn-header-submit');

        if (this.sessionAuth && this.sessionAuth.code) {
            actionsEl.style.display = 'flex';
            badgeEl.textContent = `👤 ${this.sessionAuth.userName} (${this.sessionAuth.code})`;
            if (submitBtn) {
                submitBtn.style.display = this.sessionAuth.submitted ? 'none' : 'inline-flex';
            }
        } else {
            actionsEl.style.display = 'none';
        }
    },

    async verifyInviteCode() {
        const input = document.getElementById('invite-code-input');
        const errBox = document.getElementById('auth-error-msg');
        const btn = document.getElementById('btn-verify-code');

        const rawCode = input.value.trim().toUpperCase();
        errBox.style.display = 'none';

        if (!rawCode) {
            errBox.textContent = 'Пожалуйста, введите код доступа.';
            errBox.style.display = 'block';
            return;
        }

        if (!SERVER_API_URL || SERVER_API_URL.includes('ВСТАВЬ_СЮДА')) {
            errBox.textContent = 'Ошибка настройки: организатор ещё не указал ссылку SERVER_API_URL в файле core.js.';
            errBox.style.display = 'block';
            return;
        }

        btn.disabled = true;
        btn.textContent = 'Проверка кода...';

        try {
            const response = await fetch(SERVER_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'verify',
                    code: rawCode
                })
            });

            const resData = await response.json();

            if (!resData.ok) {
                errBox.textContent = resData.error || 'Код не принят сервером.';
                errBox.style.display = 'block';
                btn.disabled = false;
                btn.textContent = 'Активировать код и войти →';
                return;
            }

            this.sessionAuth = {
                code: resData.code,
                userName: resData.userName || 'Участник',
                submitted: false
            };
            this.saveStorage();
            this.updateHeaderUser();
            this.renderMenu();
            this.showScreen('menu');

        } catch (err) {
            console.error(err);
            errBox.textContent = 'Не удалось связаться с сервером. Проверьте интернет-соединение или настройки доступа Google Apps Script.';
            errBox.style.display = 'block';
            btn.disabled = false;
            btn.textContent = 'Активировать код и войти →';
        }
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const target = document.getElementById('screen-' + screenId);
        if (target) target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    renderMenu() {
        const grid = document.getElementById('modules-grid');
        grid.innerHTML = '';

        let completedCount = 0;

        MODULE_META.forEach(meta => {
            const modObj = window.NeuroModules[meta.id];
            const isLoaded = Boolean(modObj);
            const savedResult = this.results[meta.id];
            if (savedResult) completedCount++;

            const card = document.createElement('div');
            card.className = 'module-card ' + (isLoaded ? 'available' : 'locked') + (savedResult ? ' completed' : '');

            let statusHtml = '';
            if (savedResult) {
                statusHtml = `<span class="status-tag done">✓ Пройдено</span>`;
            } else if (isLoaded) {
                statusHtml = `<span class="status-tag pending">Готов к старту</span>`;
            } else {
                statusHtml = `<span class="status-tag pending">Не загружен</span>`;
            }

            let footerRight = '';
            if (savedResult) {
                const sec = Math.round(savedResult.totalTimeMs / 1000);
                footerRight = `<span>Время: ${this.formatSeconds(sec)}</span>`;
            } else if (isLoaded) {
                footerRight = `<span>Этапов: ${modObj.tasks.length}</span>`;
            } else {
                footerRight = `<span>Ошибка файла</span>`;
            }

            card.innerHTML = `
                <div>
                    <div class="card-header">
                        <span class="badge">${meta.code}</span>
                        ${statusHtml}
                    </div>
                    <h3>${meta.title}</h3>
                    <p>${meta.shortDesc}</p>
                </div>
                <div class="card-footer">
                    <span>${isLoaded ? (savedResult ? 'Пройдено (можно перепройти)' : 'Нажмите для начала') : 'Модуль недоступен'}</span>
                    ${footerRight}
                </div>
            `;

            if (isLoaded) {
                card.style.cursor = 'pointer';
                card.addEventListener('click', () => this.openBriefing(meta.id));
            }

            grid.appendChild(card);
        });

        document.getElementById('global-progress').textContent = `Пройдено: ${completedCount} / ${MODULE_META.length}`;
    },

    openBriefing(moduleId) {
        const meta = MODULE_META.find(m => m.id === moduleId);
        const modObj = window.NeuroModules[moduleId];
        if (!meta || !modObj) return;

        this.activeModule = modObj;

        document.getElementById('briefing-code').textContent = meta.code;
        document.getElementById('briefing-title').textContent = meta.title;
        document.getElementById('briefing-desc').textContent = modObj.description || meta.shortDesc;
        document.getElementById('briefing-count').textContent = modObj.tasks.length;
        document.getElementById('briefing-timer-mode').textContent = modObj.timerMode || 'Прямой отсчёт (точность + скорость)';
        document.getElementById('briefing-rules').innerHTML = modObj.rules || 'Отвечайте максимально точно и без долгих пауз. Таймер запускается автоматически на каждом задании.';

        this.showScreen('briefing');
    },

    startModuleSession(moduleId) {
        const modObj = window.NeuroModules[moduleId];
        if (!modObj) return;

        this.clearModuleTimers();
        this.activeModule = modObj;
        this.currentTaskIndex = 0;

        this.sessionLog = {
            moduleId: modObj.id,
            code: modObj.code,
            title: modObj.title,
            startedAt: new Date().toISOString(),
            finishedAt: null,
            totalTimeMs: 0,
            tasks: [],
            feedback: null
        };

        document.getElementById('arena-module-name').textContent = `${modObj.code}: ${modObj.title}`;
        this.moduleStartTime = performance.now();

        this.timerInterval = setInterval(() => this.updateClockDisplay(), 100);
        this.showScreen('arena');
        this.renderCurrentTask();
    },

    renderCurrentTask() {
        this.clearTaskTimers();

        const tasks = this.activeModule.tasks;
        const total = tasks.length;
        const idx = this.currentTaskIndex;

        if (idx >= total) {
            this.finishModuleTasks();
            return;
        }

        const task = tasks[idx];
        document.getElementById('arena-step-counter').textContent = `Задание ${idx + 1} из ${total}`;
        document.getElementById('arena-progress-fill').style.width = `${(idx / total) * 100}%`;

        const workspace = document.getElementById('arena-workspace');
        workspace.innerHTML = '';

        this.taskStartTime = performance.now();
        this.firstActionTime = null;

        const markFirstAction = () => {
            if (this.firstActionTime === null) {
                this.firstActionTime = Math.round(performance.now() - this.taskStartTime);
            }
        };
        workspace.addEventListener('pointerdown', markFirstAction, { once: true });
        workspace.addEventListener('keydown', markFirstAction, { once: true });

        task.render(workspace, (resultPayload) => {
            this.submitTaskResult(task, resultPayload);
        }, this);
    },

    submitTaskResult(task, payload) {
        this.clearTaskTimers();
        const now = performance.now();
        const durationMs = Math.round(now - this.taskStartTime);
        const firstReactionMs = this.firstActionTime !== null ? this.firstActionTime : durationMs;

        this.sessionLog.tasks.push({
            taskIndex: this.currentTaskIndex + 1,
            taskId: task.id || `t_${this.currentTaskIndex + 1}`,
            category: task.category || 'general',
            promptSummary: task.promptSummary || '',
            durationMs: durationMs,
            firstReactionMs: firstReactionMs,
            isCorrect: payload.isCorrect !== undefined ? payload.isCorrect : null,
            score: payload.score !== undefined ? payload.score : (payload.isCorrect ? 1 : 0),
            maxScore: payload.maxScore !== undefined ? payload.maxScore : 1,
            userAnswer: payload.userAnswer,
            correctAnswer: payload.correctAnswer !== undefined ? payload.correctAnswer : null,
            extraMetrics: payload.extraMetrics || null
        });

        this.currentTaskIndex++;
        this.renderCurrentTask();
    },

    finishModuleTasks() {
        this.clearModuleTimers();
        document.getElementById('arena-progress-fill').style.width = '100%';

        this.sessionLog.finishedAt = new Date().toISOString();
        this.sessionLog.totalTimeMs = Math.round(performance.now() - this.moduleStartTime);

        this.feedbackData = { ease: null, interest: null, fatigue: null };
        document.querySelectorAll('.rate-btn').forEach(b => b.classList.remove('active'));
        document.getElementById('user-comment').value = '';

        this.showScreen('feedback');
    },

    finalizeModuleSave() {
        if (!this.feedbackData.ease || !this.feedbackData.interest || !this.feedbackData.fatigue) {
            alert('Пожалуйста, выбери оценки по всем трём шкалам перед сохранением.');
            return;
        }

        this.sessionLog.feedback = {
            ease: this.feedbackData.ease,
            interest: this.feedbackData.interest,
            fatigue: this.feedbackData.fatigue,
            comment: document.getElementById('user-comment').value.trim()
        };

        this.results[this.sessionLog.moduleId] = this.sessionLog;
        this.saveStorage();
        this.activeModule = null;
        this.sessionLog = null;
        this.renderMenu();

        if (Object.keys(this.results).length === MODULE_META.length) {
            this.openFinishModal();
        } else {
            this.showScreen('menu');
        }
    },

    abortModule() {
        if (confirm('Прервать текущий модуль? Прогресс внутри этого модуля не сохранится.')) {
            this.clearModuleTimers();
            this.activeModule = null;
            this.sessionLog = null;
            this.showScreen('menu');
        }
    },

    buildFullReport() {
        const completedKeys = Object.keys(this.results);
        const report = {
            platform: 'НейроПрофиль 8D',
            participant: this.sessionAuth ? {
                userName: this.sessionAuth.userName,
                inviteCode: this.sessionAuth.code
            } : null,
            exportedAt: new Date().toISOString(),
            completedModulesCount: completedKeys.length,
            summary: {},
            details: this.results
        };

        completedKeys.forEach(key => {
            const mod = this.results[key];
            const autoTasks = mod.tasks.filter(t => t.isCorrect !== null);
            const correctCount = autoTasks.filter(t => t.isCorrect === true).length;
            const avgReactionMs = mod.tasks.length
                ? Math.round(mod.tasks.reduce((acc, t) => acc + t.firstReactionMs, 0) / mod.tasks.length)
                : 0;

            report.summary[key] = {
                title: mod.title,
                totalTimeSec: +(mod.totalTimeMs / 1000).toFixed(1),
                autoScoredTasks: autoTasks.length,
                correctAnswers: correctCount,
                accuracyPercent: autoTasks.length ? Math.round((correctCount / autoTasks.length) * 100) : null,
                avgFirstReactionMs: avgReactionMs,
                subjectiveFeedback: mod.feedback
            };
        });

        return report;
    },

    openFinishModal() {
        const completedCount = Object.keys(this.results).length;
        if (completedCount === 0) {
            alert('Вы ещё не прошли ни одного модуля. Пройдите хотя бы один модуль перед отправкой.');
            return;
        }

        document.getElementById('submit-user-info').textContent = `${this.sessionAuth.userName} (${this.sessionAuth.code})`;
        document.getElementById('submit-modules-count').textContent = `${completedCount} из ${MODULE_META.length}`;

        const warnBox = document.getElementById('submit-warning-box');
        if (completedCount < MODULE_META.length) {
            warnBox.style.display = 'block';
            warnBox.innerHTML = `<strong>Внимание:</strong> Вы прошли <strong>${completedCount} из 8</strong> модулей. Для полноценного нейропрофиля рекомендуется пройти все 8 блоков, так как после отправки код доступа будет погашен.`;
        } else {
            warnBox.style.display = 'none';
        }

        document.getElementById('submit-server-msg').style.display = 'none';
        this.showScreen('submit');
    },

    async sendReportToServer() {
        const btn = document.getElementById('btn-confirm-server-send');
        const errBox = document.getElementById('submit-server-msg');

        errBox.style.display = 'none';
        btn.disabled = true;
        btn.textContent = 'Отправка данных на сервер...';

        const report = this.buildFullReport();

        try {
            const response = await fetch(SERVER_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    action: 'submit',
                    code: this.sessionAuth.code,
                    report: report
                })
            });

            const resData = await response.json();

            if (!resData.ok) {
                errBox.textContent = resData.error || 'Ошибка при сохранении результатов.';
                errBox.style.display = 'block';
                btn.disabled = false;
                btn.textContent = '🚀 Подтвердить и отправить';
                return;
            }

            this.sessionAuth.submitted = true;
            this.saveStorage();
            this.updateHeaderUser();
            this.showScreen('done');

        } catch (err) {
            console.error(err);
            errBox.textContent = 'Сбой сети при отправке отчёта. Проверьте интернет и попробуйте нажать кнопку ещё раз (или скачайте резервную копию JSON).';
            errBox.style.display = 'block';
            btn.disabled = false;
            btn.textContent = '🚀 Подтвердить и отправить';
        }
    },

    exportResults() {
        const completedKeys = Object.keys(this.results);
        if (completedKeys.length === 0) {
            alert('Пока нет ни одного пройденного модуля для скачивания.');
            return;
        }

        const report = this.buildFullReport();
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateStr = new Date().toISOString().slice(0, 10);
        const userTag = this.sessionAuth ? this.sessionAuth.code : 'report';
        a.href = url;
        a.download = `NeuroProfile_${userTag}_${dateStr}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    registerTimeout(fn, delay) {
        const id = setTimeout(fn, delay);
        this.activeTimeouts.push(id);
        return id;
    },

    registerInterval(fn, delay) {
        const id = setInterval(fn, delay);
        this.activeIntervals.push(id);
        return id;
    },

    clearTaskTimers() {
        this.activeTimeouts.forEach(id => clearTimeout(id));
        this.activeIntervals.forEach(id => clearInterval(id));
        this.activeTimeouts = [];
        this.activeIntervals = [];
    },

    clearModuleTimers() {
        this.clearTaskTimers();
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    updateClockDisplay() {
        const now = performance.now();
        const taskElapsed = (now - this.taskStartTime) / 1000;
        const modElapsed = Math.floor((now - this.moduleStartTime) / 1000);

        const tMin = String(Math.floor(taskElapsed / 60)).padStart(2, '0');
        const tSec = (taskElapsed % 60).toFixed(1).padStart(4, '0');
        document.getElementById('task-timer').textContent = `${tMin}:${tSec}`;

        document.getElementById('module-timer').textContent = this.formatSeconds(modElapsed);
    },

    formatSeconds(totalSec) {
        const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
        const s = String(totalSec % 60).padStart(2, '0');
        return `${m}:${s}`;
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
