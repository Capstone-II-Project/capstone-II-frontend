import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const checkLoggedInUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setUser(null);
                setAuthLoading(false);
                return;
            }

            try {
                const response = await fetch(
                    `${import.meta.env.VITE_API_URL}/auth/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    // Token is missing/expired/invalid as far as the backend is
                    // concerned - drop the stale one so we don't keep retrying it.
                    localStorage.removeItem("token");
                    setUser(null);
                    return;
                }

                const data = await response.json();

                setUser(data.user);
            } catch (error) {
                console.error(error);
                setUser(null);
            } finally {
                setAuthLoading(false);
            }
        };

        checkLoggedInUser();
    }, []);

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                authLoading,
                isLoggedIn: Boolean(user),
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}