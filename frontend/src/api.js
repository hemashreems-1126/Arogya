// All communication with the Python server happens here.
import { useEffect, useState } from "react";

async function request(path, options) {
  const response = await fetch(path, options);
  if (!response.ok) throw new Error(`Server error ${response.status}`);
  return response.json();
}

export const sendAnswers = (answers) =>
  request("/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answers),
  });

// Loads the saved results when a page opens. Gives back { data, failed }.
export function useResults() {
  const [state, setState] = useState({ data: null, failed: false });
  useEffect(() => {
    let open = true;
    request("/api/results")
      .then((data) => open && setState({ data, failed: false }))
      .catch(() => open && setState({ data: null, failed: true }));
    return () => { open = false; };
  }, []);
  return state;
}
