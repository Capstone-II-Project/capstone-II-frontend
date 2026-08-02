import { useState } from "react";
import { useNavigate } from "react-router";
import { AlertCircle } from "lucide-react";

import { useAuth } from "../context/AuthContext";

import AvatarDiv from "../components/AvatarDiv";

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
    const [chosen, setChosen] = useState(1);
    const [avatarOpen, setAvatarOpen] = useState(false);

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
            password: formData.password,
            avatarId: chosen
        }

        const apiUrl = import.meta.env.VITE_API_URL
        setLoading(true);

        try {
            const response = await fetch(`${apiUrl}/auth/register`, {
                method: "POST",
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
            localStorage.setItem("token", data.token);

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
        <div className="flex min-h-screen items-center justify-center px-4 py-24">
            <div className="w-full max-w-xl">
                <h1 className="text-center text-4xl font-extrabold text-white sm:text-5xl">Sign Up</h1>
                <p className="mt-3 text-center text-gray-400">Create an account to start watching.</p>

                <form onSubmit={handleSubmit} className="mt-8 rounded-md bg-neutral-800/70 p-8">
                    {loading && <p className="mb-4 text-sm text-slate-400">Submitting the form...</p>}

                    {creationFail && (
                        <p className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                            <AlertCircle className="h-4 w-4" />
                            {creationFail}
                        </p>
                    )}

                    {creationSuccess && <p className="mb-4 text-sm font-semibold text-emerald-500">{creationSuccess}</p>}

                    <div className="mb-5">
                        <label htmlFor="usernameInput" className="mb-2 block font-bold text-white">Username</label>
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
                            className={`w-full rounded border bg-black/40 px-4 py-3 text-white transition-colors focus:outline-none focus:border-white ${(errorMessages.username || specifiedErrors.username) ? "border-red-500" : "border-gray-600"
                                }`}
                        />

                        {errorMessages.username && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {errorMessages.username}
                            </p>
                        )}
                        {specifiedErrors.username && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {specifiedErrors.username}
                            </p>
                        )}
                    </div>

                    <div className="mb-5">
                        <label htmlFor="emailInput" className="mb-2 block font-bold text-white">Email</label>
                        <input
                            type="email"
                            value={formData.email}
                            name="email"
                            id="emailInput"
                            onChange={(e) => {
                                handleChange(e, "email");
                            }}
                            onBlur={handleBlur}
                            className={`w-full rounded border bg-black/40 px-4 py-3 text-white transition-colors focus:outline-none focus:border-white ${(errorMessages.email || specifiedErrors.email) ? "border-red-500" : "border-gray-600"
                                }`}
                        />

                        {errorMessages.email && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {errorMessages.email}
                            </p>
                        )}
                        {specifiedErrors.email && (
                            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-red-500">
                                <AlertCircle className="h-4 w-4" />
                                {specifiedErrors.email}
                            </p>
                        )}
                    </div>

                    <div className="mb-6">
                        <label htmlFor="passwordInput" className="mb-2 block font-bold text-white">Password</label>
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

                    <div className="mb-6">
                        <button
                            type="button"
                            onClick={() => {
                                setAvatarOpen(true);
                            }}
                            className="rounded border border-gray-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-white"
                        >
                            Pick an Avatar
                        </button>

                        {avatarOpen && (
                            <div className="mt-3">
                                <AvatarDiv chosen={chosen} setChosen={setChosen} setAvatarOpen={setAvatarOpen} />
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading || Object.values(specifiedErrors).some((singlSpecErr) => singlSpecErr !== "") || Object.values(errorMessages).some((singlError) => singlError !== "")}
                        className="w-full rounded bg-gray-200 py-3 font-bold text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Sign Up
                    </button>
                </form>
            </div>
        </div>
    )
}