import { useState } from 'react'
import "prismjs/themes/prism-tomorrow.css"
import * as EditorModule from "react-simple-code-editor"
import prism from "prismjs"
// Crucial: Import the languages you want Prism to support
import "prismjs/components/prism-javascript" 

import Markdown from "react-markdown"
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import axios from 'axios'
import './App.css'

// Unwrap the Editor component from CJS interop wrapping
const Editor = EditorModule.default?.default || EditorModule.default || EditorModule

function App() {
  const [code, setCode] = useState(`function sum() {
  return 1 + 1
}`)
  const [review, setReview] = useState(``)
  const [loading, setLoading] = useState(false) // Added loading state for better UX

  async function reviewCode() {
    if (loading) return
    setLoading(true)
    setReview("Analyzing code...")
    
    try {
      const response = await axios.post('http://localhost:3000/ai/get-review', { code })
      // Make sure you target the correct property based on your backend response structure
      // If your backend sends a string directly, response.data is correct. 
      // If it sends JSON like { review: "..." }, use response.data.review.
      setReview(response.data) 
    } catch (error) {
      console.error("Error fetching review:", error)
      setReview("## Error\nFailed to fetch code review. Please check your backend connection.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <main>
        <div className="left">
          <div className="code">
            <Editor
              value={code}
              onValueChange={code => setCode(code)}
              highlight={code => prism.highlight(code, prism.languages.javascript, "javascript")}
              padding={10}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 16,
                border: "1px solid #ddd",
                borderRadius: "5px",
                height: "100%",
                width: "100%",
                backgroundColor: "#2d2d2d", // Keeps editor background aligned with prism-tomorrow theme
                color: "#f8f8f2"
              }}
            />
          </div>
          <button 
            disabled={loading}
            onClick={reviewCode} 
            className="review"
            style={{ cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? "Reviewing..." : "Review"}
          </button>
        </div>
        <div className="right">
          <Markdown rehypePlugins={[rehypeHighlight]}>
            {review || "### Click 'Review' to see AI feedback"}
          </Markdown>
        </div>
      </main>
    </>
  )
}

export default App