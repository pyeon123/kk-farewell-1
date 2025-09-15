const phraseCategories = {
    adjectives: [
        { ko: "다녀오세요.", en: "Please go and come back safely.", rom: "da-nyeon-o-se-yo" },
        { ko: "다녀왔어요.", en: "I'm back.", rom: "da-nyeon-wat-sseo-yo" },
        { ko: "다녀오겠습니다.", en: "I will go and come back.", rom: "da-nyeon-o-get-sseum-ni-da" },
        { ko: "잘 먹겠습니다.", en: "I will eat well.", rom: "jal meok-get-sseum-ni-da" },
        { ko: "잘 먹었습니다.", en: "I have eaten well.", rom: "jal meok-eot-sseum-ni-da" },
        { ko: "잘 다녀와요.", en: "Go and come back well.", rom: "jal da-nyeon-wa-yo" },
        { ko: "다음에 봐요.", en: "See you next time.", rom: "da-eum-e bwa-yo" },
        { ko: "또 봐요.", en: "See you again.", rom: "tto bwa-yo" },
        { ko: "나중에 연락해요.", en: "Let's keep in touch later.", rom: "na-jung-e yeol-lak-hae-yo" },
        { ko: "좋은 꿈 꿔요.", en: "Have a good dream.", rom: "jo-eun kkum kkwo-yo" },
        { ko: "푹 쉬어.", en: "Get a good rest. (informal)", rom: "puk swi-eo" },
        { ko: "오늘 즐거웠어요.", en: "Today was fun.", rom: "o-neul jeul-geo-wot-sseo-yo" },
        { ko: "조심히 들어가세요.", en: "Go home safely.", rom: "jo-sim-hi deul-eo-ga-se-yo" },
        { ko: "잘 다녀왔어요?", en: "Did you have a good trip?", rom: "jal da-nyeon-wat-sseo-yo" },
        { ko: "다음 주에 봐요.", en: "See you next week.", rom: "da-eum ju-e bwa-yo" },
        { ko: "또 연락할게요.", en: "I will contact you again.", rom: "tto yeol-lak-hal-ge-yo" },
        { ko: "건강하세요.", en: "Please stay healthy.", rom: "geon-gang-ha-se-yo" },
        { ko: "조심하세요.", en: "Please be careful.", rom: "jo-sim-ha-se-yo" },
        { ko: "행운을 빌어요.", en: "I wish you good luck.", rom: "haeng-un-eul bil-eo-yo" },
        { ko: "좋은 시간 보내세요.", en: "Have a good time.", rom: "jo-eun si-gan bo-nae-se-yo" },
        { ko: "오늘 고마웠어요.", en: "Thank you for today.", rom: "o-neul go-ma-wot-sseo-yo" },
        { ko: "내일 봐요.", en: "See you tomorrow.", rom: "nae-il bwa-yo" },
        { ko: "먼저 갈게요.", en: "I will go first.", rom: "meon-jeo gal-ge-yo" },
        { ko: "다음에 또 만나요.", en: "Let's meet again next time.", rom: "da-eum-e tto man-na-yo" },
        { ko: "즐거운 하루 되세요.", en: "Have a pleasant day.", rom: "jeul-geo-un ha-ru doe-se-yo" },
        { ko: "좋은 하루 보내요.", en: "Have a good day. (informal)", rom: "jo-eun ha-ru bo-nae-yo" },
        { ko: "주말 잘 보내세요.", en: "Have a good weekend.", rom: "ju-mal jal bo-nae-se-yo" },
        { ko: "곧 만나요.", en: "See you soon.", rom: "got man-na-yo" },
        { ko: "잘 지내세요.", en: "Take care.", rom: "jal ji-nae-se-yo" },
        { ko: "연락 자주 해요.", en: "Let's keep in touch often.", rom: "yeol-lak ja-ju hae-yo" }
    ]
};

let phrases = [];
let shuffledPhrases = [];
let currentPhrase = {};
let buffer = [];

