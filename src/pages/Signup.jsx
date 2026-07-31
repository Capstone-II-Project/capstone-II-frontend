import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "../context/AuthContext";

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 20;

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 64;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


const validateInput = (name, value) => {
    const trimmedVal = value.trim();


    if (name === "username") {

        if (!trimmedVal) {
            return `${name} is required field`;
        }

        if (Array.from(trimmedVal).length < USERNAME_MIN_LENGTH) {
            return `${name} must contain at least ${USERNAME_MIN_LENGTH} characters`;
        }

        if (Array.from(trimmedVal).length > USERNAME_MAX_LENGTH) {
            return `${name} must not exceed ${USERNAME_MAX_LENGTH} characters`;
        }
    }

    if (name === "email") {

        if (!trimmedVal) {
            return `${name} is required field`
        }

        if (trimmedVal.length > 254) {
            return `${name} can not exceed 254 characters`;
        }

        if (!EMAIL_REGEX.test(trimmedVal)) {
            return `Try using the format yourname@email.com`;
        }
    }

    if (name === "password") {

        if (!value) {
            return `${name} is required field`;
        }

        if (Array.from(value).length < PASSWORD_MIN_LENGTH) {
            return `${name} must contain at least ${PASSWORD_MIN_LENGTH} characters`;
        }

        if (Array.from(value).length > PASSWORD_MAX_LENGTH) {
            return `${name} must not exceed ${PASSWORD_MAX_LENGTH} characters`;
        }
    }

    return "";
}

export default function Signup() {
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: "",
        avatarId: 1
    })

    const [errorMessages, setErrorMessages] = useState({
        username: "",
        email: "",
        password: ""
    })

    const [isTouched, setIsTouched] = useState({ username: false, email: false, password: false });
    const [creationSuccess, setCreationSuccess] = useState("");
    const [creationFail, setCreationFail] = useState("");
    const [loading, setLoading] = useState(false);

    const [specifiedErrors, setSpecifiedErrors] = useState({ username: "", email: "" });

    const navigate = useNavigate();
    const { setUser } = useAuth();


    const handleChange = (e, name) => {

        setFormData((prevData) => {
            return {
                ...prevData,
                [name]: e.target.value
            }
        })

        if (isTouched[name]) {
            setErrorMessages((prevErrors) => {
                return {
                    ...prevErrors,
                    [name]: validateInput(name, e.target.value)
                }
            })
        }

        // A server-reported "already taken" error is only valid for the value
        // that was actually submitted - once the user edits that field, it no
        // longer applies to whatever they're typing now, so clear it.
        if (specifiedErrors[name]) {
            setSpecifiedErrors((prevErrors) => {
                return {
                    ...prevErrors,
                    [name]: ""
                }
            })
        }
    }


    const handleBlur = (e) => {
        const { name, value } = e.target;

        setIsTouched((prevIsTouched) => {
            return {
                ...prevIsTouched,
                [name]: true
            }
        })

        setErrorMessages((prevErrors) => {
            return {
                ...prevErrors,
                [name]: validateInput(name, value)
            }
        })
    }


    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {
            username: validateInput("username", formData.username),
            email: validateInput("email", formData.email),
            password: validateInput("password", formData.password)
        }

        setErrorMessages(newErrors);

        const foundError = Object.values(newErrors).some((singlError) => {
            return singlError !== "";
        })

        if (foundError) return;

        // Reset transient status from any previous attempt, so this submission
        // starts clean and only shows what actually happens this time around.
        setCreationSuccess("");
        setCreationFail("");
        setSpecifiedErrors({ username: "", email: "" });

        const formDataObj = {
            username: formData.username.trim(),
            email: formData.email.toLowerCase().trim(),
            password: formData.password
        }

        const apiUrl = import.meta.env.VITE_API_URL
        setLoading(true);

        try {
            const response = await fetch(`${apiUrl}/auth/register`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formDataObj)
            })

            if (!response.ok) {
                const errData = await response.json().catch(() => null);

                if (response.status === 409) {
                    setSpecifiedErrors(
                        errData?.errors || {}
                    )
                } else {
                    setCreationFail(
                        errData?.message || `Registration failed, please try again`
                    )
                }

                return;
            }

            const data = await response.json();
            setUser(data.user);

            setCreationSuccess("User was registered successfully");

            setErrorMessages({
                username: "",
                email: "",
                password: ""
            })

            setTimeout(() => {
                navigate('/');
            }, 2000);

        } catch (err) {
            setCreationFail(err.message);

        } finally {
            setLoading(false);
        }
    }



    return (

        <form onSubmit={handleSubmit}>
            <h1>Sign Up</h1>

            {loading && <p className="text-sm text-slate-500">Submitting the form...</p>}
            {creationFail && <p className="text-sm text-red-500">{creationFail}</p>}
            {creationSuccess && <p className="text-sm text-emerald-600">{creationSuccess}</p>}

            <div>
                <label htmlFor="usernameInput">Username</label>
                <input
                    type="text"
                    value={formData.username}
                    name="username"
                    id="usernameInput"
                    minLength={USERNAME_MIN_LENGTH}
                    maxLength={USERNAME_MAX_LENGTH}
                    onChange={(e) => {
                        handleChange(e, "username");
                    }}
                    onBlur={handleBlur}
                />

                <p>{errorMessages.username}</p>
                {specifiedErrors.username && <p className="text-sm text-red-500">{specifiedErrors.username}</p>}
            </div>


            <div>
                <label htmlFor="emailInput">Email</label>
                <input
                    type="email"
                    value={formData.email}
                    name="email"
                    id="emailInput"
                    onChange={(e) => {
                        handleChange(e, "email");
                    }}
                    onBlur={handleBlur}
                />

                <p>{errorMessages.email}</p>
                {specifiedErrors.email && <p className="text-sm text-red-500">{specifiedErrors.email}</p>}
            </div>

            <div>
                <label htmlFor="passwordInput">Password</label>
                <input
                    type="password"
                    value={formData.password}
                    name="password"
                    id="passwordInput"
                    maxLength={PASSWORD_MAX_LENGTH}
                    minLength={PASSWORD_MIN_LENGTH}
                    onChange={(e) => {
                        handleChange(e, "password");
                    }}
                    onBlur={handleBlur}
                />

                <p>{errorMessages.password}</p>
            </div>

            <button 
                type="submit"
                disabled={loading || Object.values(specifiedErrors).some((singlSpecErr) => singlSpecErr !== "")  || Object.values(errorMessages).some((singlError) => singlError !== "")}   
            >Sign Up</button>
        </form>
    )

}