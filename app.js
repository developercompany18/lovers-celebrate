document.addEventListener('DOMContentLoaded', () => {

    const DOM = {
        setupView: document.getElementById('view-setup'),
        lockedView: document.getElementById('view-locked'),
        surpriseView: document.getElementById('view-surprise'),
        
        form: document.getElementById('setup-form'),
        planRadios: document.querySelectorAll('input[name="plan"]'),
        uploadInput: document.getElementById('lover-images'),
        uploadText: document.getElementById('upload-text'),
        uploadHint: document.getElementById('upload-hint'),
        secretNote: document.getElementById('secret-note'),
        bgMusic: document.getElementById('bg-music'),
        errorMsg: document.getElementById('setup-error'),
        btnReset: document.getElementById('btn-reset-cache'),
        
        // Locked View
        lockedRel: document.getElementById('locked-relationship'),
        lockedName: document.getElementById('locked-name'),
        cdDays: document.getElementById('cd-days'),
        cdHours: document.getElementById('cd-hours'),
        cdMins: document.getElementById('cd-minutes'),
        cdSecs: document.getElementById('cd-seconds'),
        unlockContainer: document.getElementById('unlock-container'),
        countdownTimer: document.getElementById('countdown-timer'),
        btnOpenSurprise: document.getElementById('btn-open-surprise'),
        
        // Surprise View
        layoutFree: document.getElementById('layout-free'),
        layoutPremium: document.getElementById('layout-premium'),
        freeImg: document.getElementById('free-main-img'),
        premiumGallery: document.getElementById('premium-gallery'),
        typewriter: document.getElementById('typewriter-output'),
        
        sNames: document.querySelectorAll('.s-name'),
        sRels: document.querySelectorAll('.s-rel'),
        startOverBtns: document.querySelectorAll('.btn-start-over')
    };

    let countdownInterval = null;
    let audioElement = null;
    
    // Romantic background music URLs (using free royalty-free sources)
    const MUSIC_TRACKS = {
        romantic1: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-11624.mp3',
        romantic2: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=romantic-strings-11639.mp3',
        romantic3: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_c6b2e0e8b0.mp3?filename=acoustic-guitar-11651.mp3'
    };

    // ----- INITIALIZATION -----

    // Check for existing setup
    const savedData = loadConfig();
    if (savedData) {
        showLockedView(savedData);
        DOM.btnReset.classList.remove('hidden');
    }

    // Toggle Premium inputs
    DOM.planRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            const isPremium = e.target.value === 'premium';
            DOM.secretNote.disabled = !isPremium;
            DOM.bgMusic.disabled = !isPremium;
            DOM.uploadHint.innerText = isPremium ? 
                'Premium Plan: Upload up to 6 high-quality photos.' : 
                'Free Plan allows strictly 1 photo.';
        });
    });

    // Update upload UI text when files selected
    DOM.uploadInput.addEventListener('change', (e) => {
        const fileCount = e.target.files.length;
        if (fileCount > 0) {
            DOM.uploadText.innerText = `${fileCount} photo(s) selected`;
        } else {
            DOM.uploadText.innerText = 'Click to choose photos';
        }
    });

    // Reset workflow
    DOM.btnReset.addEventListener('click', clearConfigAndShowSetup);
    DOM.startOverBtns.forEach(btn => btn.addEventListener('click', clearConfigAndShowSetup));

    // Form Submission
    DOM.form.addEventListener('submit', async (e) => {
        e.preventDefault();
        DOM.errorMsg.classList.add('hidden');
        DOM.errorMsg.innerText = '';

        const name = document.getElementById('lover-name').value.trim();
        const rel = document.getElementById('relationship').value;
        const timeStr = document.getElementById('surprise-time').value;
        const plan = document.querySelector('input[name="plan"]:checked').value;
        const note = DOM.secretNote.value.trim();
        const musicChoice = DOM.bgMusic.value;
        const files = DOM.uploadInput.files;

        // Validations
        if (!name) {
            showError("Please enter your lover's name.");
            return;
        }

        if (!rel) {
            showError("Please select a relationship.");
            return;
        }

        if (!timeStr) {
            showError("Please select a valid time for the surprise.");
            return;
        }
        
        const lockTime = new Date(timeStr).getTime();
        const now = new Date().getTime();
        if (lockTime <= now) {
            showError("The surprise time must be in the future!");
            return;
        }

        if (files.length === 0) {
            showError("Please upload at least one photo.");
            return;
        }

        if (plan === 'free' && files.length > 1) {
            showError("Free plan allows only 1 photo. Please upgrade or select only 1 photo.");
            return;
        }

        if (plan === 'premium' && files.length > 6) {
            showError("Premium plan supports up to 6 photos. Please reduce your selection.");
            return;
        }

        try {
            // Process images
            const btn = e.target.querySelector('button[type="submit"]');
            btn.innerHTML = '<span>Processing Photos...</span>';
            btn.disabled = true;

            const base64Images = await processFiles(files, plan === 'premium' ? 6 : 1);
            
            const config = {
                id: Date.now(),
                name,
                relationship: rel,
                unlockTime: lockTime,
                plan,
                secretNote: note,
                bgMusic: musicChoice || null,
                images: base64Images
            };

            saveConfig(config);
            
            // Success
            btn.innerHTML = '<span>Lock & Generate Surprise</span>';
            btn.disabled = false;
            
            showLockedView(config);

        } catch (err) {
            console.error(err);
            if (err.message === 'QuotaExceeded' || err.name === 'QuotaExceededError') {
                showError("Storage limit exceeded! Try fewer photos or smaller image sizes.");
            } else {
                showError("Error processing images. They might be too large. Try fewer photos.");
            }
            e.target.querySelector('button[type="submit"]').disabled = false;
            e.target.querySelector('button[type="submit"]').innerHTML = '<span>Lock & Generate Surprise</span>';
        }
    });

    // Reveal Button
    DOM.btnOpenSurprise.addEventListener('click', () => {
        const data = loadConfig();
        if (data) {
            triggerSurprise(data);
        }
    });

    // ----- CORE FUNCTIONS -----

    function showError(msg) {
        DOM.errorMsg.innerText = msg;
        DOM.errorMsg.classList.remove('hidden');
    }

    function saveConfig(data) {
        try {
            localStorage.setItem('lovelySurpriseApp', JSON.stringify(data));
        } catch (e) {
            throw new Error("QuotaExceeded");
        }
    }

    function loadConfig() {
        const raw = localStorage.getItem('lovelySurpriseApp');
        if (!raw) return null;
        try {
            return JSON.parse(raw);
        } catch (e) {
            // Corrupted data, clear it
            localStorage.removeItem('lovelySurpriseApp');
            return null;
        }
    }

    function clearConfigAndShowSetup() {
        localStorage.removeItem('lovelySurpriseApp');
        if (countdownInterval) clearInterval(countdownInterval);
        if (audioElement) {
            audioElement.pause();
            audioElement = null;
        }
        
        // Reset specific UI
        DOM.form.reset();
        DOM.uploadText.innerText = 'Click to choose photos';
        DOM.secretNote.disabled = true;
        DOM.bgMusic.disabled = true;
        document.getElementById('dynamic-bg-elements').innerHTML = ''; // Cancel hearts
        
        DOM.lockedView.classList.add('hidden');
        DOM.surpriseView.classList.add('hidden');
        DOM.setupView.classList.remove('hidden');
    }

    function showLockedView(config) {
        DOM.setupView.classList.add('hidden');
        DOM.lockedView.classList.remove('hidden');

        DOM.lockedRel.innerText = config.relationship.toLowerCase();
        DOM.lockedName.innerText = config.name;

        // Init countdown
        if (countdownInterval) clearInterval(countdownInterval);
        
        const updateCountdown = () => {
            const now = new Date().getTime();
            const distance = config.unlockTime - now;

            if (distance <= 0) {
                clearInterval(countdownInterval);
                DOM.countdownTimer.classList.add('hidden');
                DOM.unlockContainer.classList.remove('hidden');
            } else {
                DOM.countdownTimer.classList.remove('hidden');
                DOM.unlockContainer.classList.add('hidden');

                const d = Math.floor(distance / (1000 * 60 * 60 * 24));
                const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((distance % (1000 * 60)) / 1000);

                DOM.cdDays.innerText = d.toString().padStart(2, '0');
                DOM.cdHours.innerText = h.toString().padStart(2, '0');
                DOM.cdMins.innerText = m.toString().padStart(2, '0');
                DOM.cdSecs.innerText = s.toString().padStart(2, '0');
            }
        };

        updateCountdown(); // Run once immediately
        countdownInterval = setInterval(updateCountdown, 1000);
    }

    function triggerSurprise(config) {
        DOM.lockedView.classList.add('hidden');
        DOM.surpriseView.classList.remove('hidden');

        // Populate global textual elements
        DOM.sNames.forEach(el => el.innerText = config.name);
        DOM.sRels.forEach(el => el.innerText = config.relationship.toLowerCase());

        // Setup background music if premium and selected
        if (config.plan === 'premium' && config.bgMusic && MUSIC_TRACKS[config.bgMusic]) {
            audioElement = new Audio(MUSIC_TRACKS[config.bgMusic]);
            audioElement.loop = true;
            audioElement.volume = 0.5;
            // Try to play, but browsers may block autoplay without interaction
            audioElement.play().catch(e => {
                console.log('Autoplay blocked by browser, user needs to interact first');
            });
        }

        if (config.plan === 'free') {
            DOM.layoutFree.classList.remove('hidden');
            DOM.layoutPremium.classList.add('hidden');
            
            if (config.images.length > 0) {
                DOM.freeImg.src = config.images[0];
            }
            
            // Simple generic effect
            startFloatingElements(15, ['✨', '💖']);
            
        } else {
            // Premium View
            DOM.layoutFree.classList.add('hidden');
            DOM.layoutPremium.classList.remove('hidden');
            
            // Generate gallery
            DOM.premiumGallery.innerHTML = '';
            config.images.forEach(imgSrc => {
                const img = document.createElement('img');
                img.src = imgSrc;
                img.className = 'gallery-img';
                img.alt = 'Memory photo';
                DOM.premiumGallery.appendChild(img);
            });

            // Start intense romantic effects
            startFloatingElements(40, ['❤️', '✨', '🌹', '🦋']);

            // Run Typewriter letter
            const defaultLetter = `My dearest ${config.name},\n\nTime pauses when I look at you. Every heartbeat whispers your name. Thank you for being my incredible ${config.relationship.toLowerCase()}.\n\nForever yours...`;
            const romanticText = config.secretNote ? config.secretNote : defaultLetter;
            
            DOM.typewriter.innerHTML = '';
            typeWriterEffect(DOM.typewriter, romanticText, 60);
        }
    }

    // ----- UTILS & EFFECTS -----

    // Resize image client-side to save localStorage quota
    function processFiles(files, maxFiles) {
        return new Promise((resolve, reject) => {
            const result = [];
            const filesArray = Array.from(files).slice(0, maxFiles);
            
            if (filesArray.length === 0) resolve(result);

            let processed = 0;
            filesArray.forEach(file => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = (e) => {
                    const img = new Image();
                    img.src = e.target.result;
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');
                        
                        // Max dimension 800px to ensure it fits in localStorage
                        const MAX_SIZE = 800;
                        let w = img.width;
                        let h = img.height;
                        
                        if (w > h && w > MAX_SIZE) {
                            h *= MAX_SIZE / w;
                            w = MAX_SIZE;
                        } else if (h > w && h > MAX_SIZE) {
                            w *= MAX_SIZE / h;
                            h = MAX_SIZE;
                        }

                        canvas.width = w;
                        canvas.height = h;
                        ctx.drawImage(img, 0, 0, w, h);
                        
                        // Compress strongly
                        const webp = canvas.toDataURL('image/jpeg', 0.6);
                        result.push(webp);
                        
                        processed++;
                        if (processed === filesArray.length) {
                            resolve(result);
                        }
                    };
                };
                reader.onerror = error => reject(error);
            });
        });
    }

    function typeWriterEffect(element, text, speed) {
        let i = 0;
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i) === '\n' ? '<br>' : text.charAt(i);
                i++;
                setTimeout(type, speed + (Math.random() * 40)); // slight randomization
            }
        }
        type();
    }

    function startFloatingElements(count, shapes) {
        const container = document.getElementById('dynamic-bg-elements');
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const el = document.createElement('div');
            el.className = 'floating-heart';
            el.innerText = shapes[Math.floor(Math.random() * shapes.length)];
            
            // Random styling
            const startPosX = Math.random() * 100; // vw
            const startPosY = 100 + Math.random() * 20; // drop below bottom
            const duration = 10 + Math.random() * 20; // seconds
            const delay = Math.random() * 10;
            const size = 15 + Math.random() * 25; // px

            el.style.left = startPosX + 'vw';
            el.style.top = startPosY + 'vh';
            el.style.fontSize = size + 'px';
            el.style.animationDuration = duration + 's';
            el.style.animationDelay = delay + 's';
            
            container.appendChild(el);
        }
    }

});
