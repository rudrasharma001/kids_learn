import { useState } from "react";
import { useAction, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

export function LearningApp() {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [showSaveOption, setShowSaveOption] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const questions = useQuery(api.learning.getQuestions) || [];
  const userProfile = useQuery(api.profiles.getUserProfile);
  const askQuestion = useAction(api.ai.askQuestion);
  const saveQuestion = useMutation(api.learning.saveQuestion);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    if (!userProfile) {
      toast.error("Please set up your profile first!");
      return;
    }

    setIsLoading(true);
    setCurrentAnswer("");
    setShowSaveOption(false);
    const questionToAsk = question.trim();
    setCurrentQuestion(questionToAsk);
    
    try {
      const answer = await askQuestion({ question: questionToAsk });
      setCurrentAnswer(answer);
      setQuestion("");
      setShowSaveOption(true);
      toast.success("Got your answer! 🎉");
    } catch (error) {
      toast.error("Oops! Something went wrong. Try again! 😅");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAnswer = async () => {
    if (!currentQuestion || !currentAnswer) return;
    
    setIsSaving(true);
    try {
      await saveQuestion({
        question: currentQuestion,
        answer: currentAnswer,
      });
      setShowSaveOption(false);
      toast.success("Answer saved to your learning history! 📚");
    } catch (error) {
      toast.error("Failed to save answer. Try again!");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDismissSave = () => {
    setShowSaveOption(false);
    toast.info("Answer not saved");
  };

  const getExampleQuestions = () => {
    if (!userProfile) return [];
    
    if (userProfile.age < 15) {
      return [
        "How are rockets made? 🚀",
        "Why is the sky blue? 🌌",
        "How do plants grow? 🌱",
        "What makes rain? ☔",
        "How do airplanes fly? ✈️",
        "Why do we have different seasons? 🍂",
        "How do magnets work? 🧲",
        "Why do cats purr? 🐱"
      ];
    } else {
      return [
        "How does quantum physics work? ⚛️",
        "What is artificial intelligence? 🤖",
        "How do black holes form? 🕳️",
        "What causes climate change? 🌍",
        "How does DNA work? 🧬",
        "What is cryptocurrency? 💰",
        "How do vaccines work? 💉",
        "What is machine learning? 📊"
      ];
    }
  };

  const exampleQuestions = getExampleQuestions();

  if (!userProfile) {
    return (
      <div className="text-center bg-white rounded-2xl p-8 shadow-lg">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-red-600 mb-2">Profile Required</h2>
        <p className="text-gray-600">Please set up your profile to start learning!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center bg-white rounded-2xl p-6 shadow-lg">
        <div className="text-4xl mb-2">🤔</div>
        <h1 className="text-3xl font-bold text-purple-600 mb-2">
          What do you want to learn today{userProfile.age < 15 ? ', young explorer' : ''}?
        </h1>
        <p className="text-gray-600">
          {userProfile.age < 15 
            ? "Ask me anything fun and I'll explain it in a way that's perfect for you!"
            : "Ask me anything and I'll provide detailed, engaging explanations!"
          }
        </p>
        {userProfile.age < 15 && (
          <div className="mt-2 text-sm text-yellow-600 bg-yellow-50 rounded-lg p-2">
            🛡️ Safe learning mode active for users under 15
          </div>
        )}
      </div>

      {/* Question Form */}
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="question" className="block text-lg font-semibold text-gray-700 mb-2">
              Your Question:
            </label>
            <input
              id="question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here..."
              className="w-full px-4 py-3 rounded-xl border-2 border-purple-200 focus:border-purple-500 focus:outline-none text-lg"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={!question.trim() || isLoading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-lg"
          >
            {isLoading ? "🤔 Thinking..." : "Ask Question! 🚀"}
          </button>
        </form>

        {/* Example Questions */}
        <div className="mt-6">
          <p className="text-sm font-semibold text-gray-600 mb-3">
            {userProfile.age < 15 ? "Try these fun questions:" : "Explore these topics:"}
          </p>
          <div className="flex flex-wrap gap-2">
            {exampleQuestions.map((example, index) => (
              <button
                key={index}
                onClick={() => setQuestion(example.replace(/[🚀🌌🌱☔✈️🍂🧲🐱⚛️🤖🕳️🌍🧬💰💉📊]/g, '').trim())}
                className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm hover:bg-purple-200 transition-colors"
                disabled={isLoading}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Current Answer */}
      {(currentAnswer || isLoading) && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 shadow-lg border-2 border-green-200">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🎓</span>
            <h3 className="text-xl font-bold text-green-700">Here's your answer:</h3>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-2 text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500"></div>
              <span>Let me think about this...</span>
            </div>
          ) : (
            <>
              <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                {currentAnswer}
              </div>
              {showSaveOption && (
                <div className="mt-4 flex gap-3 justify-center">
                  <button
                    onClick={handleSaveAnswer}
                    disabled={isSaving}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold py-2 px-4 rounded-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : (
                      <>📚 Save to My Learning</>
                    )}
                  </button>
                  <button
                    onClick={handleDismissSave}
                    disabled={isSaving}
                    className="bg-gray-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Skip
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Previous Questions */}
      {questions.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">📚</span>
            <h3 className="text-xl font-bold text-purple-600">What you've learned:</h3>
          </div>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {questions.map((q) => (
              <div key={q._id} className="border-l-4 border-purple-300 pl-4 py-2">
                <div className="font-semibold text-purple-700 mb-1">
                  Q: {q.question}
                </div>
                <div className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {q.answer}
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  {new Date(q._creationTime).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
