<template>
  <div>
    <div class="background-animation">
      <div class="shape shape-1"></div>
      <div class="shape shape-2"></div>
      <div class="shape shape-3"></div>
    </div>

    <div id="dynamic-bg-elements">
      <div
        v-for="item in floatingItems"
        :key="item.id"
        class="floating-heart"
        :style="item.style"
      >
        {{ item.symbol }}
      </div>
    </div>

    <div id="app" class="container">
      <section id="view-setup" class="view" :class="{ active: view === 'setup' }">
        <div class="glass-card fade-in">
          <div class="card-header">
            <h1 class="logo-font">Eternally Yours</h1>
            <p class="subtitle">Craft a timeless digital surprise for your beloved.</p>
          </div>

          <form id="setup-form" class="setup-form" @submit.prevent="submitForm">
            <div class="form-group">
              <label for="lover-name">Your Lover's Name</label>
              <input id="lover-name" type="text" v-model="loverName" placeholder="e.g. Olivia" required />
            </div>

            <div class="form-group row-group">
              <div class="half-width">
                <label for="relationship">Relationship</label>
                <select id="relationship" v-model="relationship" required>
                  <option value="" disabled>Select from below...</option>
                  <option>Girlfriend</option>
                  <option>Boyfriend</option>
                  <option>Wife</option>
                  <option>Husband</option>
                  <option>Fiancée</option>
                  <option>Fiancé</option>
                  <option>Partner</option>
                  <option>Soulmate</option>
                  <option>Crush</option>
                  <option>Love of my life</option>
                </select>
              </div>
              <div class="half-width">
                <label for="surprise-time">Surprise Unlock Time</label>
                <input id="surprise-time" type="datetime-local" v-model="surpriseTime" required />
                <small class="hint">The surprise won't open until this exact time.</small>
              </div>
            </div>

            <div class="form-group">
              <label>Choose Your Plan</label>
              <div class="pricing-tiers">
                <label class="tier-card free-tier">
                  <input type="radio" name="plan" value="free" v-model="plan" />
                  <div class="tier-content">
                    <h3>Standard Romance (Free)</h3>
                    <ul>
                      <li>1 Memory Photo</li>
                      <li>Standard Heartfelt Message</li>
                      <li>Basic Reveal Countdown</li>
                      <li>Gentle Floating Hearts</li>
                    </ul>
                  </div>
                </label>
                <label class="tier-card premium-tier">
                  <input type="radio" name="plan" value="premium" v-model="plan" />
                  <div class="tier-content">
                    <div class="badge">Recommended</div>
                    <h3>Eternal Love (Premium)</h3>
                    <ul>
                      <li>Up to 6 Memory Photos (Gallery)</li>
                      <li>Custom Love Letter</li>
                      <li>Intense Floating Elements Animation</li>
                      <li>Immersive Full-Screen Reveal</li>
                      <li>Background Music Option</li>
                    </ul>
                  </div>
                </label>
              </div>
            </div>

            <div class="form-group">
              <label id="upload-label" for="lover-images">Upload Image(s)</label>
              <div class="file-upload-wrapper">
                <input id="lover-images" type="file" accept="image/*" @change="handleFileChange" multiple />
                <div class="upload-ui">
                  <span class="upload-icon">📷</span>
                  <span id="upload-text">{{ uploadText }}</span>
                </div>
              </div>
              <small id="upload-hint" class="hint">{{ uploadHint }}</small>
            </div>

            <div class="form-group">
              <label for="secret-note">Write a Secret Note (Premium Feature)</label>
              <textarea id="secret-note" rows="4" v-model="secretNote" :disabled="!isPremium" placeholder="A special memory, a joke, or a deep confession... Let your heart speak..."></textarea>
            </div>

            <div class="form-group">
              <label for="bg-music">Add Background Music (Premium Feature)</label>
              <select id="bg-music" v-model="bgMusic" :disabled="!isPremium">
                <option value="">No Music</option>
                <option value="romantic1">Romantic Piano</option>
                <option value="romantic2">Soft Strings</option>
                <option value="romantic3">Gentle Guitar</option>
              </select>
              <small class="hint">Music will play automatically when the surprise is revealed (browser may require interaction).</small>
            </div>

            <div v-if="errorMsg" class="error-msg">{{ errorMsg }}</div>

            <button type="submit" class="btn btn-primary pulse-btn">
              <span>Lock & Generate Surprise</span>
            </button>
            <button type="button" v-if="savedConfigLoaded" @click="resetWorkflow" class="btn btn-ghost">Reset Previous Surprise</button>
          </form>
        </div>
      </section>

      <section id="view-locked" class="view" :class="{ hidden: view !== 'locked' }">
        <div class="glass-card text-center slide-up">
          <span class="icon-lock">🔒</span>
          <h2 class="playfair">A Surprise is Waiting...</h2>
          <p class="poppins-light">
            Your <span class="highlight">{{ surpriseConfig.relationship.toLowerCase() }}</span> has prepared something special for you,
            <span class="highlight">{{ surpriseConfig.name }}</span>.
          </p>
          <p class="poppins-light">It will unlock in:</p>

          <div class="countdown-container" id="countdown-timer" :class="{ hidden: unlockReady }">
            <div class="time-box">
              <span>{{ countdown.days }}</span>
              <label>Days</label>
            </div>
            <div class="time-box">
              <span>{{ countdown.hours }}</span>
              <label>Hours</label>
            </div>
            <div class="time-box">
              <span>{{ countdown.minutes }}</span>
              <label>Mins</label>
            </div>
            <div class="time-box">
              <span>{{ countdown.seconds }}</span>
              <label>Secs</label>
            </div>
          </div>

          <div id="unlock-container" class="mt-8" :class="{ hidden: !unlockReady }">
            <p class="ready-text">The time has come!</p>
            <button @click="openSurprise" class="btn btn-primary glow-btn">Reveal Surprise</button>
          </div>
        </div>
      </section>

      <section id="view-surprise" class="view" :class="{ hidden: view !== 'surprise' }">
        <div id="layout-free" class="glass-card text-center slide-up" v-show="surpriseConfig.plan === 'free'">
          <h1 class="logo-font text-gold">For My Dearest {{ surpriseConfig.name }}</h1>
          <div class="free-image-container">
            <img id="free-main-img" :src="surpriseConfig.images[0]" alt="Memory" class="polaroid-img" />
          </div>
          <p class="standard-message">
            You mean the world to me. Every moment with you as my
            <span class="highlight">{{ surpriseConfig.relationship.toLowerCase() }}</span> is a treasure.
            Thank you for being in my life.
          </p>
          <button class="btn btn-ghost mt-8 btn-start-over" @click="resetWorkflow">Create Your Own</button>
        </div>

        <div id="layout-premium" class="premium-layout slide-up" v-show="surpriseConfig.plan === 'premium'">
          <div class="glass-card premium-card">
            <h1 class="logo-font text-gradient">To My Forever
              <span class="s-rel">{{ surpriseConfig.relationship }}</span>,
              <span class="s-name">{{ surpriseConfig.name }}</span>
            </h1>

            <div class="gallery-wrapper">
              <div id="premium-gallery" class="photo-gallery">
                <img v-for="(src, index) in surpriseConfig.images" :key="index" :src="src" class="gallery-img" alt="Memory photo" />
              </div>
            </div>

            <div class="love-letter-container">
              <div id="typewriter-output" class="typewriter-text" v-html="typewriterOutput"></div>
            </div>

            <button class="btn btn-ghost mt-8 btn-start-over" @click="resetWorkflow">Create Your Own</button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue';

