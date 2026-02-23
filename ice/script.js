// ========== НАСТРОЙКИ ЮKASSA ==========
const YOOKASSA_CONFIG = {
    shopId: '1224152',
    apiKey: 'test_TQmJq6_24Ty0Z46F7Y6kejxPCZ7VnhHrJ8l8i0VO508'
};

// ========== ГЛОБАЛЬНЫЕ ФУНКЦИИ ==========
function scrollToBooking() {
    const bookingSection = document.getElementById('booking');
    if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// ========== ФОРМАТИРОВАНИЕ ТЕЛЕФОНА ==========
function formatPhone(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 0) {
        value = value.substring(0, 10);
        let formatted = '+7 ';
        if (value.length > 0) {
            formatted += '(' + value.substring(0, 3);
        }
        if (value.length >= 4) {
            formatted += ') ' + value.substring(3, 6);
        }
        if (value.length >= 7) {
            formatted += '-' + value.substring(6, 8);
        }
        if (value.length >= 9) {
            formatted += '-' + value.substring(8, 10);
        }
        input.value = formatted;
    }
}

// ========== ФОРМАТИРОВАНИЕ КАРТЫ ==========
function formatCardNumber(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 0) {
        value = value.substring(0, 16);
        let formatted = '';
        for (let i = 0; i < value.length; i++) {
            if (i > 0 && i % 4 === 0) {
                formatted += ' ';
            }
            formatted += value[i];
        }
        input.value = formatted;
    }
}

function formatExpiry(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 0) {
        value = value.substring(0, 4);
        if (value.length > 2) {
            value = value.substring(0, 2) + '/' + value.substring(2);
        }
        input.value = value;
    }
}

document.addEventListener('DOMContentLoaded', function() {
 
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            formatPhone(this);
        });
    }
    

    const cardNumber = document.getElementById('cardNumber');
    if (cardNumber) {
        cardNumber.addEventListener('input', function() {
            formatCardNumber(this);
        });
    }
    
    const cardExpiry = document.getElementById('cardExpiry');
    if (cardExpiry) {
        cardExpiry.addEventListener('input', function() {
            formatExpiry(this);
        });
    }
    
   
    const needSkates = document.getElementById('needSkates');
    const skatesDetails = document.getElementById('skatesDetails');
    
    if (needSkates && skatesDetails) {
        needSkates.addEventListener('change', function() {
            skatesDetails.style.display = this.checked ? 'block' : 'none';
        });
    }
    

    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.nav');
    
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', function() {
            nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
        });
    }
    
 
    if (window.location.pathname.includes('success.html')) {
        loadSuccessData();
    }
});


const bookingForm = document.getElementById('bookingForm');
if (bookingForm) {
    bookingForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const fio = document.getElementById('fio').value;
        const phone = document.getElementById('phone').value;
        const hours = document.getElementById('hours').value;
        const needSkates = document.getElementById('needSkates')?.checked || false;
        
        if (!fio || !phone) {
            alert('Пожалуйста, заполните ФИО и телефон');
            return;
        }
        
        const amount = hours * 150;
        
 
        const submitBtn = document.getElementById('bookingSubmitBtn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Перенаправление...';
        submitBtn.disabled = true;
        
        try {
           
            const paymentData = {
                amount: {
                    value: amount.toFixed(2),
                    currency: 'RUB'
                },
                description: `Бронирование коньков на ${hours}ч - ${fio}`,
                metadata: {
                    type: 'booking',
                    fio: fio,
                    phone: phone,
                    hours: hours,
                    needSkates: needSkates
                }
            };
            
            console.log('Данные для оплаты:', paymentData);
            
            localStorage.setItem('bookingData', JSON.stringify({
                orderNumber: 'ICE-' + Date.now(),
                amount: amount,
                date: new Date().toLocaleDateString(),
                fio: fio,
                hours: hours
            }));
            
          
            window.location.href = 'payment.html';
            
        } catch (error) {
            console.error('Ошибка:', error);
            alert('Произошла ошибка. Пожалуйста, попробуйте позже.');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}


function showPaymentMethod(method) {
 
    document.querySelectorAll('.payment-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
   
    document.querySelectorAll('.payment-method').forEach(m => {
        m.classList.remove('active');
    });
    document.getElementById(`payment-${method}`).classList.add('active');
}

async function processCardPayment(e) {
    e.preventDefault();
    
    const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const expiry = document.getElementById('cardExpiry').value;
    const cvc = document.getElementById('cardCvc').value;
    
    if (cardNumber.length < 16 || !expiry || cvc.length < 3) {
        alert('Пожалуйста, заполните все поля карты корректно');
        return;
    }
    

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Обработка...';
    submitBtn.disabled = true;
    
    try {
      
        await new Promise(resolve => setTimeout(resolve, 2000));
        
       
        localStorage.setItem('paymentData', JSON.stringify({
            orderNumber: 'ICE-' + Date.now(),
            amount: '300',
            date: new Date().toLocaleDateString(),
            method: 'card'
        }));
        
   
        window.location.href = 'success.html';
        
    } catch (error) {
        console.error('Ошибка:', error);
        alert('Ошибка при оплате. Попробуйте снова.');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function processSbpPayment() {
    alert('В тестовом режиме оплата через СБП не доступна. Используйте оплату картой.');
}

function processYooPayment(method) {
    alert('В тестовом режиме оплата через ЮMoney не доступна. Используйте оплату картой.');
}


function loadSuccessData() {
   
    const bookingData = JSON.parse(localStorage.getItem('bookingData') || '{}');
    const paymentData = JSON.parse(localStorage.getItem('paymentData') || '{}');
    
   
    const orderNumber = document.getElementById('orderNumber');
    const orderAmount = document.getElementById('orderAmount');
    const orderDate = document.getElementById('orderDate');
    
    if (orderNumber) {
        orderNumber.textContent = bookingData.orderNumber || paymentData.orderNumber || 'ICE-2024-0001';
    }
    
    if (orderAmount) {
        orderAmount.textContent = (bookingData.amount || paymentData.amount || '300') + ' ₽';
    }
    
    if (orderDate) {
        orderDate.textContent = bookingData.date || paymentData.date || new Date().toLocaleDateString();
    }
    
}

window.addEventListener('load', function() {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (urlParams.get('success') === '1') {
        alert('✅ Оплата прошла успешно!');
    }
    
    if (urlParams.get('booking_success') === '1') {
        alert('✅ Бронирование успешно оплачено!');
    }
});