import React, { useState } from "react";

const Banner = ({ onSearchSubmit }) => {
  // This state is now only for the input field itself
  const [inputValue, setInputValue] = useState("");

  // --- Handle form submission ---
  const handleSearch = (e) => {
    e.preventDefault();
    onSearchSubmit(inputValue); // Send the search query to the Home component
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 via-pink-50 to-red-50 py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2">
          Welcome to <span className="text-orange-500">PostNest</span>
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Join the conversation and share your knowledge with the community
        </p>

        <form onSubmit={handleSearch} className="max-w-xl mx-auto">
          <div className="relative flex items-center bg-white rounded-full shadow-lg">
            <div className="pl-5 pr-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full py-4 pl-2 pr-4 bg-transparent text-gray-700 placeholder-gray-500 focus:outline-none"
              placeholder="Search posts by tags..."
            />
            <button
              type="submit"
              className="m-1.5 bg-orange-500 text-white font-semibold px-6 py-3 rounded-full hover:bg-orange-600 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              Search
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Banner;