const MUSIC_TRACKS = {
  romantic1: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-11624.mp3',
  romantic2: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c8c8a73467.mp3?filename=romantic-strings-11639.mp3',
  romantic3: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_c6b2e0e8b0.mp3?filename=acoustic-guitar-11651.mp3',
};

const view = ref('setup');
const loverName = ref('');
const relationship = ref('');
const surpriseTime = ref('');
const plan = ref('free');
const secretNote = ref('');
const bgMusic = ref('');
const uploadText = ref('Click to choose photos');
const errorMsg = ref('');
const unlockReady = ref(false);
const savedConfigLoaded = ref(false);
const fileList = ref([]);
const floatingItems = ref([]);
const typewriterOutput = ref('');
const audioElement = ref(null);
const countdown = reactive({ days: '00', hours: '00', minutes: '00', seconds: '00' });
const surpriseConfig = reactive({
  id: null,
  name: '',
  relationship: '',
  unlockTime: null,
  plan: 'free',
  secretNote: '',
  bgMusic: null,
  images: [],
});

const isPremium = computed(() => plan.value === 'premium');
const uploadHint = computed(() => {
  return isPremium.value
    ? 'Premium Plan: Upload up to 6 high-quality photos.'
    : 'Free Plan allows strictly 1 photo.';
});

