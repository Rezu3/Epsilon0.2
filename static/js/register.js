// ============================================================
// THE EPSILON — STUDENT REGISTRATION JS (COMPLETE)
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentRegisterForm');

    if (form) {
        form.addEventListener('submit', function(e) {
            // আমরা e.preventDefault() ব্যবহার করবো না
            // ভ্যালিডেশন fail হলে block করব

            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm_password').value;
            const classField = document.getElementById('class');
            const schoolField = document.getElementById('school');

            clearErrors();
            let isValid = true;

            // নাম ভ্যালিডেশন
            if (name.length < 3) {
                showError(document.getElementById('name'), 'Name must be at least 3 characters');
                isValid = false;
            }

            // ক্লাস ভ্যালিডেশন
            if (!classField || !classField.value) {
                showError(classField, 'Please select your Class/Batch');
                isValid = false;
            }

            // স্কুল ভ্যালিডেশন
            if (!schoolField || schoolField.value.trim().length < 2) {
                showError(schoolField, 'Please enter your school/institute name');
                isValid = false;
            }

            // ফোন নম্বর ভ্যালিডেশন - শুধু ১০ ডিজিট
            const phoneRegex = /^[0-9]{10}$/;
            if (!phoneRegex.test(phone.replace(/[^0-9]/g, ''))) {
                showError(document.getElementById('phone'), 'Phone number must be exactly 10 digits');
                isValid = false;
            }

            // পাসওয়ার্ড ভ্যালিডেশন
            if (password.length < 6) {
                showError(document.getElementById('password'), 'Password must be at least 6 characters');
                isValid = false;
            }

            // কনফার্ম পাসওয়ার্ড ম্যাচ
            if (password !== confirmPassword) {
                showError(document.getElementById('confirm_password'), 'Passwords do not match');
                isValid = false;
            }

            // ভ্যালিডেশন ফেইল হলে ফর্ম সাবমিট ব্লক
            if (!isValid) {
                e.preventDefault();
                return;
            }

            // ভ্যালিডেশন পাস হলে ডেটা localStorage-এ সেভ
            const studentData = {
                name: name,
                phone: phone,
                password: password,
                class: classField ? classField.value : '',
                school: schoolField ? schoolField.value.trim() : ''
            };
            localStorage.setItem('studentData', JSON.stringify(studentData));

            // ফর্মটি ব্যাকএন্ডে সাবমিট হতে দিবে
            // ব্যাকএন্ড রেজিস্ট্রেশন করবে এবং redirect করবে
            // → /student_register?registered=success&code=EPS001
        });
    }

    // পেজ লোড হলে চেক করা - রেজিস্ট্রেশন সফল হয়েছে কিনা
    checkRegistrationSuccess();

    // ESC key দিয়ে Terms modal বন্ধ
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeTermsModal();
    });
});


// ============================================================
// রেজিস্ট্রেশন সফল হয়েছে কিনা চেক করা
// ============================================================
function checkRegistrationSuccess() {
    const urlParams = new URLSearchParams(window.location.search);

    // যদি URL-এ registered=success থাকে
    if (urlParams.get('registered') === 'success') {
        const studentData = JSON.parse(localStorage.getItem('studentData'));

        if (!studentData) {
            // localStorage এ data নেই — registration page reload করুন
            window.location.href = '/student_register';
            return;
        }

        // ✅ URL থেকে code নিন (session/cookie issue নেই)
        const codeFromUrl = urlParams.get('code');
        studentData.student_code = codeFromUrl || 'EPS---';

        // ফর্ম লুকানো
        const form = document.getElementById('studentRegisterForm');
        if (form) {
            form.style.display = 'none';
        }

        // Success Board দেখানো
        showSuccessBoard(studentData);

        // localStorage clear (1 sec পর)
        setTimeout(() => {
            localStorage.removeItem('studentData');
        }, 1000);
    }
}


