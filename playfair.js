/**
 * Реализация шифра Плейфера на JavaScript
 * Аналог Playfair.go
 */

class PlayfairCipher {
    constructor() {
        this.alphabet = "ABCDEFGHIJKLMNOPRSTUVWXYZ"; // J объединен с I
    }

    // Подготовка матрицы 5x5 из ключевого слова
    prepareMatrix(keyword) {
        keyword = keyword.toUpperCase().replace(/[^A-Z]/g, '');
        const seen = new Set();
        let cleanedKey = '';
        
        // Убираем повторяющиеся буквы из ключевого слова
        for (const char of keyword) {
            if (!seen.has(char) && this.alphabet.includes(char)) {
                cleanedKey += char;
                seen.add(char);
            }
        }
        
        // Добавляем остальные буквы алфавита
        for (const char of this.alphabet) {
            if (!seen.has(char)) {
                cleanedKey += char;
                seen.add(char);
            }
        }
        
        // Создаем матрицу 5x5
        const matrix = Array(5).fill().map(() => Array(5).fill(''));
        let index = 0;
        
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 5; j++) {
                matrix[i][j] = cleanedKey[index];
                index++;
            }
        }
        
        return matrix;
    }

    // Нахождение позиции символа в матрице
    findPosition(matrix, char) {
        for (let i = 0; i < 5; i++) {
            for (let j = 0; j < 5; j++) {
                if (matrix[i][j] === char) {
                    return { row: i, col: j };
                }
            }
        }
        return { row: -1, col: -1 }; // Не должно происходить
    }

    // Разбиение текста на пары букв
    makePairs(text) {
        // Приводим к верхнему регистру, убираем пробелы и не-буквы
        text = text.toUpperCase().replace(/[^A-Z]/g, '');
        
        // Заменяем J на I (согласно правилу Playfair)
        text = text.replace(/J/g, 'I');
        
        const pairs = [];
        let i = 0;
        
        while (i < text.length) {
            const firstChar = text[i];
            let secondChar;
            
            if (i + 1 < text.length) {
                secondChar = text[i + 1];
                
                // Если две одинаковые буквы подряд, вставляем X
                if (firstChar === secondChar) {
                    secondChar = 'X';
                } else {
                    i++;
                }
            } else {
                // Если нечетное количество букв, добавляем X
                secondChar = 'X';
            }
            
            pairs.push(firstChar + secondChar);
            i++;
        }
        
        return pairs;
    }

    // Шифрование
    encrypt(keyword, text) {
        if (!keyword || !text) {
            return '';
        }
        
        const matrix = this.prepareMatrix(keyword);
        const pairs = this.makePairs(text);
        let result = '';
        
        for (const pair of pairs) {
            const char1 = pair[0];
            const char2 = pair[1];
            
            const pos1 = this.findPosition(matrix, char1);
            const pos2 = this.findPosition(matrix, char2);
            
            // Правила шифрования Playfair
            if (pos1.row === pos2.row) {
                // Одна строка: сдвиг вправо
                result += matrix[pos1.row][(pos1.col + 1) % 5];
                result += matrix[pos2.row][(pos2.col + 1) % 5];
            } else if (pos1.col === pos2.col) {
                // Один столбец: сдвиг вниз
                result += matrix[(pos1.row + 1) % 5][pos1.col];
                result += matrix[(pos2.row + 1) % 5][pos2.col];
            } else {
                // Разные строка и столбец: прямоугольник
                result += matrix[pos1.row][pos2.col];
                result += matrix[pos2.row][pos1.col];
            }
        }
        
        return result;
    }

    // Дешифрование
    decrypt(keyword, text) {
        if (!keyword || !text) {
            return '';
        }
        
        const matrix = this.prepareMatrix(keyword);
        const pairs = this.makePairs(text);
        let result = '';
        
        for (const pair of pairs) {
            const char1 = pair[0];
            const char2 = pair[1];
            
            const pos1 = this.findPosition(matrix, char1);
            const pos2 = this.findPosition(matrix, char2);
            
            // Правила дешифрования Playfair
            if (pos1.row === pos2.row) {
                // Одна строка: сдвиг влево
                result += matrix[pos1.row][(pos1.col + 4) % 5];
                result += matrix[pos2.row][(pos2.col + 4) % 5];
            } else if (pos1.col === pos2.col) {
                // Один столбец: сдвиг вверх
                result += matrix[(pos1.row + 4) % 5][pos1.col];
                result += matrix[(pos2.row + 4) % 5][pos2.col];
            } else {
                // Разные строка и столбец: прямоугольник (тот же алгоритм)
                result += matrix[pos1.row][pos2.col];
                result += matrix[pos2.row][pos1.col];
            }
        }
        
        return result;
    }

    // Генерация HTML для отображения матрицы
    generateMatrixHTML(matrix) {
        let html = '<table class="playfair-matrix">';
        
        for (let i = 0; i < 5; i++) {
            html += '<tr>';
            for (let j = 0; j < 5; j++) {
                const cellClass = (i + j) % 2 === 0 ? 'matrix-cell-even' : 'matrix-cell-odd';
                html += `<td class="${cellClass}">${matrix[i][j]}</td>`;
            }
            html += '</tr>';
        }
        
        html += '</table>';
        return html;
    }

    // Получение матрицы для отображения
    getMatrixForDisplay(keyword) {
        if (!keyword) {
            return this.prepareMatrix('PLAYFAIREXAMPLE');
        }
        return this.prepareMatrix(keyword);
    }

    // Валидация ключевого слова
    validateKeyword(keyword) {
        if (!keyword || keyword.trim() === '') {
            return { valid: false, message: 'Ключевое слово не может быть пустым' };
        }
        
        const cleanKeyword = keyword.toUpperCase().replace(/[^A-Z]/g, '');
        
        if (cleanKeyword.length < 3) {
            return { valid: false, message: 'Ключевое слово должно содержать минимум 3 буквы' };
        }
        
        if (cleanKeyword.includes('J')) {
            return { valid: true, message: 'Буква J будет заменена на I', warning: true };
        }
        
        return { valid: true, message: 'Ключевое слово корректно' };
    }

    // Валидация текста
    validateText(text) {
        if (!text || text.trim() === '') {
            return { valid: false, message: 'Текст не может быть пустым' };
        }
        
        const cleanText = text.toUpperCase().replace(/[^A-Z]/g, '');
        
        if (cleanText.length < 2) {
            return { valid: false, message: 'Текст должен содержать минимум 2 буквы' };
        }
        
        return { valid: true, message: 'Текст корректный' };
    }

    // Форматирование результата (группы по 2 буквы)
    formatResult(text) {
        let formatted = '';
        for (let i = 0; i < text.length; i += 2) {
            if (i > 0) formatted += ' ';
            formatted += text.substr(i, 2);
        }
        return formatted;
    }
}

// Экспорт для браузера
if (typeof window !== 'undefined') {
    window.PlayfairCipher = PlayfairCipher;
}

// Экспорт для Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PlayfairCipher;
}