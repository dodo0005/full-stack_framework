"use client";

import { useState } from "react";

export default function VoteButton({
  movieId,
}: {
  movieId: number;
}) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleVote() {
    setPending(true);
    setMessage("");

    try {
      const response = await fetch("/api/votes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ movieId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error ?? "Could not submit vote");
      }

      setMessage(`Thanks! Total votes: ${result.count}`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <button onClick={handleVote} disabled={pending}>
        {pending ? "Voting..." : "Vote for this movie"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}