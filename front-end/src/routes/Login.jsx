import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from "@fortawesome/free-solid-svg-icons";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/login/userLogin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Access the token from the nested data object
        const token = data.data?.token;
        if (!token) {
          throw new Error("Token not found in response");
        }

        // Store the token securely
        sessionStorage.setItem("authToken", token);

        // Navigate to the home page
        navigate("/home", { state: { fromLogin: true } });
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Error logging in:", error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <h1 className="text-5xl font-bold mb-6">
        Sign-in
      </h1>
      <h5 className="text-lg font-bold mb-6">Student Progress Dashboard</h5>

      <form
        onSubmit={handleLogin}
        className="bg-gray-100 rounded-xl p-6 w-full max-w-sm"
      >
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-white items-center justify-center w-full p-2 border-2 border-gray-300 rounded-4xl mb-4" placeholder="E-mail Address"
          required
        />
        <div className="relative mb-4">
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="bg-white w-full pr-10 p-2 border-2 border-gray-300 rounded-4xl" placeholder="Password"
          required
        />
        <FontAwesomeIcon icon={ faEye } className="absolute top-1/2 right-4 transform -translate-y-1/2 cursor-pointer"/>
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-500 text-white py-2 rounded-4xl cursor-pointer hover:bg-indigo-700"
        >
          Sign-in
        </button>
      </form>
    </div>
  );
}
