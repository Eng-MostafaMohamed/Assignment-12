import Quiz from './quiz.js';
import Question from './question.js';

const quizOptionsForm = document.getElementById('quizOptions');
const playerNameInput = document.getElementById('playerName');
const categoryInput = document.getElementById('categoryMenu');
const difficultyOptions = document.getElementById('difficultyOptions');
const questionsNumber = document.getElementById('questionsNumber');
const startQuizBtn = document.getElementById('startQuiz');
const questionsContainer = document.querySelector('.questions-container');

let currentQuiz = null;

function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

function hideLoading() {
  const loadingOverlay = questionsContainer.querySelector('.loading-overlay');
  if (loadingOverlay) {
    loadingOverlay.remove();
  }
}

function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;

  const retryBtn = questionsContainer.querySelector('.retry-btn');
  retryBtn.addEventListener('click', resetToStart);
}

function validateForm() {
  const value = questionsNumber.value;

  if (!value) {
    showFormError('Please enter the number of questions.');
    return false;
  }

  const number = parseInt(value);

  if (number < 1) {
    showFormError('Minimum 1 question required.');
    return false;
  }

  if (number > 50) {
    showFormError('Maximum 50 questions allowed.');
    return false;
  }

  return true;
}

function showFormError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'form-error';
  errorDiv.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;

  quizOptionsForm.insertBefore(errorDiv, startQuizBtn);

  setTimeout(function () {
    errorDiv.remove();
  }, 3000);
}

function resetToStart() {
  questionsContainer.innerHTML = '';
  quizOptionsForm.reset();
  quizOptionsForm.classList.remove('hidden');
  currentQuiz = null;
}

async function startQuiz() {
  if (!validateForm()) {
    return;
  }

  let playerName = playerNameInput.value.trim();
  if (!playerName) {
    playerName = 'Player';
  }

  const category = categoryInput.value;
  const difficulty = difficultyOptions.value;
  const numberOfQuestions = parseInt(questionsNumber.value);

  currentQuiz = new Quiz(category, difficulty, numberOfQuestions, playerName);

  quizOptionsForm.classList.add('hidden');
  showLoading();

  try {
    const questions = await currentQuiz.getQuestions();
    hideLoading();

    if (!questions || questions.length === 0) {
      showError('No questions were found. Please try different options.');
      return;
    }

    new Question(currentQuiz, questionsContainer, resetToStart);
  } catch (error) {
    hideLoading();
    showError('Failed to load questions. Please try again.');
  }
}

startQuizBtn.addEventListener('click', startQuiz);

questionsNumber.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
    startQuiz();
  }
});