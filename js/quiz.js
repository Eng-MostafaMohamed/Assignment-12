export default class Quiz {

  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;

    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }

  buildApiUrl() {
    let url = `https://opentdb.com/api.php?amount=${this.numberOfQuestions}`;

    if (this.category) {
      url += `&category=${this.category}`;
    }

    if (this.difficulty) {
      url += `&difficulty=${this.difficulty}`;
    }

    return url;
  }

  async getQuestions() {
    const url = this.buildApiUrl();
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Network error, could not reach the trivia API');
    }

    const data = await response.json();

    if (data.response_code !== 0) {
      throw new Error('Not enough questions found for these options');
    }

    this.questions = data.results;
    return this.questions;
  }

  incrementScore() {
    this.score = this.score + 1;
  }

  getCurrentQuestion() {
    if (this.currentQuestionIndex < this.questions.length) {
      return this.questions[this.currentQuestionIndex];
    } else {
      return null;
    }
  }

  nextQuestion() {
    this.currentQuestionIndex = this.currentQuestionIndex + 1;

    if (this.currentQuestionIndex < this.questions.length) {
      return true;
    } else {
      return false;
    }
  }

  isComplete() {
    if (this.currentQuestionIndex >= this.questions.length) {
      return true;
    } else {
      return false;
    }
  }

  getScorePercentage() {
    const percentage = (this.score / this.numberOfQuestions) * 100;
    return Math.round(percentage);
  }

  getHighScores() {
    try {
      const saved = localStorage.getItem('quizHighScores');
      if (saved) {
        return JSON.parse(saved);
      } else {
        return [];
      }
    } catch (error) {
      return [];
    }
  }

  isHighScore() {
    const highScores = this.getHighScores();

    if (highScores.length < 10) {
      return true;
    }

    const percentage = this.getScorePercentage();
    const lowestScore = highScores[highScores.length - 1];

    if (percentage > lowestScore.percentage) {
      return true;
    }

    return false;
  }

  saveHighScore() {
    const highScores = this.getHighScores();

    const newScore = {
      name: this.playerName,
      score: this.score,
      total: this.numberOfQuestions,
      percentage: this.getScorePercentage(),
      difficulty: this.difficulty,
      date: new Date().toLocaleDateString()
    };

    highScores.push(newScore);

    highScores.sort(function (a, b) {
      return b.percentage - a.percentage;
    });

    while (highScores.length > 10) {
      highScores.pop();
    }

    localStorage.setItem('quizHighScores', JSON.stringify(highScores));
  }

  endQuiz() {
    const percentage = this.getScorePercentage();
    let isNewHighScore = false;

    if (this.isHighScore()) {
      isNewHighScore = true;
      this.saveHighScore();
    }

    const highScores = this.getHighScores();

    let leaderboardHTML = '';
    for (let i = 0; i < highScores.length; i++) {
      const entry = highScores[i];

      let rankClass = '';
      if (i === 0) {
        rankClass = 'gold';
      } else if (i === 1) {
        rankClass = 'silver';
      } else if (i === 2) {
        rankClass = 'bronze';
      }

      leaderboardHTML += `
        <li class="leaderboard-item ${rankClass}">
          <span class="leaderboard-rank">#${i + 1}</span>
          <span class="leaderboard-name">${entry.name}</span>
          <span class="leaderboard-score">${entry.percentage}%</span>
        </li>
      `;
    }

    let newRecordBadge = '';
    if (isNewHighScore) {
      newRecordBadge = `
        <div class="new-record-badge">
          <i class="fa-solid fa-star"></i> New High Score!
        </div>
      `;
    }

    const html = `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${this.numberOfQuestions}</p>
        <p class="results-percentage">${percentage}% Accuracy</p>

        ${newRecordBadge}

        <div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i> Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${leaderboardHTML}
          </ul>
        </div>

        <div class="action-buttons">
          <button class="btn-restart">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;

    return html;
  }
}