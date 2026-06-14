// ==========================================
// script.js - هدية رقمية لشروكتي (النسخة النهائية مع زر الإيقاف)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // ---------- العناصر في HTML ----------
    const startScreen = document.getElementById('start-screen');
    const mainContent = document.getElementById('main-content');
    const threeContainer = document.getElementById('three-container');
    const catImage = document.getElementById('cat-image');
    const passwordInput = document.getElementById('password-input');
    const submitBtn = document.getElementById('password-submit');
    const errorMsg = document.getElementById('password-error');
    const questionPopup = document.getElementById('question-popup');
    const yesBtn = document.getElementById('yes-btn');
    const noBtn = document.getElementById('no-btn');
    const questionMessage = document.getElementById('question-message');
    const storyPopup = document.getElementById('story-popup');
    const storyTextDiv = document.getElementById('story-text');
    const closeStoryBtn = document.getElementById('close-story');
    const stopMusicBtn = document.getElementById('stop-music-btn');

    // ---------- كلمة السر ----------
    const correctPassword = "شروكتي";

    // ---------- متغيرات Three.js ----------
    let threeInitialized = false;
    let scene, camera, renderer, heartParticles, stars, gem, petals;
    let time = 0;
    let songAudio = null;
    let isSongPlaying = false;
    let isMusicStopped = false;   // لتتبع حالة الإيقاف المؤقت
    let raycaster, mouse;
    let questionShown = false;
    let typewriterInterval = null;

    // ---------- نص القصة ----------
    const loveStory = `شروكتي الغلا 🌷
شلونج .... ما تتخيلي قديش افتقدت وجودك وحكينا ورواقك بهالفترة.... ف  حبيت سوي هذا الفكرة اللطيفة من أجلك عندما كنتِ غائبة....صراحه افتقدتلك 
 لشروكتي  لك و ل وروحك والعاب اللهجات الحلوة اللي دخلت قلبي بكل هدوء واحترام 💗
غيابك عن يومي خلاني أتذكر بيت شعر جداً بيشبه مكانتك:
وما غبتِ عن عيني خيالاً وإنّما
مُقامكِ في قلبي أشـدُّ وأعظـمُ
بالنهاية موفقة بدراستك وانشالله تدخلي تخصص الصيدلة يا عيوني 
المهم تعرفي انا معك وجنبك دومااا 
شروكك حمودة`;

    // ---------- وظائف الصوت والقط ----------
    function playMeowSound() {
        const audio = new Audio('meow.mp3');
        audio.play().catch(err => console.log("الصوت لم يعمل:", err));
    }

    function showSadCatAndMeow() {
        playMeowSound();
        catImage.src = 'images/samam_sad.jpg';
        setTimeout(() => {
            catImage.src = 'images/samam.jpg';
        }, 2500);
    }

    // ---------- وظائف Three.js (إنشاء العناصر) ----------
    function createHeartParticleSystem(THREE) {
        const particleCount = 10000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i++) {
            const t = Math.random() * Math.PI * 2;
            const xRaw = 16 * Math.pow(Math.sin(t), 3);
            const yRaw = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t);
            const scale = 0.12;
            const x = xRaw * scale;
            const y = yRaw * scale;
            const z = (Math.random() - 0.5) * 1.4;
            positions[i*3] = x;
            positions[i*3+1] = y;
            positions[i*3+2] = z;
            const colorType = Math.random();
            let r, g, b;
            if (colorType < 0.6) {
                r = 1.0; g = 0.4 + Math.random()*0.3; b = 0.6 + Math.random()*0.3;
            } else if (colorType < 0.8) {
                r = 1.0; g = 0.2; b = 0.4;
            } else {
                r = 1.0; g = 0.8; b = 0.9;
            }
            colors[i*3] = r; colors[i*3+1] = g; colors[i*3+2] = b;
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const material = new THREE.PointsMaterial({
            size: 0.07,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.95
        });
        return new THREE.Points(geometry, material);
    }

    function createGem(THREE) {
        const geometry = new THREE.DodecahedronGeometry(0.4, 0);
        const material = new THREE.MeshStandardMaterial({
            color: 0xff77aa,
            emissive: 0x551133,
            metalness: 0.9,
            roughness: 0.2,
            transparent: true,
            opacity: 0.85
        });
        const gemMesh = new THREE.Mesh(geometry, material);
        gemMesh.position.set(0, 0.15, 0.35);
        return gemMesh;
    }

    function createPetals(THREE) {
        const petalCount = 600;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(petalCount * 3);
        const colors = new Float32Array(petalCount * 3);
        for (let i = 0; i < petalCount; i++) {
            const radius = 1.2 + Math.random() * 1.5;
            const angle = Math.random() * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = (Math.random() - 0.5) * 2.5;
            positions[i*3] = x; positions[i*3+1] = y; positions[i*3+2] = z;
            colors[i*3] = 1.0;
            colors[i*3+1] = 0.5 + Math.random() * 0.4;
            colors[i*3+2] = 0.7 + Math.random() * 0.3;
        }
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        const material = new THREE.PointsMaterial({
            size: 0.05,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.6
        });
        return new THREE.Points(geometry, material);
    }

    function createStars(THREE) {
        const starsGeometry = new THREE.BufferGeometry();
        const starsCount = 2000;
        const starsPositions = new Float32Array(starsCount * 3);
        const starsColors = new Float32Array(starsCount * 3);
        for (let i = 0; i < starsCount; i++) {
            starsPositions[i*3] = (Math.random() - 0.5) * 200;
            starsPositions[i*3+1] = (Math.random() - 0.5) * 100;
            starsPositions[i*3+2] = (Math.random() - 0.5) * 80 - 40;
            const isPink = Math.random() > 0.7;
            if (isPink) {
                starsColors[i*3] = 1.0;
                starsColors[i*3+1] = 0.6;
                starsColors[i*3+2] = 0.8;
            } else {
                starsColors[i*3] = 1.0;
                starsColors[i*3+1] = 1.0;
                starsColors[i*3+2] = 1.0;
            }
        }
        starsGeometry.setAttribute('position', new THREE.BufferAttribute(starsPositions, 3));
        starsGeometry.setAttribute('color', new THREE.BufferAttribute(starsColors, 3));
        const starsMaterial = new THREE.PointsMaterial({
            size: 0.12,
            vertexColors: true,
            transparent: true,
            opacity: 0.8
        });
        return new THREE.Points(starsGeometry, starsMaterial);
    }

    // ---------- تشغيل الموسيقى وإيقافها ----------
    function playSong() {
        if (!songAudio) {
            songAudio = new Audio('amr_diab_song.mp3');
            songAudio.loop = false;
            songAudio.addEventListener('ended', () => {
                isSongPlaying = false;
                stopMusicBtn.style.display = 'none';
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
                isMusicStopped = false;
            });
        }
        if (isSongPlaying) return;
        // إذا كانت الأغنية متوقفة مؤقتاً، نستأنفها
        if (isMusicStopped && songAudio.paused) {
            songAudio.play().then(() => {
                isSongPlaying = true;
                isMusicStopped = false;
                showFloatingMessage("🎵 استئناف الموسيقى 🎵");
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            }).catch(err => console.error(err));
            return;
        }
        songAudio.play().then(() => {
            isSongPlaying = true;
            isMusicStopped = false;
            stopMusicBtn.style.display = 'flex';
            stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            showFloatingMessage("🎵 ♪ الأغنية تعمل الآن ♪ 🎵");
        }).catch(err => {
            console.error("خطأ في الأغنية:", err);
            showFloatingMessage("❌ لم يتم تشغيل الأغنية، تأكد من الملف");
        });
    }

    function stopMusic() {
        if (songAudio && isSongPlaying) {
            songAudio.pause();
            isSongPlaying = false;
            isMusicStopped = true;
            showFloatingMessage("⏸ تم إيقاف الموسيقى مؤقتاً");
            stopMusicBtn.innerHTML = "▶️ تشغيل الموسيقى";
        } else if (songAudio && isMusicStopped && songAudio.paused) {
            // استئناف التشغيل
            songAudio.play().then(() => {
                isSongPlaying = true;
                isMusicStopped = false;
                showFloatingMessage("🎵 استئناف الموسيقى 🎵");
                stopMusicBtn.innerHTML = "🔇 إيقاف الموسيقى";
            }).catch(err => console.error(err));
        }
    }

    function showFloatingMessage(text) {
        let msgDiv = document.getElementById('floating-message');
        if (!msgDiv) {
            msgDiv = document.createElement('div');
            msgDiv.id = 'floating-message';
            document.body.appendChild(msgDiv);
        }
        msgDiv.textContent = text;
        msgDiv.style.display = 'block';
        setTimeout(() => { msgDiv.style.display = 'none'; }, 2500);
    }

    // ---------- نافذة السؤال الجانبية ----------
    function showQuestionPopup() {
        if (questionShown) return;
        questionShown = true;
        questionPopup.style.display = 'flex';
        questionMessage.textContent = '';
        noBtn.style.position = 'relative';
        noBtn.style.top = 'auto';
        noBtn.style.left = 'auto';
    }

    function escapeNoButton() {
        const container = document.querySelector('.buttons-container');
        const btnRect = noBtn.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const maxX = Math.max(0, containerRect.width - btnRect.width);
        const maxY = Math.max(0, containerRect.height - btnRect.height);
        let offsetX = (Math.random() - 0.5) * 100;
        let offsetY = (Math.random() - 0.5) * 80;
        let newLeft = Math.min(Math.max(offsetX, 0), maxX);
        let newTop = Math.min(Math.max(offsetY, 0), maxY);
        noBtn.style.position = 'absolute';
        noBtn.style.left = newLeft + 'px';
        noBtn.style.top = newTop + 'px';
    }

    // ---------- تأثير الآلة الكاتبة ----------
    function typeWriterEffect(text, element, speed = 45) {
        let i = 0;
        element.innerHTML = '';
        if (typewriterInterval) clearInterval(typewriterInterval);
        function type() {
            if (i < text.length) {
                element.innerHTML += text.charAt(i);
                i++;
            } else {
                clearInterval(typewriterInterval);
                typewriterInterval = null;
                const cursor = document.querySelector('.story-cursor');
                if (cursor) cursor.style.opacity = '0';
            }
        }
        typewriterInterval = setInterval(type, speed);
    }

    function showStoryPopup() {
        storyPopup.style.display = 'flex';
        setTimeout(() => {
            typeWriterEffect(loveStory, storyTextDiv, 45);
        }, 100);
    }

    function closeStoryPopup() {
        if (typewriterInterval) clearInterval(typewriterInterval);
        storyPopup.style.display = 'none';
    }

    // ---------- معالجة أزرار السؤال ----------
    function onYes() {
        questionPopup.style.display = 'none';
        showStoryPopup();
    }

    function onNo() {
        escapeNoButton();
    }

    // ---------- تهيئة المشهد ثلاثي الأبعاد ----------
    async function initThree() {
        if (threeInitialized) return;
        threeInitialized = true;
        const THREE = await import('three');
        
        const width = threeContainer.clientWidth;
        const height = threeContainer.clientHeight;
        
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x110022);
        scene.fog = new THREE.FogExp2(0x110022, 0.008);
        
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(0, 1.2, 6);
        
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        threeContainer.appendChild(renderer.domElement);
        
        // الإضاءة
        const ambientLight = new THREE.AmbientLight(0x332244);
        scene.add(ambientLight);
        const mainLight = new THREE.DirectionalLight(0xffaacc, 1.2);
        mainLight.position.set(2, 3, 4);
        scene.add(mainLight);
        const pinkLight = new THREE.PointLight(0xff44aa, 0.9);
        pinkLight.position.set(0, 1.5, 2);
        scene.add(pinkLight);
        const fillLight = new THREE.PointLight(0x88aaff, 0.4);
        fillLight.position.set(1, 1, 2);
        scene.add(fillLight);
        const backLight = new THREE.PointLight(0xff66cc, 0.6);
        backLight.position.set(0, 1, -3);
        scene.add(backLight);
        
        stars = createStars(THREE);
        scene.add(stars);
        heartParticles = createHeartParticleSystem(THREE);
        scene.add(heartParticles);
        gem = createGem(THREE);
        scene.add(gem);
        petals = createPetals(THREE);
        scene.add(petals);
        
        raycaster = new THREE.Raycaster();
        mouse = new THREE.Vector2();
        renderer.domElement.addEventListener('click', onClick, false);
        
        function animate() {
            requestAnimationFrame(animate);
            time += 0.016;
            
            heartParticles.rotation.y = time * 0.15;
            heartParticles.rotation.x = Math.sin(time * 0.2) * 0.05;
            heartParticles.rotation.z = Math.cos(time * 0.3) * 0.03;
            const beat = 0.06 + Math.sin(time * 8) * 0.015;
            heartParticles.material.size = beat;
            
            gem.rotation.y = time * 0.15;
            gem.rotation.x = Math.sin(time * 0.5) * 0.1;
            gem.rotation.z = Math.cos(time * 0.7) * 0.05;
            gem.position.y = 0.15 + Math.sin(time * 4) * 0.02;
            
            petals.rotation.y = time * 0.05;
            petals.rotation.x = Math.sin(time * 0.1) * 0.1;
            
            stars.rotation.y += 0.0003;
            stars.rotation.x += 0.0002;
            
            camera.position.x = Math.sin(time * 0.1) * 0.2;
            camera.position.y = 1.2 + Math.sin(time * 0.4) * 0.05;
            camera.lookAt(0, 0.5, 0);
            
            renderer.render(scene, camera);
        }
        animate();
        
        window.addEventListener('resize', () => {
            const newWidth = threeContainer.clientWidth;
            const newHeight = threeContainer.clientHeight;
            camera.aspect = newWidth / newHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(newWidth, newHeight);
        });
        
        setTimeout(() => {
            showQuestionPopup();
        }, 1500);
    }
    
    // النقر على الجوهرة
    function onClick(event) {
        if (!gem || !camera || !renderer) return;
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(gem, true);
        if (intersects.length > 0) {
            playSong();
            const originalEmissive = gem.material.emissiveIntensity;
            gem.material.emissiveIntensity = 0.8;
            setTimeout(() => { gem.material.emissiveIntensity = originalEmissive; }, 200);
            heartParticles.material.color.setHex(0xff88aa);
            setTimeout(() => { heartParticles.material.color.setHex(0xffffff); }, 300);
        }
    }
    
    // ---------- التحقق من كلمة السر ----------
    function checkPassword() {
        const entered = passwordInput.value.trim();
        if (entered === correctPassword) {
            startScreen.style.display = 'none';
            mainContent.style.display = 'block';
            errorMsg.textContent = '';
            initThree();
        } else {
            errorMsg.textContent = '❌ كلمة سر خاطئة! حاول مرة أخرى.';
            showSadCatAndMeow();
            passwordInput.value = '';
        }
    }
    
    // ---------- ربط الأحداث ----------
    submitBtn.addEventListener('click', checkPassword);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkPassword();
    });
    yesBtn.addEventListener('click', onYes);
    noBtn.addEventListener('click', onNo);
    closeStoryBtn.addEventListener('click', closeStoryPopup);
    stopMusicBtn.addEventListener('click', stopMusic);
});