// ============================================================
// Success Board দেখানো
// ============================================================
function showSuccessBoard(studentData) {
    // ✅ Global variable এ save করুন (WhatsApp share এর জন্য)
    // কারণ localStorage 1 sec পর clear হয়ে যাবে
    window._studentDataForShare = studentData;

    const successBoard = document.getElementById('successBoard');

    if (!successBoard) {
        console.error('successBoard element not found in HTML!');
        return;
    }

    // ✅ Student ID
    const code = studentData.student_code || 'EPS---';

    // Set values
    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val || '-';
    };

    setText('sb_student_code', code);
    setText('sb_name', studentData.name);
    setText('sb_phone', studentData.phone);
    setText('sb_password', studentData.password);

    // Show board
    successBoard.style.display = 'block';

    // Copy code to clipboard feature
    const codeSpan = document.getElementById('sb_student_code');
    if (codeSpan) {
        codeSpan.style.cursor = 'pointer';
        codeSpan.title = 'Click to copy';
        codeSpan.onclick = function() {
            navigator.clipboard.writeText(code).then(() => {
                const original = codeSpan.textContent;
                codeSpan.textContent = '✅ Copied!';
                setTimeout(() => { codeSpan.textContent = original; }, 1200);
            }).catch(() => {
                // Fallback for old browsers
                const textArea = document.createElement('textarea');
                textArea.value = code;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);

                const original = codeSpan.textContent;
                codeSpan.textContent = '✅ Copied!';
                setTimeout(() => { codeSpan.textContent = original; }, 1200);
            });
        };
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// ============================================================
// Error দেখানো
// ============================================================
function showError(input, message) {
    if (!input) return;
    input.classList.add('error');
    clearError(input);

    const errorMsg = document.createElement('small');
    errorMsg.className = 'error-message';
    errorMsg.style.cssText = 'display: block; color: #f56565; font-size: 12px; margin-top: 4px;';
    errorMsg.textContent = message;

    input.parentElement.appendChild(errorMsg);
}


// ============================================================
// Error মুছে ফেলা
// ============================================================
function clearError(input) {
    if (!input) return;
    input.classList.remove('error');
    const parent = input.parentElement;
    const errorMsg = parent.querySelector('.error-message');
    if (errorMsg) {
        errorMsg.remove();
    }
}


// ============================================================
// সব Error মুছে ফেলা
// ============================================================
function clearErrors() {
    document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.error-message').forEach(el => el.remove());
}


// ============================================================
// পাসওয়ার্ড টগল
// ============================================================
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const icon = document.querySelector('.toggle-btn i');
    if (!passwordInput || !icon) return;

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}


// ============================================================
// কনফার্ম পাসওয়ার্ড টগল
// ============================================================
function toggleConfirmPassword() {
    const confirmPasswordInput = document.getElementById('confirm_password');
    const icons = document.querySelectorAll('.toggle-btn i');
    const icon = icons[1];
    if (!confirmPasswordInput || !icon) return;

    if (confirmPasswordInput.type === 'password') {
        confirmPasswordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        confirmPasswordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}


// ============================================================
// WhatsApp-এ সেভ করা
// ============================================================
function saveToWhatsApp() {
    // ✅ Global variable থেকে নিন (localStorage clear হলেও কাজ করবে)
    const studentData = window._studentDataForShare || JSON.parse(localStorage.getItem('studentData'));

    if (!studentData) {
        alert('No data found. Please register again.');
        return;
    }

    // ফোন নাম্বার থেকে সব অ-সংখ্যা বাদ দেওয়া
    let phone = studentData.phone.replace(/[^0-9]/g, '');

    // ১০ ডিজিটের নাম্বারে +91 যোগ করা
    if (phone.length === 10) {
        phone = '91' + phone;
    }

    const code = studentData.student_code || 'EPS---';

    const message = `🎓 The Epsilon - Student Registration Successful\n\n` +
        `🆔 Student ID: ${code}\n` +
        `👤 Name: ${studentData.name}\n` +
        `📱 Phone: ${studentData.phone}\n` +
        `🔒 Password: ${studentData.password}\n\n` +
        `📌 Login with Phone OR Student ID\n` +
        `🌐 Login Page: ${window.location.origin}/\n\n` +
        `Thank you for registering!`;

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
}


// ============================================================
// Terms & Conditions Modal
// ============================================================
function openTermsModal() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeTermsModal(e) {
    if (e && e.target !== e.currentTarget) return;
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function acceptTerms() {
    const check = document.getElementById('terms_check');
    if (check) check.checked = true;
    closeTermsModal();
}