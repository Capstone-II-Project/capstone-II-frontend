import { useState } from "react";
import { useNavigate } from "react-router";
import { AlertCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


const validatedInputs = (name, value) => {

    if (name === "email") {

        if (!value.trim()) {
            return `${name} is required field`;
        }

        if (!EMAIL_REGEX.test(value.trim())) {
            return `Try using the format yourname@email.com`;
        }
    }

    if (name === "password") {

        if (!value) {
            return `${name} is required field`;
        }
    }

    return "";
}


export default function Login() {
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [errorMessages, setErrorMessages] = useState({ email: "", password: "" });
    const [isTouched, setIsTouched] = useState({ email: false, password: false });
    const [credentialsError, setCredentialsError] = useState("");
    const [loginError, setLoginError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { setUser } = useAuth();


    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(
            (prevData) => {
                return {
                    ...prevData,
                    [name]: value
                }
            }
        )

        if (isTouched[name]) {
            setErrorMessages(
                (prevErrors) => {
                    return {
                        ...prevErrors,
                        [name]: validatedInputs(name, value)
                    }
                }
            )
        }

        if (credentialsError) {
            setCredentialsError("");
        }
    }


    const handleBlur = (e) => {
        const { name, value } = e.target;

        setIsTouched(
            (prevIsTouched) => {
                return {
                    ...prevIsTouched,
                    [name]: true
                }
            }
        )


        setErrorMessages(
            (prevErrors) => {
                return {
                    ...prevErrors,
                    [name]: validatedInputs(name, value)
                }
            }
        )
    }


    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {
            email: validatedInputs("email", formData.email),
            password: validatedInputs("password", formData.password)
        }

        setErrorMessages(newErrors);

        const foundErr = Object.values(newErrors).some((singlErr) => {
            return singlErr !== "";
        })

        if (foundErr) return;

        setCredentialsError("");
        setLoginError("");

        const logInObj = {
            email: formData.email.toLowerCase().trim(),
            password: formData.password
        }

        const apiUrl = import.meta.env.VITE_API_URL
        setLoading(true);

        try {

            const response = await fetch(`${apiUrl}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(logInObj)
            })


            if (!response.ok) {
                const errData = await response.json().catch(() => null);

                if (response.status === 401) {
                    setCredentialsError(
                        errData?.message || "Invalid email or password."
                    )
                } else {
                    setLoginError(
                        errData?.message || `Could not log in, please try again`
                    )
                }

                return;
            }

            const data = await response.json();
            localStorage.setItem("token", data.token);

            setUser(data.user);

            setErrorMessages({
                email: "",
                password: ""
            })

            navigate('/');
        } catch (err) {

            setLoginError(err.message);

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center px-4 py-24">
            <div className="w-full max-w-xl">
                <h1 className="text-center text-4xl font-extrabold text-white sm:text-5xl">Log In</h1>
                <p className="mt-3 text-center text-gray-400">Enter your email and password to continue.</p>

                <form onSubmit={handleSubmit} className="mt-8 rounded-md bg-neutral-800/70 p-8">
                    {loading && <p className="mb-4 text-sm text-slate-400">Loading...</p>}

                    {credentialsError && (
                        <p className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                            <AlertCircle className="h-4 w-4" />
                            {credentialsError}
                        </p>
                    )}

                    {loginError && (
                        <p className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                            <AlertCircle className="h-4 w-4" />
                            {loginError}
                        </p>
                    )}

                    <div className="mb-5">
                        <label htmlFor="emailInput" className="mb-2 block font-bold text-white">Email</label>
                        <input
                            type="email"
                            id="emailInput"
                            value={formData.email}
                            name="email"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full rounded border bg-black/40 px-4 py-3 text-white transition-colors focus:outline-none focus:border-white ${errorMessages.email ? "border-red-500" : "border-gray-600"
                                }`}
                        />

                        {errorMessages.email && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {errorMessages.email}
                            </p>
                        )}
                    </div>

                    <div className="mb-6">
                        <label htmlFor="passwordInput" className="mb-2 block font-bold text-white">Password</label>
                        <input
                            type="password"
                            id="passwordInput"
                            value={formData.password}
                            name="password"
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full rounded border bg-black/40 px-4 py-3 text-white transition-colors focus:outline-none focus:border-white ${errorMessages.password ? "border-red-500" : "border-gray-600"
                                }`}
                        />

                        {errorMessages.password && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {errorMessages.password}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={
                            loading ||
                            Object.values(errorMessages).some((singErr) => singErr !== "") ||
                            credentialsError
                        }
                        className="w-full rounded bg-gray-200 py-3 font-bold text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Log In
                    </button>
                </form>
            </div>
        </div>
    )
}