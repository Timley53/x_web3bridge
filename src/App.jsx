import React, { useState, useEffect } from "react";

const App = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showFact, setShowFact] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentScore, setCurrentScore] = useState(0);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch("/PlayerQuestions.json");
        const data = await response.json();
        setQuestions(data.questions);
      } catch (error) {
        console.error("Failed to load quiz data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  if (loading)
    return <p style={{ textAlign: "center" }}>Loading questions...</p>;
  if (questions.length === 0)
    return <p style={{ textAlign: "center" }}>No questions found.</p>;

  const question = questions[currentQuestion];

  const handleOptionClick = (index) => {
    setSelectedOption(index);
    setShowFact(true);
    if (index === question.correct_index) {
      setCurrentScore(currentScore + 1);
    }
  };

  const handleNext = () => {
    setShowFact(false);
    setSelectedOption(null);
    if (currentQuestion < 8) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      alert("🎉 You’ve completed the quiz!");
      setCurrentQuestion(0);
      setCurrentScore(0);
    }
  };

  return (
    <div
      style={{
        maxWidth: 500,
        margin: "auto",
        textAlign: "center",
        padding: 20,
      }}
    >
      <h3>Current Score {currentScore}</h3>
      <h2>Question {currentQuestion + 1}</h2>
      <p style={{ fontSize: "1.2rem" }}>{question.question}</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(index)}
            disabled={showFact}
            style={{
              padding: "10px 15px",
              borderRadius: "8px",
              cursor: "pointer",
              backgroundColor:
                showFact && index === question.correct_index
                  ? "#4caf50"
                  : showFact && index === selectedOption
                  ? "#f44336"
                  : "#e0e0e0",
              color: showFact ? "white" : "black",
              border: "none",
            }}
          >
            {option}
          </button>
        ))}
      </div>

      {showFact && (
        <div style={{ marginTop: 20 }}>
          {selectedOption === question.correct_index ? (
            <h4 style={{ color: "#4caf50" }}>✅ Correct!</h4>
          ) : (
            <h4 style={{ color: "#f44336" }}>❌ Incorrect!</h4>
          )}
          <p>{question.fact}</p>
          <button
            onClick={handleNext}
            style={{
              marginTop: 15,
              backgroundColor: "#2196f3",
              color: "white",
              padding: "8px 15px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Next Question
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
