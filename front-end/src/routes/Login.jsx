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
        const user_id = data.data?.user_id;
        if (!token) {
          throw new Error("Token not found in response");
        }

        console.log(user_id);
        // Store the token securely
        sessionStorage.setItem("authToken", token);
        sessionStorage.setItem("user_id", user_id);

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
      <h1 className="text-[48px] leading-[54px] color-[#23272E] font-semibold mb-[8px] tracking-tight">
        Sign-in
      </h1>
      <h5 className="text-[16px] text-center leading-[24px] color-[#23272E] font-semibold mb-10 not-italic">Student Progress Dashboard</h5>

      <form
        onSubmit={handleLogin}
        className="flex flex-col gap-6 bg-[#F6F7F9] rounded-[16px] p-6 w-full max-w-sm"
      >
        <fieldset className="flex flex-col gap-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex bg-white items-center justify-center text-sm w-full px-[12px] py-[8px] gap-[8px] border-[1px] border-[#D5D9E2] rounded-lg" placeholder="E-mail address"
          required
        />
 
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="flex bg-white w-full text-sm px-[12px] py-[8px] border-[1px] border-[#D5D9E2] rounded-lg" placeholder="Password"
          required
        />
        {/* <FontAwesomeIcon icon={ faEye } className="absolute top-1/2 right-4 transform -translate-y-1/2 curcfsor-pointer"/> */}
        
        </fieldset>
        <button
          type="submit"
          className="flex justify-center w-full bg-[#1677FF] text-white px-[16px] py-[8px] gap-[4px] rounded-4xl cursor-pointer hover:bg-blue-700"
        >
          Sign-in
        </button>
      </form>
    </div>
  );
}
