const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const axios = require('axios');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Ваши тестовые данные от ЮKassa
const SHOP_ID = '1224152';
const SECRET_KEY = 'test_TQmJq6_24Ty0Z46F7Y6kejxPCZ7VnhHrJ8l8i0VO508';

// Базовая аутентификация для API ЮKassa
const auth = Buffer.from(`${SHOP_ID}:${SECRET_KEY}`).toString('base64');

// Эндпоинт для создания платежа (вход на каток)
app.post('/api/create-payment', async (req, res) => {
    try {
        const { amount, description, returnUrl } = req.body;
        
        // Генерация уникального ключа идемпотентности
        const idempotenceKey = crypto.randomUUID();
        
        // Запрос к API ЮKassa для создания платежа
        const response = await axios.post(
            'https://api.yookassa.ru/v3/payments',
            {
                amount: {
                    value: amount,
                    currency: 'RUB'
                },
                capture: true, // Автоматическое подтверждение платежа
                confirmation: {
                    type: 'redirect',
                    return_url: returnUrl || 'http://localhost:3000/?success=1'
                },
                description: description,
                metadata: {
                    type: 'entry_ticket'
                }
            },
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Idempotence-Key': idempotenceKey,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        // Возвращаем URL для оплаты клиенту
        res.json({
            success: true,
            paymentUrl: response.data.confirmation.confirmation_url,
            paymentId: response.data.id
        });
        
    } catch (error) {
        console.error('Ошибка создания платежа:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: 'Ошибка при создании платежа'
        });
    }
});

// Эндпоинт для создания платежа бронирования
app.post('/api/create-booking-payment', async (req, res) => {
    try {
        const { amount, description, fio, phone, returnUrl } = req.body;
        
        const idempotenceKey = crypto.randomUUID();
        
        const response = await axios.post(
            'https://api.yookassa.ru/v3/payments',
            {
                amount: {
                    value: amount,
                    currency: 'RUB'
                },
                capture: true,
                confirmation: {
                    type: 'redirect',
                    return_url: returnUrl || 'http://localhost:3000/?success=1'
                },
                description: description,
                metadata: {
                    type: 'skates_booking',
                    customer_name: fio,
                    customer_phone: phone
                }
            },
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Idempotence-Key': idempotenceKey,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        res.json({
            success: true,
            paymentUrl: response.data.confirmation.confirmation_url,
            paymentId: response.data.id
        });
        
    } catch (error) {
        console.error('Ошибка создания платежа бронирования:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: 'Ошибка при создании платежа'
        });
    }
});

// Эндпоинт для проверки статуса платежа
app.get('/api/payment-status/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;
        
        const response = await axios.get(
            `https://api.yookassa.ru/v3/payments/${paymentId}`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`
                }
            }
        );
        
        res.json({
            success: true,
            status: response.data.status,
            payment: response.data
        });
        
    } catch (error) {
        console.error('Ошибка получения статуса:', error.response?.data || error.message);
        res.status(500).json({
            success: false,
            error: 'Ошибка при получении статуса платежа'
        });
    }
});

// Webhook для уведомлений от ЮKassa (опционально)
app.post('/api/webhook', async (req, res) => {
    try {
        const event = req.body;
        
        console.log('Получен webhook:', event);
        
        // Обработка разных типов событий
        if (event.event === 'payment.succeeded') {
            // Платеж успешен - обновляем статус в базе данных
            console.log(`Платеж ${event.object.id} успешно завершен`);
            
            // Здесь можно отправить уведомление пользователю
            // или обновить статус заказа
            
        } else if (event.event === 'payment.canceled') {
            console.log(`Платеж ${event.object.id} отменен`);
        }
        
        // Отправляем подтверждение ЮKassa
        res.status(200).json({ success: true });
        
    } catch (error) {
        console.error('Ошибка обработки webhook:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});