let isSynthReady = false;
let synth = window.speechSynthesis;
let voices = [];
let koreanVoice = null;
let lastUserInteraction = 0;

let recognition = null;
let isRecognizing = false;

// ===== Initialization & Setup =====
function initSpeechSynthesis() {
    if (!synth) {
        console.error("Speech Synthesis API not supported on this browser.");
        return;
    }
    synth.onvoiceschanged = () => {
        voices = synth.getVoices();
        koreanVoice = getKoreanVoice();
        isSynthReady = !!koreanVoice;
        if (!isSynthReady) {
            console.warn("Korean voice not found. Speech functionality may not work.");
        } else {
            console.log("Speech synthesis engine ready.");
        }
    };
    voices = synth.getVoices();
    if (voices.length > 0) {
        synth.onvoiceschanged();
    }
}

function getKoreanVoice() {
    const preferredVoices = ["Google 한국의", "Samsung Korean"];
    for (const name of preferredVoices) {
        const voice = voices.find(v => v.name.includes(name) && v.lang.startsWith("ko"));
        if (voice) return voice;
    }
    const fallbackVoice = voices.find(v => v.lang.startsWith("ko"));
    return fallbackVoice || null;
}

function safeSpeak(text) {
    if (!isSynthReady) {
        console.warn("Speech synthesis engine not ready. Skipping playback.");
        return;
    }
    const now = new Date().getTime();
    if (now - lastUserInteraction > 5000) {
        console.warn("User interaction timed out. Audio might be blocked.");
        return;
    }
    try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "ko-KR";
        if (koreanVoice) u.voice = koreanVoice;
        u.rate = 0.7;
        u.pitch = 1.0;
        u.onend = () => console.log("Speech finished:", text);
        u.onerror = (e) => console.error(`Speech synthesis error:`, e);
        synth.speak(u);
    } catch(e) {
        console.error("Unexpected speech synthesis failure:", e);
    }
}

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        console.warn("Speech Recognition API not supported. Voice input disabled.");
        document.querySelector('button[onclick="startRecognition()"]').style.display = 'none';
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'ko-KR';
    recognition.interimResults = false;

    recognition.onstart = () => {
        isRecognizing = true;
        document.getElementById('message').innerText = "🎤 Speaking...";
        document.getElementById('message').style.color = 'blue';
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim();
        console.log('Recognized:', transcript);
        document.getElementById('input').value = transcript;
        checkAnswer(transcript);
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        document.getElementById('message').innerText = `❌ Recognition failed: ${event.error}`;
        document.getElementById('message').style.color = 'red';
        isRecognizing = false;
    };

    recognition.onend = () => {
        isRecognizing = false;
        if (document.getElementById('message').innerText.includes("Speaking")) {
            document.getElementById('message').innerText = "Recognition ended. Try again.";
        }
    };
}

function startRecognition() {
    lastUserInteraction = new Date().getTime();
    if (isRecognizing) {
        recognition.stop();
        return;
    }
    if (recognition) {
        recognition.start();
    }
}

// ===== Game Logic =====
function startGame(category) {
    phrases = [...phraseCategories[category]];
    shufflePhrases();
    document.getElementById("word").innerText = "Game started!";
    setTimeout(nextWord, 500);
}

function shufflePhrases() {
    shuffledPhrases = [...phrases].sort(() => Math.random() - 0.5);
    updateCounter();
}

function updateCounter(){
    document.getElementById("counter").textContent = `Phrases remaining: ${shuffledPhrases.length}`;
}

function nextWord() {
    lastUserInteraction = new Date().getTime();
    if (!shuffledPhrases.length) {
        document.getElementById("word").innerText = "Category complete! Shuffling...";
        shufflePhrases();
        if (!shuffledPhrases.length) {
            document.getElementById("word").innerText = "No phrases available in this category.";
            document.getElementById("translation").innerText = "";
            document.getElementById("romanization").innerText = "";
            return;
        }
    }

    currentPhrase = shuffledPhrases.pop();
    document.getElementById("word").innerText = currentPhrase.ko;
    document.getElementById("translation").innerText = `(${currentPhrase.en})`;
    document.getElementById("romanization").innerText = currentPhrase.rom || "";
    document.getElementById("input").value = "";
    document.getElementById("message").innerText = "";
    document.getElementById("message").style.color = "";
    buffer = [];
    updateCounter();
    setTimeout(() => safeSpeak(currentPhrase.ko), 120);
}

