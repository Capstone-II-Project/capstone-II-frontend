import hboLogo from "../assets/Hbo_logo.png";

export default function Footer() {
    return (
        <footer className="mt-16 border-t border-white/10 px-12 py-16 text-gray-400">
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
                <img src={hboLogo} alt="Hbo Mini Logo" className="h-20 w-auto opacity-90" />

                <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
                    <span className="cursor-pointer hover:text-white transition-colors">Help</span>
                    <span className="cursor-pointer hover:text-white transition-colors">Terms of Use</span>
                    <span className="cursor-pointer hover:text-white transition-colors">Privacy Policy</span>
                    <span className="cursor-pointer hover:text-white transition-colors">Contact Us</span>
                </nav>
            </div>

            <p className="mt-8 text-center text-xs text-gray-500 sm:text-left">
                &copy; {new Date().getFullYear()} Hbo Mini. This is a student project, not affiliated with HBO or Warner Bros. Discovery.
            </p>
        </footer>
    )
}
