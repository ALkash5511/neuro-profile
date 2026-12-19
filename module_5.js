/**
 * Модуль 5: Количественно-структурное мышление (Домен Gq)
 * 15 задач без громоздких школьных формул:
 * балансировка рычажных систем, чувство числа (approximate number sense),
 * вероятностная интуиция (устранение когнитивных искажений), поиск аномалий в таблицах,
 * комбинаторная оптимизация, пропорции и динамика процессов.
 */

(function () {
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
                                    <span>${opt.label}</span>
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

    const tasks = [
        // 1. Символьные весы (система уравнений в образах)
        makeChoiceTask({
            id: 'gq_01',
            category: 'structural_balance',
            promptSummary: 'Баланс трёх чаш весов с абстрактными грузами',
            prompt: 'Все весы на схеме находятся в идеальном равновесии. Сколько <strong>кругов (●)</strong> нужно поставить на пустую правую чашу третьих весов, чтобы уравновесить их?',
            visualHtml: `<div style="font-family:monospace; font-size:1.15rem; line-height:2.1; text-align:left;">
                1) [ ◆ + ◆ ] &nbsp;===&nbsp; [ ▲ + ● ]<br>
                2) [ ▲ ] &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;===&nbsp; [ ◆ + ● ]<br>
                3) [ ◆ + ▲ ] &nbsp;===&nbsp; [ <span style="color:#6366f1; font-weight:bold;">?</span> ]
            </div>`,
            // Подстановка: из (2) ▲ = ◆ + ●. Подставим в (1): 2◆ = ◆ + 2● => ◆ = 2●.
            // Тогда ▲ = 2● + ● = 3●.
            // В (3): ◆ + ▲ = 2● + 3● = 5●!
            options: [
                { label: '4 круга (● ● ● ●)', value: '4' },
                { label: '5 кругов (● ● ● ● ●)', value: '5' },
                { label: '6 кругов (● ● ● ● ● ●)', value: '6' },
                { label: '3 круга (● ● ●)', value: '3' }
            ],
            correctIndex: 1
        }),

        // 2. Классическая когнитивная ловушка на пропорцию (тест Фредерика CRT)
        makeChoiceTask({
            id: 'gq_02',
            category: 'cognitive_reflection_num',
            promptSummary: 'Защита от импульсивной арифметической ошибки',
            prompt: 'Пакет с соком и трубочка вместе стоят <strong>110 рублей</strong>. Пакет с соком дороже трубочки ровно на <strong>100 рублей</strong>. Сколько стоит трубочка?',
            options: [
                { label: '10 рублей', value: '10' },
                { label: '5 рублей', value: '5' },
                { label: '15 рублей', value: '15' },
                { label: '1 рубль', value: '1' }
            ],
            correctIndex: 1 // 105 + 5 = 110, разница 100
        }),

        // 3. Нелинейный рост (экспоненциальная интуиция)
        makeChoiceTask({
            id: 'gq_03',
            category: 'growth_dynamics',
            promptSummary: 'Оценка удваивающегося процесса без линейного искажения',
            prompt: 'Колония бактерий в пробирке удваивается в объёме <strong>каждую минуту</strong>. Ровно в 12:00 пробирка оказалась заполнена целиком (на 100%). В котором часу пробирка была заполнена ровно на <strong>четверть (25%)</strong>?',
            options: [
                { label: 'В 11:15', value: '11:15' },
                { label: 'В 11:30', value: '11:30' },
                { label: 'В 11:58', value: '11:58' },
                { label: 'В 11:56', value: '11:56' }
            ],
            correctIndex: 2 // 12:00 = 100%, 11:59 = 50%, 11:58 = 25%
        }),

        // 4. Поиск аномалии в таблице данных (нарушение структурного инварианта)
        makeChoiceTask({
            id: 'gq_04',
            category: 'data_anomaly',
            promptSummary: 'Выявление строки с нарушенной пропорцией в массиве',
            prompt: 'В таблице приведены замеры работы четырёх датчиков. Три датчика откалиброваны по единому линейному закону <em>Y = k·X + b</em>, а один датчик сбоит. Какой датчик выдаёт аномальное значение?',
            visualHtml: `<table style="border-collapse:collapse; font-family:monospace; font-size:1.05rem; text-align:center;">
                <tr style="background:#181b24; color:#a5b4fc;">
                    <th style="border:1px solid #2e3446; padding:10px 16px;">Датчик</th>
                    <th style="border:1px solid #2e3446; padding:10px 16px;">Вход (X)</th>
                    <th style="border:1px solid #2e3446; padding:10px 16px;">Выход (Y)</th>
                </tr>
                <tr><td style="border:1px solid #2e3446; padding:8px;">Датчик 1</td><td style="border:1px solid #2e3446; padding:8px;">4</td><td style="border:1px solid #2e3446; padding:8px;">15</td></tr>
                <tr><td style="border:1px solid #2e3446; padding:8px;">Датчик 2</td><td style="border:1px solid #2e3446; padding:8px;">7</td><td style="border:1px solid #2e3446; padding:8px;">24</td></tr>
                <tr><td style="border:1px solid #2e3446; padding:8px;">Датчик 3</td><td style="border:1px solid #2e3446; padding:8px;">11</td><td style="border:1px solid #2e3446; padding:8px;">35</td></tr>
                <tr><td style="border:1px solid #2e3446; padding:8px;">Датчик 4</td><td style="border:1px solid #2e3446; padding:8px;">15</td><td style="border:1px solid #2e3446; padding:8px;">48</td></tr>
            </table>`,
            // Закон: Y = 3*X + 3.
            // 1: 3*4+3=15 (ок); 2: 3*7+3=24 (ок); 3: 3*11+3=36, а там 35 (сбой!); 4: 3*15+3=48 (ок).
            options: [
                { label: 'Датчик 1 (4 → 15)', value: 'Датчик 1' },
                { label: 'Датчик 2 (7 → 24)', value: 'Датчик 2' },
                { label: 'Датчик 3 (11 → 35)', value: 'Датчик 3' },
                { label: 'Датчик 4 (15 → 48)', value: 'Датчик 4' }
            ],
            correctIndex: 2
        }),

        // 5. Условная вероятность и базовая ставка (Base Rate Fallacy)
        makeChoiceTask({
            id: 'gq_05',
            category: 'probabilistic_reasoning',
            promptSummary: 'Оценка условной вероятности при редком событии',
            prompt: 'В городе ночью произошло ДТП с участием такси. В городе работают только две компании: <strong>85% машин — Зелёные</strong> и <strong>15% машин — Синие</strong>. Свидетель утверждает, что такси было <strong>Синим</strong>. Проверка показала, что в темноте свидетель правильно определяет цвет в <strong>80% случаев</strong> и ошибается в <strong>20%</strong>. Какова реальная вероятность того, что такси действительно было Синим?',
            options: [
                { label: '80% (раз свидетель прав в 80% случаев)', value: '80%' },
                { label: 'Менее 50% (около 41%)', value: 'Около 41% (<50%)' },
                { label: 'Ровно 65%', value: '65%' },
                { label: '15% (по доле машин в городе)', value: '15%' }
            ],
            // На 100 ДТП: 15 синих (свидетель опознает 15*0.8 = 12 как синие) и 85 зелёных (свидетель ошибётся на 85*0.2 = 17 и назовёт синими).
            // Итого 12 / (12 + 17) = 12 / 29 ≈ 41.4% (< 50%).
            correctIndex: 1
        }),

        // 6. Парадокс Монти Холла (вероятностное обновление информации)
        makeChoiceTask({
            id: 'gq_06',
            category: 'probabilistic_reasoning',
            promptSummary: 'Обновление вероятностей при открытии пустого варианта',
            prompt: 'Перед вами 4 закрытые шкатулки. В одной лежит алмаз, три пустые. Вы указали на Шкатулку №1. Ведущий, который точно знает, где алмаз, открыл две пустые шкатулки (№2 и №4) и предложил вам сменить выбор на оставшуюся Шкатулку №3. Как выгоднее поступить?',
            options: [
                { label: 'Без разницы — шансы теперь 50% на 50%', value: '50 на 50' },
                { label: 'Выгоднее остаться при Шкатулке №1', value: 'Остаться при №1' },
                { label: 'Выгоднее переключиться на №3 (шанс вырастет с 25% до 75%)', value: 'Переключиться на №3 (75%)' },
                { label: 'Выгоднее переключиться на №3 (шанс вырастет с 25% до 50%)', value: 'Переключиться на №3 (50%)' }
            ],
            correctIndex: 2 // Изначально №1 = 1/4, остальные три вместе = 3/4. Ведущий отсеял 2 пустые из тройки, значит все 3/4 сконцентрировались на №3!
        }),

        // 7. Принцип Дирихле (наихудший сценарий в комбинаторике)
        makeChoiceTask({
            id: 'gq_07',
            category: 'combinatorial_bounds',
            promptSummary: 'Поиск гарантированного минимума в худшем случае',
            prompt: 'В тёмном ящике лежат вперемешку <strong>10 красных</strong>, <strong>8 синих</strong> и <strong>6 зелёных</strong> шаров. Какое минимальное количество шаров нужно вытащить вслепую, чтобы среди них <strong>гарантированно</strong> оказалось хотя бы <strong>3 шара одного цвета</strong> (любого)?',
            options: [
                { label: '4 шара', value: '4' },
                { label: '7 шаров', value: '7' },
                { label: '9 шаров', value: '9' },
                { label: '19 шаров', value: '19' }
            ],
            // Худший случай: по 2 шара каждого из 3 цветов = 6 шаров. 7-й шар неизбежно даст тройку!
            correctIndex: 1
        }),

        // 8. Обратная пропорциональность (производительность труда)
        makeChoiceTask({
            id: 'gq_08',
            category: 'rate_proportion',
            promptSummary: 'Масштабирование потоков и производительности',
            prompt: 'Если <strong>5</strong> одинаковых 3D-принтеров печатают <strong>5</strong> деталей за <strong>5</strong> минут, то сколько времени потребуется <strong>100</strong> таким же принтерам, чтобы напечатать <strong>100</strong> деталей?',
            options: [
                { label: '100 минут', value: '100 минут' },
                { label: '20 минут', value: '20 минут' },
                { label: '5 минут', value: '5 минут' },
                { label: '1 минута', value: '1 минута' }
            ],
            correctIndex: 2 // Каждый принтер печатает 1 деталь за 5 минут.
        }),

        // 9. Чувство масштаба и порядка величин (Оценка Ферми)
        makeChoiceTask({
            id: 'gq_09',
            category: 'estimation_sense',
            promptSummary: 'Порядок величин: перевод секунд в годы',
            prompt: 'Без использования калькулятора оцените порядок величины: сколько примерно времени составляет <strong>1 миллиард секунд</strong> (10⁹ секунд)?',
            options: [
                { label: 'Около 3.2 лет', value: '3.2 года' },
                { label: 'Около 31.7 лет', value: '31.7 лет' },
                { label: 'Около 317 лет', value: '317 лет' },
                { label: 'Около 11.5 месяцев', value: '11.5 месяцев' }
            ],
            // В году ~ 3.15 * 10^7 сек. 10^9 / (3.15 * 10^7) ≈ 31.7 лет.
            correctIndex: 1
        }),

        // 10. Процентная асимметрия (база сравнения)
        makeChoiceTask({
            id: 'gq_10',
            category: 'percentage_structure',
            promptSummary: 'Асимметрия процентных изменений от разной базы',
            prompt: 'Цена актива сначала выросла на <strong>25%</strong>, а на следующий день упала на <strong>20%</strong>. Как изменилась итоговая цена по сравнению с первоначальной?',
            options: [
                { label: 'Выросла на 5%', value: '+5%' },
                { label: 'Упала на 5%', value: '-5%' },
                { label: 'Осталась ровно такой же (0%)', value: '0%' },
                { label: 'Выросла на 1%', value: '+1%' }
            ],
            // 100 * 1.25 = 125; 125 * 0.80 = 100 (0%).
            correctIndex: 2
        }),

        // 11. Парадокс Симпсона / средневзвешенная структура
        makeChoiceTask({
            id: 'gq_11',
            category: 'weighted_averages',
            promptSummary: 'Интуиция средневзвешенных величин (усушка)',
            prompt: '100 кг свежих ягод содержали <strong>99% воды</strong> (и 1% сухого вещества). После сушки на солнце доля воды в ягодах снизилась до <strong>98%</strong>. Сколько теперь весят эти ягоды?',
            options: [
                { label: '99 кг', value: '99 кг' },
                { label: '98 кг', value: '98 кг' },
                { label: '50 кг', value: '50 кг' },
                { label: '90 кг', value: '90 кг' }
            ],
            // Сухого вещества было 1 кг (1%). После сушки этот 1 кг составляет 2% (100% - 98%) от новой массы => 1 / 0.02 = 50 кг!
            correctIndex: 2
        }),

        // 12. Комбинаторика связей в сети (полный граф)
        makeChoiceTask({
            id: 'gq_12',
            category: 'graph_combinatorics',
            promptSummary: 'Количество попарных связей между узлами сети',
            prompt: 'В закрытой конференции участвуют <strong>12 человек</strong>. Каждый участник должен провести ровно по одной личной встрече один-на-один с каждым из остальных участников. Сколько всего встреч состоится?',
            options: [
                { label: '144 встречи', value: '144' },
                { label: '132 встречи', value: '132' },
                { label: '66 встреч', value: '66' },
                { label: '60 встреч', value: '60' }
            ],
            // 12 * 11 / 2 = 66
            correctIndex: 2
        }),

        // 13. Средняя скорость на равных участках (гармоническое среднее)
        makeChoiceTask({
            id: 'gq_13',
            category: 'harmonic_mean',
            promptSummary: 'Ловушка среднего арифметического при расчёте средней скорости',
            prompt: 'Автомобиль проехал путь из города А в город Б со скоростью <strong>60 км/ч</strong>, а обратно по той же дороге вернулся со скоростью <strong>40 км/ч</strong>. Чему равна его средняя скорость за весь путь туда и обратно?',
            options: [
                { label: '50 км/ч', value: '50 км/ч' },
                { label: '48 км/ч', value: '48 км/ч' },
                { label: '52 км/ч', value: '52 км/ч' },
                { label: '45 км/ч', value: '45 км/ч' }
            ],
            // 2 * 60 * 40 / (60 + 40) = 4800 / 100 = 48 км/ч
            correctIndex: 1
        }),

        // 14. Оптимизация времени на параллельных ресурсах (задача о сковородке)
        makeChoiceTask({
            id: 'gq_14',
            category: 'resource_scheduling',
            promptSummary: 'Минимальное время при ограниченной пропускной способности',
            prompt: 'На сковородке одновременно помещаются только <strong>2 котлеты</strong>. Чтобы обжарить одну сторону любой котлеты, требуется ровно <strong>1 минута</strong> (каждую котлету нужно обжарить с двух сторон). За какое минимальное время можно полностью приготовить <strong>3 котлеты</strong>?',
            options: [
                { label: '4 минуты', value: '4 минуты' },
                { label: '3 минуты', value: '3 минуты' },
                { label: '6 минут', value: '6 минут' },
                { label: '3.5 минуты', value: '3.5 минуты' }
            ],
            // 1 мин: A1 + B1; 2 мин: A2 + C1; 3 мин: B2 + C2 -> ровно 3 минуты!
            correctIndex: 1
        }),

        // 15. Бинарный поиск и информационная энтропия
        makeChoiceTask({
            id: 'gq_15',
            category: 'information_theory',
            promptSummary: 'Минимальное число вопросов для разделения пространства вариантов',
            prompt: 'Ваш собеседник загадал одно целое число от <strong>1 до 1000</strong> включительно. Вы можете задавать ему любые вопросы, на которые он отвечает строго «Да» или «Нет». Какое минимальное количество вопросов вам потребуется, чтобы <strong>гарантированно</strong> угадать любое загаданное число?',
            options: [
                { label: '10 вопросов', value: '10' },
                { label: '500 вопросов', value: '500' },
                { label: '20 вопросов', value: '20' },
                { label: '16 вопросов', value: '16' }
            ],
            // 2^10 = 1024 >= 1000 -> 10 вопросов бинарного поиска.
            correctIndex: 0
        })
    ];

    window.NeuroModules['module_5'] = {
        id: 'module_5',
        code: 'Домен Gq',
        title: 'Количественно-структурное мышление',
        description: 'Оценка природного чувства числа, пропорций, условных вероятностей, умения находить аномалии в данных и оптимизировать процессы без громоздких вычислений.',
        timerMode: 'Прямой отсчёт (важна защита от импульсивных интуитивных ловушек)',
        rules: 'В модуле <strong>15 задач</strong>. Здесь нет сложных формул — большинство задач проверяют, умеет ли мозг останавливать первый поверхностный ответ и видеть реальную математическую структуру.',
        tasks: tasks
    };
})();
