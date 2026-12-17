document.querySelectorAll('section[data-component-id="auth-form"] button').forEach(b => b.addEventListener('click', () => {
sessionStorage.setItem('huna_otp_expires', String(Date.now()+120000));
location.href='../../pages/05-authentication/email-otp.html';
}));
