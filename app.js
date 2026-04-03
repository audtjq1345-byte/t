document.addEventListener('DOMContentLoaded', () => {
    // === DOM 요소 가져오기 ===
    const mainScreen = document.getElementById('main-screen');
    const gameScreen = document.getElementById('game-screen');
    const danSelectors = document.querySelectorAll('.dan-selector button');
    const backBtn = document.getElementById('back-btn');
    const problemEl = document.getElementById('problem');
    const answerInput = document.getElementById('answer-input');
    const submitBtn = document.getElementById('submit-btn');
    const scoreEl = document.getElementById('score');
    const numBtns = document.querySelectorAll('.num-btn:not(.clear-btn)');
    const clearBtn = document.querySelector('.clear-btn');
    
    // 피드백 관련 DOM
    const feedbackModal = document.getElementById('feedback-modal');
    const feedbackMessage = document.getElementById('feedback-message');
    const feedbackEmoji = document.getElementById('feedback-emoji');

    // 오디오 요소
    const popSound = document.getElementById('pop-sound');
    const successSound = document.getElementById('success-sound');
    const wrongSound = document.getElementById('wrong-sound');

    // 사운드 재생 헬퍼
    function playSound(sound) {
        sound.currentTime = 0;
        sound.play().catch(e => console.log('Audio play ignored (browser policy):', e));
    }

    // === 상태(State) 변수 ===
    let currentDan = null; // 'random' 이거나 2~9 숫자
    let currentProblem = { a: 0, b: 0, ans: 0 };
    let score = 0;

    // === 이벤트 리스너 등록 ===
    
    // 단 선택 (메인 화면에서 단 선택 시 게임 시작)
    danSelectors.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound(popSound);
            currentDan = btn.getAttribute('data-dan');
            startGame();
        });
    });

    // 뒤로 가기 (메인 화면으로)
    backBtn.addEventListener('click', () => {
        playSound(popSound);
        gameScreen.classList.add('hidden');
        mainScreen.classList.remove('hidden');
        document.body.style.background = 'var(--bg-gradient)'; // 배경색 원복
    });

    // 정답 제출 이벤트
    submitBtn.addEventListener('click', checkAnswer);
    answerInput.addEventListener('keypress', (e) => {
        // 혹시 물리 키보드를 사용한다면 엔터키로 제출
        if (e.key === 'Enter') checkAnswer();
    });

    // 가상 숫자 키패드 클릭 이벤트 (아이들을 위해)
    numBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            playSound(popSound);
            // 정답란에 최대 3자리까지만 입력 허용
            if (answerInput.value.length < 3) {
                answerInput.value += btn.textContent;
            }
        });
    });

    // 지우기 버튼
    clearBtn.addEventListener('click', () => {
        playSound(popSound);
        answerInput.value = '';
    });

    // === 게임 로직 함수 ===

    // 게임 시작 시 초기화
    function startGame() {
        score = 0;
        scoreEl.textContent = score;
        mainScreen.classList.add('hidden');
        gameScreen.classList.remove('hidden');
        document.body.style.background = 'var(--bg-gradient-game)'; // 신나는 배경으로 변경
        generateProblem();
    }

    // 구구단 문제 랜덤 생성
    function generateProblem() {
        answerInput.value = '';

        let a;
        if (currentDan === 'random') {
            a = Math.floor(Math.random() * 8) + 2; // 2 ~ 9 랜덤
        } else {
            a = parseInt(currentDan, 10);
        }
        
        let b = Math.floor(Math.random() * 9) + 1; // 1 ~ 9 랜덤
        
        currentProblem.a = a;
        currentProblem.b = b;
        currentProblem.ans = a * b;

        // 문제 텍스트 적용 및 통통 튀는 애니메이션!
        problemEl.textContent = `${a} x ${b} = ?`;
        problemEl.classList.remove('bounce'); // 기존 클래스 제거 후 재적용 위한 트릭
        void problemEl.offsetWidth; // 브라우저 리플로우 강제 생성을 위한 해킹
        problemEl.classList.add('bounce');
    }

    // 정답 확인 로직
    function checkAnswer() {
        const userAnswer = parseInt(answerInput.value, 10);
        
        // 입력이 없으면 애니메이션으로 혼냄
        if (isNaN(userAnswer)) {
            triggerShake();
            return;
        }

        if (userAnswer === currentProblem.ans) {
            // 정답!
            score += 10;
            scoreEl.textContent = score;
            playSound(successSound);
            showFeedback(true);
            fireConfetti();
        } else {
            // 오답!
            playSound(wrongSound);
            // 점수가 음수로는 안내려가게
            score = Math.max(0, score - 5);
            scoreEl.textContent = score;
            triggerShake();
            showFeedback(false);
            answerInput.value = ''; // 한번 틀리면 지워줌
        }
    }

    function triggerShake() {
        const container =  document.querySelector('.problem-container');
        container.classList.remove('shake');
        void container.offsetWidth;
        container.classList.add('shake');
    }

    // 피드백 모달 파티클 (정답/오답)
    function showFeedback(isCorrect) {
        feedbackModal.classList.remove('hidden');
        const content = feedbackModal.querySelector('.modal-content');
        
        // 애니메이션 초기화
        content.classList.remove('bounce');
        void content.offsetWidth;
        content.classList.add('bounce');

        if (isCorrect) {
            feedbackMessage.textContent = "참 잘했어요! 🎉 딩동댕!";
            feedbackMessage.style.color = "#1dd1a1";
            // 여러 동물/칭찬 이모티콘 중 하나 랜덤 출력!
            const emojis = ["🤩", "🦄", "🚀", "🐶", "🌟", "🐬", "💖"];
            feedbackEmoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            content.style.borderColor = "#1dd1a1";
        } else {
            feedbackMessage.textContent = "아쉬워요! 다시 해볼까? 💦";
            feedbackMessage.style.color = "#ff4757";
            const emojis = ["😭", "😓", "🌀", "🤕", "💧", "🤔"];
            feedbackEmoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            content.style.borderColor = "#ff4757";
        }

        // 1.5초 후 팝업 닫고 다음 액션 진행
        setTimeout(() => {
            feedbackModal.classList.add('hidden');
            if (isCorrect) {
                generateProblem(); // 맞추면 다음 문제!
            }
        }, 1500);
    }

    // 환상적인 폭죽 파티클 (canvas-confetti 라이브러리 연동)
    function fireConfetti() {
        if (typeof confetti !== 'undefined') {
            const count = 200;
            const defaults = {
                origin: { y: 0.7 }
            };

            function fire(particleRatio, opts) {
                confetti(Object.assign({}, defaults, opts, {
                    particleCount: Math.floor(count * particleRatio)
                }));
            }

            fire(0.25, { spread: 26, startVelocity: 55 });
            fire(0.2, { spread: 60 });
            fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
            fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
            fire(0.1, { spread: 120, startVelocity: 45 });
        }
    }
});