const storageIdKey = 'lovelySurpriseAppId';
let countdownInterval = null;
let typewriterTimer = null;

function clearTimers() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  if (typewriterTimer) {
    clearTimeout(typewriterTimer);
    typewriterTimer = null;
  }

  if (audioElement.value) {
    audioElement.value.pause();
    audioElement.value = null;
  }
}

function resetCountdown() {
  countdown.days = '00';
  countdown.hours = '00';
  countdown.minutes = '00';
  countdown.seconds = '00';
}

function resetWorkflow() {
  clearTimers();
  localStorage.removeItem(storageIdKey);
  view.value = 'setup';
  savedConfigLoaded.value = false;
  errorMsg.value = '';
  loverName.value = '';
  relationship.value = '';
  surpriseTime.value = '';
  plan.value = 'free';
  secretNote.value = '';
  bgMusic.value = '';
  fileList.value = [];
  uploadText.value = 'Click to choose photos';
  unlockReady.value = false;
  floatingItems.value = [];
  typewriterOutput.value = '';
  resetCountdown();
}

function showError(message) {
  errorMsg.value = message;
}

function handleFileChange(event) {
  fileList.value = event.target.files ? Array.from(event.target.files) : [];
  uploadText.value = fileList.value.length > 0 ? `${fileList.value.length} photo(s) selected` : 'Click to choose photos';
}

function updateCountdown(unlockTime) {
  const now = Date.now();
  const distance = unlockTime - now;

  if (distance <= 0) {
    unlockReady.value = true;
    resetCountdown();
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    return;
  }

  unlockReady.value = false;
  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  countdown.days = String(days).padStart(2, '0');
  countdown.hours = String(hours).padStart(2, '0');
  countdown.minutes = String(minutes).padStart(2, '0');
  countdown.seconds = String(seconds).padStart(2, '0');
}

function showLockedView(config) {
  view.value = 'locked';
  savedConfigLoaded.value = true;
  if (config.unlock_time) {
    config.unlockTime = new Date(config.unlock_time).getTime();
  }
  Object.assign(surpriseConfig, config);
  unlockReady.value = false;
  updateCountdown(surpriseConfig.unlockTime);

  if (countdownInterval) {
    clearInterval(countdownInterval);
  }

  countdownInterval = setInterval(() => {
    updateCountdown(surpriseConfig.unlockTime);
  }, 1000);

  if (surpriseConfig.id) {
    localStorage.setItem(storageIdKey, surpriseConfig.id);
  }

  startFloatingElements(surpriseConfig.plan === 'premium' ? 25 : 15, ['✨', '💖', '❤️']);
}

function openSurprise() {
  triggerSurprise(surpriseConfig);
}

function triggerSurprise(config) {
  view.value = 'surprise';
  Object.assign(surpriseConfig, config);
  typewriterOutput.value = '';

  if (config.plan === 'premium') {
    const romanticText = config.secretNote
      ? config.secretNote
      : `My dearest ${config.name},\n\nTime pauses when I look at you. Every heartbeat whispers your name. Thank you for being my incredible ${config.relationship.toLowerCase()}.\n\nForever yours...`;
    runTypewriter(romanticText);
  }

  if (config.plan === 'premium' && config.bgMusic && MUSIC_TRACKS[config.bgMusic]) {
    audioElement.value = new Audio(MUSIC_TRACKS[config.bgMusic]);
    audioElement.value.loop = true;
    audioElement.value.volume = 0.5;
    audioElement.value.play().catch(() => {
      // Browser may block autoplay; user interaction will allow playback later.
    });
  }

  startFloatingElements(config.plan === 'premium' ? 40 : 15, ['❤️', '✨', '🌹', '🦋']);
}