function checkAnswer(userAnswer) {
    lastUserInteraction = new Date().getTime();
    if (!userAnswer) {
        userAnswer = document.getElementById("input").value.trim();
    }

    const messageEl = document.getElementById("message");
    if (!currentPhrase.ko || !userAnswer) return;

    const cleanString = (str) => {
        return str.replace(/[^\uAC00-\uD7AF\u3131-\u318E\s]/g, '');
    };

    const cleanedUserAnswer = cleanString(userAnswer);
    const cleanedCorrectAnswer = cleanString(currentPhrase.ko);

    if (cleanedUserAnswer === cleanedCorrectAnswer) {
        messageEl.innerText = "✅ Correct!";
        messageEl.style.color = "green";
        safeSpeak(currentPhrase.ko);
        setTimeout(nextWord, 1400);
    } else {
        messageEl.innerText = `❌ Wrong! The correct answer is: ${currentPhrase.ko}`;
        messageEl.style.color = "red";
        safeSpeak("Try again.");
    }
}

function press(key) {
    lastUserInteraction = new Date().getTime();
    buffer.push(key);
    updateInput();
}

function backspace(){
    lastUserInteraction = new Date().getTime();
    buffer.pop();
    updateInput();
}
function space(){
    lastUserInteraction = new Date().getTime();
    buffer.push(" ");
    updateInput();
}
function enter(){
    lastUserInteraction = new Date().getTime();
    checkAnswer();
}
function updateInput(){
    document.getElementById("input").value = Hangul.assemble(buffer);
}
function speakWord(){
    lastUserInteraction = new Date().getTime();
    if (currentPhrase.ko) safeSpeak(currentPhrase.ko);
}

// ===== Keyboard Rendering =====
function renderKeyboard(){
    const consonants = { "ㄱ":"g", "ㄲ":"kk", "ㄴ":"n", "ㄷ":"d", "ㄸ":"tt", "ㄹ":"r/l", "ㅁ":"m", "ㅂ":"b", "ㅃ":"pp", "ㅅ":"s", "ㅆ":"ss", "ㅇ":"ng", "ㅈ":"j", "ㅉ":"jj", "ㅊ":"ch", "ㅋ":"k", "ㅌ":"t", "ㅍ":"p", "ㅎ":"h" };
    const vowels = { "ㅏ":"a", "ㅐ":"ae", "ㅑ":"ya", "ㅒ":"yae", "ㅓ":"eo", "ㅔ":"e", "ㅕ":"yeo", "ㅖ":"ye", "ㅗ":"o", "ㅛ":"yo", "ㅜ":"u", "ㅠ":"yu", "ㅡ":"eu", "ㅣ":"i" };

    const cDiv = document.getElementById("consonants");
    const vDiv = document.getElementById("vowels");

    for (const [ko, rom] of Object.entries(consonants)) {
        const btn = document.createElement("button");
        btn.innerHTML = `<span>${ko}</span><span class="roman">${rom}</span>`;
        btn.onclick = () => press(ko);
        cDiv.appendChild(btn);
    }
    for (const [ko, rom] of Object.entries(vowels)) {
        const btn = document.createElement("button");
        btn.innerHTML = `<span>${ko}</span><span class="roman">${rom}</span>`;
        btn.onclick = () => press(ko);
        vDiv.appendChild(btn);
    }
}

// ===== Initialization =====
window.addEventListener("load", () => {
    initSpeechSynthesis();
    initSpeechRecognition();
    renderKeyboard();
    updateCounter();
});