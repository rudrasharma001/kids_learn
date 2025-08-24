import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { LearningApp } from "./LearningApp";
import { AgeSelector } from "./AgeSelector";
import { useState } from "react";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm h-16 flex justify-between items-center border-b shadow-sm px-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚀</span>
          <h2 className="text-xl font-bold text-purple-600">KidsLearn</h2>
        </div>
        <Authenticated>
          <SignOutButton />
        </Authenticated>
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl mx-auto">
          <Content />
        </div>
      </main>
      <Toaster />
    </div>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userProfile = useQuery(api.profiles.getUserProfile);
  const [showAgeSelector, setShowAgeSelector] = useState(false);

  if (loggedInUser === undefined || userProfile === undefined) {
    return (
      <div className="flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <Unauthenticated>
        <div className="text-center bg-white rounded-2xl p-8 shadow-lg">
          <div className="text-6xl mb-4">🎓</div>
          <h1 className="text-4xl font-bold text-purple-600 mb-4">Welcome to KidsLearn!</h1>
          <p className="text-xl text-gray-600 mb-6">
            Ask me anything and I'll explain it in a fun way! 🌟
          </p>
          <SignInForm />
        </div>
      </Unauthenticated>

      <Authenticated>
        {loggedInUser && !userProfile && !showAgeSelector && (
          <div className="text-center">
            <button
              onClick={() => setShowAgeSelector(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all"
            >
              Set Up Your Profile 🎯
            </button>
          </div>
        )}
        
        {showAgeSelector && !userProfile && (
          <AgeSelector onAgeSelected={() => setShowAgeSelector(false)} />
        )}
        
        {userProfile && <LearningApp />}
      </Authenticated>
    </div>
  );
}
