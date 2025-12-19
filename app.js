/**
 * Логика веб-интерфейса для шифра Плейфера
 */

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация шифра Плейфера
    const playfair = new PlayfairCipher();
    
    // Элементы интерфейса
    const elements = {
        // Поля ввода
        keywordInput: document.getElementById('keyword-input'),
        inputText: document.getElementById('input-text'),
        outputText: document.getElementById('output-text'),
        
        // Чекбоксы
        formatOutput: document.getElementById('format-output'),
        showSteps: document.getElementById('show-steps'),
        
        // Кнопки
        updateMatrixBtn: document.getElementById('update-matrix-btn'),
        exampleBtn: document.getElementById('example-btn'),
        encryptBtn: document.getElementById('encrypt-btn'),
        decryptBtn: document.getElementById('decrypt-btn'),
        clearBtn: document.getElementById('clear-btn'),
        copyOutputBtn: document.getElementById('copy-output-btn'),
        swapBtn: document.getElementById('swap-btn'),
        
        // Валидация
        keywordValidation: document.getElementById('keyword-validation'),
        textValidation: document.getElementById('text-validation'),
        
        // Счетчики
        letterCount: document.getElementById('letter-count'),
        pairCount: document.getElementById('pair-count'),
        resultLength: document.getElementById('result-length'),
        resultPairs: document.getElementById('result-pairs'),
        
        // Контейнеры
        matrixContainer: document.getElementById('matrix-container'),
        resultStats: document.getElementById('result-stats'),
        
        // Статус
        status: document.getElementById('status'),
        
        // Уведомления
        notification: document.getElementById('notification')
    };
    
    // Инициализация
    function init() {
        // Обновление матрицы при загрузке
        updateMatrix();
        
        // Установка обработчиков событий
        setupEventListeners();
        
        // Обновление счетчиков
        updateCounters();
        
        // Валидация полей
        validateFields();
        
        // Показать статус
        showStatus('Готов к работе', 'success');
        
        // Показать уведомление о загрузке
        showNotification('Шифр Плейфера инициализирован!', 'info');
    }
    
    // Настройка обработчиков событий
    function setupEventListeners() {
        // Обновление матрицы при изменении ключевого слова
        elements.keywordInput.addEventListener('input', function() {
            validateKeyword();
            updateMatrix();
        });
        
        // Обновление матрицы по кнопке
        elements.updateMatrixBtn.addEventListener('click', updateMatrix);
        
        // Пример
        elements.exampleBtn.addEventListener('click', function() {
            elements.keywordInput.value = 'PLAYFAIREXAMPLE';
            elements.inputText.value = 'HELLOWORLD';
            updateMatrix();
            updateCounters();
            validateFields();
            showNotification('Загружен пример: ключ "PLAYFAIREXAMPLE", текст "HELLOWORLD"', 'info');
        });
        
        // Обновление счетчиков при вводе текста
        elements.inputText.addEventListener('input', function() {
            updateCounters();
            validateText();
        });
        
        // Шифрование
        elements.encryptBtn.addEventListener('click', function() {
            const keyword = elements.keywordInput.value.trim();
            const text = elements.inputText.value.trim();
            
            const keywordValid = validateKeyword();
            const textValid = validateText();
            
            if (!keywordValid || !textValid) {
                showNotification('Пожалуйста, исправьте ошибки в полях ввода', 'error');
                return;
            }
            
            elements.status.textContent = 'Шифрование...';
            elements.status.style.color = '#f39c12';
            
            setTimeout(() => {
                try {
                    const result = playfair.encrypt(keyword, text);
                    displayResult(result);
                    
                    showStatus('Зашифровано успешно', 'success');
                    showNotification('Текст успешно зашифрован!', 'success');
                    
                } catch (error) {
                    showStatus('Ошибка шифрования', 'error');
                    showNotification(`Ошибка: ${error.message}`, 'error');
                }
            }, 100);
        });
        
        // Дешифрование
        elements.decryptBtn.addEventListener('click', function() {
            const keyword = elements.keywordInput.value.trim();
            const text = elements.inputText.value.trim();
            
            const keywordValid = validateKeyword();
            const textValid = validateText();
            
            if (!keywordValid || !textValid) {
                showNotification('Пожалуйста, исправьте ошибки в полях ввода', 'error');
                return;
            }
            
            elements.status.textContent = 'Дешифрование...';
            elements.status.style.color = '#f39c12';
            
            setTimeout(() => {
                try {
                    const result = playfair.decrypt(keyword, text);
                    displayResult(result);
                    
                    showStatus('Расшифровано успешно', 'success');
                    showNotification('Текст успешно расшифрован!', 'success');
                    
                } catch (error) {
                    showStatus('Ошибка дешифрования', 'error');
                    showNotification(`Ошибка: ${error.message}`, 'error');
                }
            }, 100);
        });
        
        // Очистка
        elements.clearBtn.addEventListener('click', function() {
            elements.inputText.value = '';
            elements.outputText.value = '';
            updateCounters();
            updateResultStats('');
            showStatus('Поля очищены', 'info');
            showNotification('Все поля очищены', 'info');
        });
        
        // Копирование результата
        elements.copyOutputBtn.addEventListener('click', function() {
            if (elements.outputText.value.trim()) {
                copyToClipboard(elements.outputText.value);
                showNotification('Результат скопирован в буфер обмена', 'success');
            } else {
                showNotification('Нет результата для копирования', 'warning');
            }
        });
        
        // Поменять местами (ввод ↔ вывод)
        elements.swapBtn.addEventListener('click', function() {
            const input = elements.inputText.value;
            const output = elements.outputText.value;
            
            if (output.trim()) {
                elements.inputText.value = output;
                elements.outputText.value = input;
                updateCounters();
                showStatus('Тексты поменяны местами', 'info');
                showNotification('Тексты успешно поменяны местами', 'info');
            } else {
                showNotification('Сначала получите результат шифрования/дешифрования', 'warning');
            }
        });
        
        // Форматирование вывода
        elements.formatOutput.addEventListener('change', function() {
            if (elements.outputText.value.trim()) {
                const currentResult = elements.outputText.value.replace(/\s/g, '');
                displayResult(currentResult);
            }
        });
    }
    
    // Обновление отображения матрицы
    function updateMatrix() {
        const keyword = elements.keywordInput.value.trim() || 'PLAYFAIREXAMPLE';
        const matrix = playfair.getMatrixForDisplay(keyword);
        const matrixHTML = playfair.generateMatrixHTML(matrix);
        elements.matrixContainer.innerHTML = matrixHTML;
    }
    
    // Валидация ключевого слова
    function validateKeyword() {
        const keyword = elements.keywordInput.value.trim();
        const validation = playfair.validateKeyword(keyword);
        
        let icon, color, message;
        
        if (!validation.valid) {
            icon = 'fa-times-circle';
            color = '#e74c3c';
            message = validation.message;
            return false;
        } else if (validation.warning) {
            icon = 'fa-exclamation-triangle';
            color = '#f39c12';
            message = validation.message;
        } else {
            icon = 'fa-check-circle';
            color = '#2ecc71';
            message = validation.message;
        }
        
        elements.keywordValidation.innerHTML = `
            <small><i class="fas ${icon}" style="color: ${color}"></i> ${message}</small>
        `;
        
        return true;
    }
    
    // Валидация текста
    function validateText() {
        const text = elements.inputText.value.trim();
        const validation = playfair.validateText(text);
        
        let icon, color, message;
        
        if (!validation.valid) {
            icon = 'fa-times-circle';
            color = '#e74c3c';
            message = validation.message;
            return false;
        } else {
            icon = 'fa-check-circle';
            color = '#2ecc71';
            message = validation.message;
        }
        
        elements.textValidation.innerHTML = `
            <small><i class="fas ${icon}" style="color: ${color}"></i> ${message}</small>
        `;
        
        return true;
    }
    
    // Валидация всех полей
    function validateFields() {
        validateKeyword();
        validateText();
    }
    
    // Обновление счетчиков
    function updateCounters() {
        const text = elements.inputText.value;
        const cleanText = text.toUpperCase().replace(/[^A-Z]/g, '');
        const letterCount = cleanText.length;
        const pairCount = Math.ceil(letterCount / 2);
        
        elements.letterCount.textContent = letterCount;
        elements.pairCount.textContent = pairCount;
        
        // Цвет счетчиков
        if (letterCount === 0) {
            elements.letterCount.style.color = '#7f8c8d';
            elements.pairCount.style.color = '#7f8c8d';
        } else if (letterCount < 10) {
            elements.letterCount.style.color = '#2ecc71';
            elements.pairCount.style.color = '#2ecc71';
        } else if (letterCount < 50) {
            elements.letterCount.style.color = '#f39c12';
            elements.pairCount.style.color = '#f39c12';
        } else {
            elements.letterCount.style.color = '#e74c3c';
            elements.pairCount.style.color = '#e74c3c';
        }
    }
    
    // Отображение результата
    function displayResult(result) {
        let formattedResult = result;
        
        if (elements.formatOutput.checked) {
            formattedResult = playfair.formatResult(result);
        }
        
        elements.outputText.value = formattedResult;
        updateResultStats(result);
    }
    
    // Обновление статистики результата
    function updateResultStats(result) {
        const length = result.length;
        const pairs = Math.ceil(length / 2);
        
        elements.resultLength.textContent = length;
        elements.resultPairs.textContent = pairs;
        
        // Показываем/скрываем статистику
        if (length > 0) {
            elements.resultStats.style.display = 'flex';
        } else {
            elements.resultStats.style.display = 'none';
        }
    }
    
    // Показать статус
    function showStatus(message, type = 'info') {
        elements.status.textContent = message;
        
        switch(type) {
            case 'success':
                elements.status.style.color = '#2ecc71';
                break;
            case 'error':
                elements.status.style.color = '#e74c3c';
                break;
            case 'warning':
                elements.status.style.color = '#f39c12';
                break;
            default:
                elements.status.style.color = '#3498db';
        }
    }
    
    // Копирование в буфер обмена
    function copyToClipboard(text) {
        navigator.clipboard.writeText(text).catch(err => {
            // Резервный метод
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        });
    }
    
    // Показать уведомление
    function showNotification(message, type = 'info') {
        const notification = elements.notification;
        
        // Установка цвета и иконки
        let borderColor = '#3498db';
        let icon = 'ℹ️';
        
        switch(type) {
            case 'success':
                borderColor = '#2ecc71';
                icon = '✅';
                break;
            case 'error':
                borderColor = '#e74c3c';
                icon = '❌';
                break;
            case 'warning':
                borderColor = '#f39c12';
                icon = '⚠️';
                break;
            default:
                borderColor = '#3498db';
                icon = 'ℹ️';
        }
        
        notification.innerHTML = `${icon} ${message}`;
        notification.style.borderLeftColor = borderColor;
        notification.classList.add('show');
        
        // Автоматическое скрытие через 3 секунды
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // Запуск инициализации
    init();
});