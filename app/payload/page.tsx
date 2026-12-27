"use client";

import { useState } from "react";

export default function Home() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");

  async function register() {
    // Payload
    const payload = {
      name,
      email,
      age,
    };

    console.log("Client Payload");
    console.log(payload);

    const response = await fetch("/api/register", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(payload),
    });

    const data = await response.json();

    console.log("Server Response");
    console.log(data);
  }

  return (
    <main
      style={{
        maxWidth: "400px",
        margin: "50px auto",
      }}
    >
      <h1>User Registration</h1>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) =>
          setName(e.target.value)
        }
      />

      <br />
      <br />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
      />

      <br />
      <br />

      <input
        placeholder="Age"
        value={age}
        onChange={(e) =>
          setAge(e.target.value)
        }
      />

      <br />
      <br />

      <button onClick={register}>
        Submit
      </button>
    </main>
  );
}