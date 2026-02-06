// LOGOWANIE
const loginForm = document.getElementById('loginForm');
const loginPage = document.getElementById('loginPage');
const mainPanel = document.getElementById('mainPanel');
const logoutBtn = document.getElementById('logoutBtn');

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Prosta walidacja (demo)
    if (username === 'użytkownik' && password === 'hasło123') {
        localStorage.setItem('loggedInUser', username);
        loginPage.classList.remove('active');
        mainPanel.classList.add('active');
        loginForm.reset();
    } else {
        alert('Błędne dane logowania!');
    }
});

logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('loggedInUser');
    mainPanel.classList.remove('active');
    loginPage.classList.add('active');
    document.getElementById('profileForm').reset();
    document.getElementById('photoPreview').innerHTML = '';
});

// NAWIGACJA
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const sectionId = btn.getAttribute('data-section');
        
        navBtns.forEach(b => b.classList.remove('active'));
        sections.forEach(s => s.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(sectionId).classList.add('active');
    });
});

// FORMULARZ PROFILOWY
const profileForm = document.getElementById('profileForm');
const profilePhoto = document.getElementById('profilePhoto');
const photoPreview = document.getElementById('photoPreview');
const savedData = document.getElementById('savedData');

profilePhoto.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            photoPreview.innerHTML = `<img src="${event.target.result}" alt="Zdjęcie profilowe">`;
            localStorage.setItem('profilePhoto', event.target.result);
        };
        reader.readAsDataURL(file);
    }
});

profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const userData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        pesel: document.getElementById('pesel').value,
        address: document.getElementById('address').value,
        phone: document.getElementById('phone').value
    };

    localStorage.setItem('userData', JSON.stringify(userData));
    
    savedData.innerHTML = `
        <h3>✓ Dane zapisane pomyślnie!</h3>
        <p><strong>Imię:</strong> ${userData.firstName}</p>
        <p><strong>Nazwisko:</strong> ${userData.lastName}</p>
        <p><strong>PESEL:</strong> ${userData.pesel}</p>
        <p><strong>Adres:</strong> ${userData.address}</p>
        <p><strong>Telefon:</strong> ${userData.phone}</p>
    `;
    savedData.classList.add('active');
});

// Załaduj dane z localStorage
window.addEventListener('load', () => {
    const savedUserData = localStorage.getItem('userData');
    if (savedUserData) {
        const userData = JSON.parse(savedUserData);
        document.getElementById('firstName').value = userData.firstName;
        document.getElementById('lastName').value = userData.lastName;
        document.getElementById('pesel').value = userData.pesel;
        document.getElementById('address').value = userData.address;
        document.getElementById('phone').value = userData.phone;
    }

    const savedPhoto = localStorage.getItem('profilePhoto');
    if (savedPhoto) {
        photoPreview.innerHTML = `<img src="${savedPhoto}" alt="Zdjęcie profilowe">`;
    }
});

// KOD QR - GENEROWANIE
const generateQrBtn = document.getElementById('generateQrBtn');
const qrCode = document.getElementById('qrCode');
const downloadQrBtn = document.getElementById('downloadQrBtn');

generateQrBtn.addEventListener('click', () => {
    const userData = localStorage.getItem('userData');
    if (!userData) {
        alert('Najpierw uzupełnij swoje dane w sekcji Profil!');
        return;
    }

    qrCode.innerHTML = '';
    
    const qr = new QRCode(qrCode, {
        text: userData,
        width: 300,
        height: 300,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });

    downloadQrBtn.style.display = 'block';
});

downloadQrBtn.addEventListener('click', () => {
    const canvas = qrCode.querySelector('canvas');
    const link = document.createElement('a');
    link.href = canvas.toDataURL();
    link.download = 'moj_kod_qr.png';
    link.click();
});

// SKANER QR
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const startScanBtn = document.getElementById('startScanBtn');
const stopScanBtn = document.getElementById('stopScanBtn');
const scanResult = document.getElementById('scanResult');
let scanning = false;

startScanBtn.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        video.srcObject = stream;
        scanning = true;
        startScanBtn.style.display = 'none';
        stopScanBtn.style.display = 'block';
        scanQR();
    } catch (error) {
        alert('Nie można uzyskać dostępu do kamery: ' + error.message);
    }
});

stopScanBtn.addEventListener('click', () => {
    const stream = video.srcObject;
    const tracks = stream.getTracks();
    tracks.forEach(track => track.stop());
    scanning = false;
    startScanBtn.style.display = 'block';
    stopScanBtn.style.display = 'none';
    scanResult.classList.remove('active');
});

function scanQR() {
    if (!scanning) return;

    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(imageData.data, imageData.width, imageData.height);

    if (code) {
        try {
            const data = JSON.parse(code.data);
            scanResult.innerHTML = `
                <h3>✓ Zeskanowano pomyślnie!</h3>
                <p><strong>Imię:</strong> ${data.firstName}</p>
                <p><strong>Nazwisko:</strong> ${data.lastName}</p>
                <p><strong>PESEL:</strong> ${data.pesel}</p>
                <p><strong>Adres:</strong> ${data.address}</p>
                <p><strong>Telefon:</strong> ${data.phone}</p>
            `;
        } catch {
            scanResult.innerHTML = `<h3>✓ Dane QR:</h3><p>${code.data}</p>`;
        }
        scanResult.classList.add('active');
    }

    requestAnimationFrame(scanQR);
}