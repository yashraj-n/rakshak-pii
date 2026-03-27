export default function TestPage() {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-[600px]">
          <label
            htmlFor="text"
            className="block text-base font-semibold text-gray-700 mb-3"
          >
            Text
          </label>
  
          <textarea
            id="text"
            rows={10}
            placeholder="Enter something..."
            className="w-full px-4 py-3 rounded-2xl border border-gray-300 
                       focus:outline-none focus:ring-2 focus:ring-blue-500 
                       focus:border-blue-500 transition-all duration-200
                       text-lg text-gray-800 placeholder-gray-400 resize-none"
          />
        </div>
      </div>
    );
  }