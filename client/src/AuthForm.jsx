import { useState } from "react";

function AuthForm({ api, onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${api}/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.message);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch {
      setError("Server se connect nahi ho paya");
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <h2 className="section-title">{isSignup ? "Create Account" : "Login"}</h2>
      {isSignup && (
        <>
          <input name="name" placeholder="Name" value={form.name} onChange={change} required />
          <select name="role" value={form.role} onChange={change}>
            <option value="customer">Customer</option>
            <option value="barber">Barber</option>
          </select>
        </>
      )}
      <input type="email" name="email" placeholder="Email" value={form.email} onChange={change} required />
      <input type="password" name="password" placeholder="Password" value={form.password} onChange={change} minLength={6} required />
      <button className="btn btn-full">{isSignup ? "Sign Up" : "Login"}</button>
      {error && <p className="message error">{error}</p>}
      <button type="button" className="btn btn-outline btn-full" onClick={() => setIsSignup(!isSignup)}>
        {isSignup ? "Already account hai? Login" : "Naya account banao"}
      </button>
    </form>
  );
}

export default AuthForm;