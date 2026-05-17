document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const step1Container = document.getElementById('step-1-container');
    const step2Container = document.getElementById('step-2-container');
    const mobileInput = document.getElementById('mobileInput');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const mobileError = document.getElementById('mobileError');
    const displayMobile = document.getElementById('displayMobile');
    
    const otpInputs = document.querySelectorAll('.otp-input');
    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    const otpError = document.getElementById('otpError');
    const changeNumberBtn = document.getElementById('changeNumberBtn');

    // Simulated Valid OTP for testing
    const VALID_OTP = "123456";

    // Step 1: Send OTP Logic
    sendOtpBtn.addEventListener('click', () => {
        const mobileNumber = mobileInput.value.trim();
        
        // Simple Validation: Ensure it's exactly 10 digits
        if (mobileNumber.length >= 10 && /^\d+$/.test(mobileNumber)) {
            mobileError.classList.add('d-none');
            
            // Simulate processing state
            sendOtpBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Sending...';
            sendOtpBtn.disabled = true;

            setTimeout(() => {
                // Reset button state
                sendOtpBtn.innerHTML = 'Send OTP';
                sendOtpBtn.disabled = false;

                // Transition to Step 2
                displayMobile.textContent = mobileNumber;
                step1Container.classList.add('d-none');
                step2Container.classList.remove('d-none');
                
                // Auto-focus first OTP input
                otpInputs[0].focus();
            }, 1000); // 1-second simulated delay
        } else {
            mobileError.classList.remove('d-none');
        }
    });

    // Back button logic to change number
    changeNumberBtn.addEventListener('click', () => {
        step2Container.classList.add('d-none');
        step1Container.classList.remove('d-none');
        // Clear OTP fields on back
        otpInputs.forEach(input => input.value = '');
        otpError.classList.add('d-none');
    });

    // Step 2: Auto-Focus Logic for Circular OTP Inputs
    otpInputs.forEach((input, index) => {
        // Move to next input on typing
        input.addEventListener('input', (e) => {
            // Only allow numbers
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
            
            if (e.target.value !== '') {
                if (index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                } else {
                    // Auto-trigger verification if the last digit is entered
                    verifyOtpBtn.focus();
                }
            }
        });

        // Move to previous input on backspace
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && e.target.value === '') {
                if (index > 0) {
                    otpInputs[index - 1].focus();
                }
            }
        });
    });

    // Step 3: Verification Logic
    verifyOtpBtn.addEventListener('click', () => {
        // Gather the entered OTP
        let enteredOTP = '';
        otpInputs.forEach(input => enteredOTP += input.value);

        if (enteredOTP.length === 6) {
            // Simulate processing state
            verifyOtpBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Verifying...';
            verifyOtpBtn.disabled = true;

            setTimeout(() => {
                if (enteredOTP === VALID_OTP) {
                    otpError.classList.add('d-none');
                    // Success! 
                    verifyOtpBtn.innerHTML = 'Success!';
                    verifyOtpBtn.classList.replace('btn-primary-custom', 'btn-success');
                    
                    // User nu login status browser ma save karo
                    localStorage.setItem("isLoggedIn", "true");
                    
                    // Direct Home.html par redirect karo
                    setTimeout(() => {
                        window.location.href = 'Home.html'; 
                    }, 500);
                } else {
                    // Invalid OTP handling
                    verifyOtpBtn.innerHTML = 'Verify & Login';
                    verifyOtpBtn.disabled = false;
                    otpError.classList.remove('d-none');
                    
                    // Clear inputs and focus first box
                    otpInputs.forEach(input => input.value = '');
                    otpInputs[0].focus();
                }
            }, 1000); // 1-second simulated delay
        } else {
            otpError.textContent = "Please enter all 6 digits.";
            otpError.classList.remove('d-none');
        }
    });
});