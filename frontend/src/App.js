import React, { useState } from "react";

export default function App() {
  const [ingredients, setIngredients] = useState("");
  const [diet, setDiet] = useState("any");
  const [cuisine, setCuisine] = useState("");
  const [spice, setSpice] = useState("medium");
  const [time, setTime] = useState(30);
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rawText, setRawText] = useState("");

  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [expandedSteps, setExpandedSteps] = useState({});

  const [sessionId] = useState(() => {
    const stored = localStorage.getItem("sessionId");
    if (stored) return stored;
    const newId = Math.random().toString(36).substr(2, 9);
    localStorage.setItem("sessionId", newId);
    return newId;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setRecipe(null);
    setRawText("");
    setCheckedIngredients({});
    setExpandedSteps({});

    const body = {
      session_id: sessionId,
      ingredients: ingredients
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i.length > 0),
      preferences: {
        diet,
        cuisine: cuisine ? [cuisine] : [],
        allergies: [],
        time_limit: time,
        calories_target: null,
        appliances: ["stove"],
        spice_level: spice,
      },
    };

    try {
      const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/recipe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (data.title && data.ingredients && data.steps) {
        setRecipe(data);
        // Initialize checkboxes
        const initialChecked = {};
        data.ingredients.forEach((ing, i) => initialChecked[i] = false);
        setCheckedIngredients(initialChecked);
        // Initialize step expansion
        const initialExpanded = {};
        data.steps.forEach((step, i) => initialExpanded[i] = true);
        setExpandedSteps(initialExpanded);
      } else if (data.recipe) {
        setRawText(data.recipe);
      } else {
        setRawText(JSON.stringify(data, null, 2));
      }
    } catch (err) {
      console.error("❌ Error fetching recipe:", err);
      alert("Failed to fetch recipe");
    } finally {
      setLoading(false);
    }
  };

  const toggleIngredient = (index) => {
    setCheckedIngredients(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleStep = (index) => {
    setExpandedSteps(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div style={{
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: "20px",
      maxWidth: "900px",
      margin: "auto",
      background: "#f7f7f7",
      minHeight: "100vh"
    }}>
      <h1 style={{ textAlign: "center", color: "#2c3e50" }}>🍳 Smart Recipe Generator</h1>

      <form onSubmit={handleSubmit} style={{
        display: "grid",
        gap: "15px",
        background: "#fff",
        padding: "20px",
        borderRadius: "12px",
        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
        marginBottom: "25px"
      }}>
        <label>Ingredients (comma separated):</label>
        <input
          type="text"
          value={ingredients}
          onChange={(e) => setIngredients(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "8px", border: "1px solid #ccc" }}
        />

        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
          <div>
            <label>Diet:</label>
            <select value={diet} onChange={(e) => setDiet(e.target.value)} style={{ padding: "8px", borderRadius: "8px" }}>
              <option value="any">Any</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="keto">Keto</option>
            </select>
          </div>

          <div>
            <label>Cuisine:</label>
            <input
              type="text"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              placeholder="e.g. Indian"
              style={{ padding: "8px", borderRadius: "8px", border: "1px solid #ccc" }}
            />
          </div>

          <div>
            <label>Spice Level:</label>
            <select value={spice} onChange={(e) => setSpice(e.target.value)} style={{ padding: "8px", borderRadius: "8px" }}>
              <option value="mild">Mild</option>
              <option value="medium">Medium</option>
              <option value="hot">Hot</option>
            </select>
          </div>

          <div>
            <label>Time (mins):</label>
            <input
              type="number"
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              style={{ width: "80px", padding: "8px", borderRadius: "8px", border: "1px solid #ccc" }}
            />
          </div>
        </div>

        <button type="submit" disabled={loading} style={{
          padding: "12px",
          borderRadius: "10px",
          border: "none",
          background: "#27ae60",
          color: "#fff",
          fontWeight: "bold",
          cursor: loading ? "not-allowed" : "pointer",
          transition: "background 0.3s"
        }}>
          {loading ? "Cooking..." : "Generate Recipe"}
        </button>
      </form>

      {recipe && (
        <div style={{
          border: "1px solid #ccc",
          borderRadius: "12px",
          padding: "20px",
          background: "#fff",
          boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
          marginBottom: "20px",
          transition: "transform 0.3s",
        }}>
          <h2 style={{ color: "#e67e22" }}>{recipe.title}</h2>
          {recipe.time_minutes && <p>⏱ {recipe.time_minutes} minutes</p>}

          <h3>Ingredients</h3>
          <ul style={{ listStyle: "none", paddingLeft: 0 }}>
            {recipe.ingredients.map((ing, i) => (
              <li key={i} style={{
                marginBottom: "6px",
                display: "flex",
                alignItems: "center",
                cursor: "pointer",
                textDecoration: checkedIngredients[i] ? "line-through" : "none",
                color: checkedIngredients[i] ? "#7f8c8d" : "#2c3e50",
                transition: "0.3s"
              }} onClick={() => toggleIngredient(i)}>
                <input
                  type="checkbox"
                  checked={checkedIngredients[i] || false}
                  readOnly
                  style={{ marginRight: "10px", transform: "scale(1.2)" }}
                />
                {ing}
              </li>
            ))}
          </ul>

          <h3>Steps</h3>
          <ol>
            {recipe.steps.map((step, i) => (
              <li key={i} style={{
                marginBottom: "10px",
                background: expandedSteps[i] ? "#fdf3e7" : "#f7f7f7",
                padding: "8px 12px",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "background 0.3s"
              }} onClick={() => toggleStep(i)}>
                {expandedSteps[i] ? step : step.substring(0, 30) + "..."}
              </li>
            ))}
          </ol>

          {recipe.diet && <p><b>Diet:</b> {Array.isArray(recipe.diet) ? recipe.diet.join(", ") : recipe.diet}</p>}
        </div>
      )}

      {rawText && (
        <div style={{
          whiteSpace: "pre-wrap",
          marginTop: "20px",
          padding: "20px",
          background: "#fff3cd",
          borderRadius: "10px",
          border: "1px solid #ffeeba"
        }}>
          <h3>Raw Recipe Output</h3>
          <p>{rawText}</p>
        </div>
      )}
    </div>
  );
}