function runTypewriter(text) {
  typewriterOutput.value = '';
  let index = 0;

  function step() {
    if (index >= text.length) {
      return;
    }

    const char = text.charAt(index);
    typewriterOutput.value += char === '\n' ? '<br>' : char;
    index += 1;
    typewriterTimer = setTimeout(step, 60 + Math.random() * 40);
  }

  step();
}

async function processFiles(files, maxFiles) {
  const trimmed = files.slice(0, maxFiles);
  const result = [];

  for (const file of trimmed) {
    const compressed = await compressImage(file);
    result.push(compressed);
  }

  return result;
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const image = new Image();
      image.onload = () => {
        const MAX_SIZE = 800;
        let width = image.width;
        let height = image.height;

        if (width > height && width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        } else if (height > width && height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      image.onerror = reject;
      image.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function startFloatingElements(count, symbols) {
  floatingItems.value = Array.from({ length: count }, (_, index) => {
    const symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const left = Math.random() * 100;
    const top = 100 + Math.random() * 20;
    const size = 15 + Math.random() * 25;
    const duration = 10 + Math.random() * 20;
    const delay = Math.random() * 10;

    return {
      id: `floating-${Date.now()}-${index}`,
      symbol,
      style: `left:${left}vw; top:${top}vh; font-size:${size}px; animation-duration:${duration}s; animation-delay:${delay}s;`,
    };
  });
}

async function submitForm() {
  errorMsg.value = '';

  if (!loverName.value.trim()) {
    showError("Please enter your lover's name.");
    return;
  }

  if (!relationship.value) {
    showError('Please select a relationship.');
    return;
  }

  if (!surpriseTime.value) {
    showError('Please select a valid time for the surprise.');
    return;
  }

  const unlockTime = new Date(surpriseTime.value).getTime();
  const now = Date.now();

  if (unlockTime <= now) {
    showError('The surprise time must be in the future!');
    return;
  }

  if (!fileList.value.length) {
    showError('Please upload at least one photo.');
    return;
  }

  if (plan.value === 'free' && fileList.value.length > 1) {
    showError('Free plan allows only 1 photo. Please upgrade or select only 1 photo.');
    return;
  }

  if (plan.value === 'premium' && fileList.value.length > 6) {
    showError('Premium plan supports up to 6 photos. Please reduce your selection.');
    return;
  }

  try {
    const maxFiles = plan.value === 'premium' ? 6 : 1;
    const images = await processFiles(fileList.value, maxFiles);

    const payload = {
      name: loverName.value.trim(),
      relationship: relationship.value,
      unlock_time: new Date(surpriseTime.value).toISOString(),
      plan: plan.value,
      secret_note: secretNote.value.trim() || null,
      bg_music: bgMusic.value || null,
      images,
    };

    const response = await apiFetch('/api/surprises', 'POST', payload);
    response.unlockTime = new Date(response.unlock_time).getTime();
    showLockedView(response);
  } catch (error) {
    console.error(error);

    if (error?.response?.data?.message) {
      showError(error.response.data.message);
      return;
    }

    if (error.name === 'QuotaExceededError' || error.message === 'QuotaExceeded') {
      showError('Storage limit exceeded! Try fewer photos or smaller image sizes.');
    } else {
      showError('Error processing images. They might be too large. Try fewer photos.');
    }
  }
}

onMounted(async () => {
  const savedId = localStorage.getItem(storageIdKey);

  if (savedId) {
    try {
      const saved = await apiFetch(`/api/surprises/${savedId}`);
      saved.unlockTime = new Date(saved.unlock_time).getTime();
      showLockedView(saved);
    } catch {
      localStorage.removeItem(storageIdKey);
    }
  }
});

onBeforeUnmount(() => {
  clearTimers();
});

watch(plan, (value) => {
  if (value === 'free') {
    secretNote.value = '';
    bgMusic.value = '';
  }
});

async function apiFetch(url, method = 'GET', data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || 'Request failed.';
    const error = new Error(message);
    error.response = { data: errorData, status: response.status };
    throw error;
  }

  return response.json();
}
</script>
