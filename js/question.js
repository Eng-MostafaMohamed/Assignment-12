export default class Question {

  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;

    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;

    this.question = this.questionData.question;
    this.correctAnswer = this.questionData.correct_answer;
    this.category = this.questionData.category;

    this.wrongAnswers = [];
    for (let i = 0; i < this.questionData.incorrect_answers.length; i++) {
      this.wrongAnswers.push(this.questionData.incorrect_answers[i]);
    }

    this.allAnswers = this.shuffleAnswers();

    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
    this.keyboardHandler = null;

    this.displayQuestion();
  }

  shuffleAnswers() {
    const answers = [...this.wrongAnswers, this.correctAnswer];
    return answers.sort(() => Math.random() - 0.5);
  }

  getProgress() {
    const progress = ((this.index + 1) / this.quiz.numberOfQuestions) * 100;
    return Math.round(progress);
  }

  displayQuestion() {
    let answersHTML = '';
    for (let i = 0; i < this.allAnswers.length; i++) {
      const answer = this.allAnswers[i];
      answersHTML += `
        <button class="answer-btn" data-answer="${answer}">
          <span class="answer-key">${i + 1}</span>
          <span class="answer-text">${answer}</span>
        </button>
      `;
    }

    const html = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">Question ${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span class="category-text"></span>
          </div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}">
            <i class="fa-solid fa-face-smile"></i>
            <span>${this.quiz.difficulty}</span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">${this.timeRemaining}</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
        </div>

        <h2 class="question-text"></h2>

        <div class="answers-grid">
          ${answersHTML}
        </div>

        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-4 to select
        </p>

        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.quiz.score}</div>
          </div>
        </div>
      </div>
    `;

    this.container.innerHTML = html;

    const questionElement = this.container.querySelector('.question-text');
    if (questionElement) {
      questionElement.innerHTML = this.question;
    }

    const categoryElement = this.container.querySelector('.category-text');
    if (categoryElement) {
      categoryElement.innerHTML = this.category;
    }

    this.addEventListeners();
    this.startTimer();
  }

  addEventListeners() {
    const buttons = document.querySelectorAll('.answer-btn');

    for (let i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', () => {
        this.checkAnswer(buttons[i]);
      });
    }

    this.keyboardHandler = (event) => {
      const validKeys = ['1', '2', '3', '4'];
      const keyIndex = validKeys.indexOf(event.key);

      if (keyIndex !== -1 && buttons[keyIndex]) {
        this.checkAnswer(buttons[keyIndex]);
      }
    };

    document.addEventListener('keydown', this.keyboardHandler);
  }

  removeEventListeners() {
    if (this.keyboardHandler) {
      document.removeEventListener('keydown', this.keyboardHandler);
      this.keyboardHandler = null;
    }
  }

  startTimer() {
    const timerValue = this.container.querySelector('.timer-value');
    const timerBadge = this.container.querySelector('.stat-badge.timer');

    this.timerInterval = setInterval(() => {
      this.timeRemaining--;

      if (timerValue) {
        timerValue.textContent = this.timeRemaining;
      }

      if (this.timeRemaining <= 5 && timerBadge) {
        timerBadge.classList.add('warning');
      }

      if (this.timeRemaining <= 0) {
        this.stopTimer();
        this.handleTimeUp();
      }
    }, 1000);
  }

  stopTimer() {
    clearInterval(this.timerInterval);
  }

  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();

    const buttons = document.querySelectorAll('.answer-btn');
    for (let i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.answer === this.correctAnswer) {
        buttons[i].classList.add('correct');
      }
      buttons[i].classList.add('disabled');
    }

    const questionCard = this.container.querySelector('.question-card');
    if (questionCard) {
      const timeUpMessage = document.createElement('div');
      timeUpMessage.className = 'time-up-message';
      timeUpMessage.innerHTML = '<i class="fa-solid fa-clock"></i> TIME\'S UP!';
      questionCard.appendChild(timeUpMessage);
    }

    this.playWrongSound();
    this.animateQuestion(1500);
  }

  checkAnswer(choiceElement) {
    if (this.answered) {
      return;
    }

    this.answered = true;
    this.stopTimer();
    this.removeEventListeners();

    const selectedAnswer = choiceElement.dataset.answer;

    if (selectedAnswer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add('correct');
      this.quiz.incrementScore();
      this.playCorrectSound();
    } else {
      choiceElement.classList.add('wrong');
      this.highlightCorrectAnswer();
      this.playWrongSound();
    }

    const buttons = document.querySelectorAll('.answer-btn');
    for (let i = 0; i < buttons.length; i++) {
      if (buttons[i] !== choiceElement) {
        buttons[i].classList.add('disabled');
      }
    }

    this.animateQuestion(1500);
  }

  playCorrectSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch (e) {}
  }

  playWrongSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.connect(ctx.destination);
      osc.frequency.value = 200;
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  }

  highlightCorrectAnswer() {
    const buttons = document.querySelectorAll('.answer-btn');
    for (let i = 0; i < buttons.length; i++) {
      if (buttons[i].dataset.answer === this.correctAnswer) {
        buttons[i].classList.add('correct-reveal');
      }
    }
  }

  getNextQuestion() {
    const hasMore = this.quiz.nextQuestion();

    if (hasMore) {
      new Question(this.quiz, this.container, this.onQuizEnd);
    } else {
      this.container.innerHTML = this.quiz.endQuiz();

      const restartBtn = this.container.querySelector('.btn-restart');
      if (restartBtn) {
        restartBtn.addEventListener('click', this.onQuizEnd);
      }
    }
  }

  animateQuestion(duration) {
    setTimeout(() => {
      const questionCard = this.container.querySelector('.question-card');
      if (questionCard) {
        questionCard.classList.add('exit');
      }

      setTimeout(() => {
        this.getNextQuestion();
      }, 400);
    }, duration);
  }
}