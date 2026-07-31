import { useState } from "react";
import { useNavigate } from "react-router";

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
                credentials: "include",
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

        <form onSubmit={handleSubmit}>
            <h1>Log In</h1>

            {loading && <p className="text-sm text-slate-500">Loading...</p>}
            {credentialsError && <p className="text-sm text-red-500">{credentialsError}</p>}
            {loginError && <p className="text-sm text-red-500">{loginError}</p>}

            <div>
                <label htmlFor="emailInput">Email</label>
                <input
                    type="email"
                    id="emailInput"
                    value={formData.email}
                    name="email"
                    onChange={handleChange}
                    onBlur={handleBlur}
                />

                <p>{errorMessages.email}</p>
            </div>

            <div>
                <label htmlFor="passwordInput">Password</label>
                <input
                    type="password"
                    id="passwordInput"
                    value={formData.password}
                    name="password"
                    onChange={handleChange}
                    onBlur={handleBlur}
                />

                <p>{errorMessages.password}</p>
            </div>

            <button
                type="submit"
                disabled={
                    loading ||
                    Object.values(errorMessages).some((singErr) => singErr !== "") ||
                    credentialsError
                }
            >Log In</button>
        </form>
    )
}