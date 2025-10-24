// ...existing code...
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [playerScores, setPlayerScores] = useState(0); // tracks players scores
  const [currentQuestion, setCurrentQuestion] = useState(null); // current question index
  const [selectedAnswer, setSelectedAnswer] = useState(null); // user's selected answer
  const [playedQuestions, setPlayedQuestions] = useState(0); // questions played in current session
  const [previousQuestions, setPreviousQuestions] = useState([]); // history of asked questions
  const [showResult, setShowResult] = useState(false); // whether to show result after answering
  const [questionsData, setQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // reset selection when question changes
    setSelectedAnswer(null);
    setShowResult(false);
  }, [currentQuestionIndex]);

  useEffect(() => {
    let mounted = true;

    async function loadQuestions() {
      try {
        const res = await fetch("/PlayerQuestions.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (mounted) {
          setQuestions(json.questions || []);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadQuestions();
    return () => {
      mounted = false;
    };
  }, []);

  function fxnrandomQuestionIndex(excludeIndex = -1) {
    let idx = Math.floor(Math.random() * questionsData.length);
    // avoid returning same index if possible
    if (idx === excludeIndex) {
      idx = (idx + 1) % questionsData.length;
    }
    setCurrentQuestionIndex(idx);
    setPlayedQuestions((prev) => prev + 1);
    setPreviousQuestions((prev) => [...prev, idx]);
  }

  function handleAnswerClick(index) {
    setSelectedAnswer(index);
    setShowResult(true);
    // update score if correct
    if (index === questionsData[currentQuestionIndex].correct_index) {
      setPlayerScores((prev) => prev + 1);
    }
    setPreviousQuestions((prev) => [...prev, currentQuestionIndex]);
  }

  if (loading) return <div>Loading questions…</div>;
  if (error) return <div>Error loading questions: {error}</div>;
  if (!questionsData || questionsData.length === 0)
    return <div>No questions found</div>;

  return (
    <div className="quiz-root">
      <header className="quiz-header">
        <h1 className="quiz-title">Quiz Title</h1>

        <div className="quiz-meta">
          <div className="score" aria-label="current score">
            Score: <span data-placeholder="score">—</span>
          </div>

          <div className="progress" aria-label="question progress">
            Question <span data-placeholder="current-index">—</span> of
            {currentQuestionIndex + 1}
            <span data-placeholder="total">—</span>
          </div>
        </div>
      </header>

      <main className="quiz-main">
        <section className="question-card" aria-live="polite">
          <div className="question-header">
            <span className="question-label">Q:</span>
            <h2 className="question-text">
              {questionsData && questionsData[currentQuestionIndex].question}
            </h2>
          </div>

          <ul
            className="answers-list"
            role="list"
            style={{ listStyle: "none", padding: 0 }}
          >
            {questionsData &&
              questionsData[currentQuestionIndex].options.map(
                (option, index) => (
                  <li key={index} className="answer-item">
                    <button
                      type="button"
                      className="answer-btn"
                      aria-pressed={selectedAnswer === index}
                      onClick={() => handleAnswerClick(index)}
                    >
                      {option}
                    </button>
                  </li>
                )
              )}
          </ul>

          <div className="result-area" aria-live="polite">
            {/* placeholder for "Correct" / "Wrong" message */}
            <span data-placeholder="result">[Result message]</span>
          </div>
        </section>

        <nav
          className="quiz-controls"
          aria-label="quiz controls"
          style={{ marginTop: 16, display: "flex", gap: 8 }}
        >
          <button
            type="button"
            className="prev-btn"
            onClick={() => {
              setCurrentQuestion(
                (currentQuestion) => previousQuestions.length - 1
              );
            }}
          >
            Previous
          </button>

          <button type="button" className="reset-btn">
            Reset Answer
          </button>

          <button
            type="button"
            className="next-btn"
            onClick={() => {
              fxnrandomQuestionIndex(currentQuestionIndex);
            }}
          >
            Next Question
          </button>
        </nav>
      </main>

      <footer className="quiz-footer" style={{ marginTop: 20 }}>
        <small className="session-info">
          You can play up to <span data-placeholder="max-play">—</span>
          {5}
          questions per session
        </small>
      </footer>
    </div>
  );
}
// ...existing code...
export default App;
