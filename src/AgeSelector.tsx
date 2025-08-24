import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { toast } from "sonner";

interface AgeSelectorProps {
  onAgeSelected: () => void;
}

export function AgeSelector({ onAgeSelected }: AgeSelectorProps) {
  const [selectedAge, setSelectedAge] = useState<number | null>(null);
  const [parentEmail, setParentEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const createProfile = useMutation(api.profiles.createProfile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAge) {
      toast.error("Please select your age");
      return;
    }

    if (selectedAge < 15 && !parentEmail.trim()) {
      toast.error("Parent email is required for users under 15");
      return;
    }

    setIsLoading(true);
    try {
      await createProfile({
        age: selectedAge,
        parentEmail: selectedAge < 15 ? parentEmail.trim() : undefined,
      });
      toast.success("Profile created! Welcome to KidsLearn! 🎉");
      onAgeSelected();
    } catch (error) {
      toast.error("Failed to create profile. Please try again.");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const ageRanges = [
    { label: "5-7 years old 🧒", value: 6 },
    { label: "8-10 years old 👦", value: 9 },
    { label: "11-12 years old 🧑", value: 11 },
    { label: "13-14 years old 👨", value: 13 },
    { label: "15+ years old 🧑‍🎓", value: 16 },
  ];

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg max-w-md mx-auto">
      <div className="text-center mb-6">
        <div className="text-4xl mb-3">🎂</div>
        <h2 className="text-2xl font-bold text-purple-600 mb-2">How old are you?</h2>
        <p className="text-gray-600">This helps us provide age-appropriate content!</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-3">
          {ageRanges.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => setSelectedAge(range.value)}
              className={`w-full p-3 rounded-xl border-2 transition-all text-left ${
                selectedAge === range.value
                  ? "border-purple-500 bg-purple-50 text-purple-700"
                  : "border-gray-200 hover:border-purple-300 hover:bg-purple-25"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {selectedAge && selectedAge < 15 && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">👨‍👩‍👧‍👦</span>
              <h3 className="font-semibold text-yellow-800">Parent Permission Required</h3>
            </div>
            <p className="text-sm text-yellow-700 mb-3">
              Since you're under 15, we need a parent's email for safety!
            </p>
            <input
              type="email"
              value={parentEmail}
              onChange={(e) => setParentEmail(e.target.value)}
              placeholder="Parent's email address"
              className="w-full px-3 py-2 rounded-lg border border-yellow-300 focus:border-yellow-500 focus:outline-none"
              required
            />
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedAge || isLoading}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? "Creating Profile..." : "Continue to KidsLearn! 🚀"}
        </button>
      </form>
    </div>
  );
}
