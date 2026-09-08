import {useState} from "react";
import {Link, useNavigate} from "react-router";
import {EyeCloseIcon, EyeIcon} from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";

export default function SignInForm() {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({email: "", password: ""});
    const [loginRole, setLoginRole] = useState<"admin" | "delivery">("admin");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const response = await fetch(loginRole === "admin"
                ? "http://localhost:8000/api/admin/login"
                : "http://localhost:8000/api/deliveryPerson/login", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Login Failed");
            localStorage.setItem("token", data.result.token);
            if (loginRole === "admin") {
                localStorage.setItem("admin", JSON.stringify(data.result.admin));
                localStorage.removeItem("deliveryPerson");
            } else {
                localStorage.setItem("deliveryPerson", JSON.stringify(data.result.deliveryPerson));
                localStorage.removeItem("admin");
            }
            navigate(loginRole === "admin" ? "/" : "/delivery");
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col flex-1">
           
            <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                <div className="mb-5 sm:mb-8">
                    <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">Sign In</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Enter your email and password to sign in!</p>
                </div>
                {error && <div className="p-3 mb-4 text-sm text-white bg-red-500 rounded-lg">{error}</div>}
                <form onSubmit={handleLogin}>
                    <div className="space-y-6">
                        <div>
                            <Label>Sign in as</Label>
                            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 dark:bg-white/5">
                                <button type="button" onClick={() => setLoginRole("admin")} className={`rounded-md px-3 py-2 text-sm font-medium ${loginRole === "admin" ? "bg-white text-brand-600 shadow-sm dark:bg-gray-800" : "text-gray-500"}`}>Admin</button>
                                <button type="button" onClick={() => setLoginRole("delivery")} className={`rounded-md px-3 py-2 text-sm font-medium ${loginRole === "delivery" ? "bg-white text-brand-600 shadow-sm dark:bg-gray-800" : "text-gray-500"}`}>Delivery Person</button>
                            </div>
                        </div>
                        <div>
                            <Label>Email <span className="text-error-500">*</span></Label>
                            <Input name="email" type="email" placeholder="info@gmail.com" value={formData.email} onChange={handleInputChange} required />
                        </div>
                        <div>
                            <Label>Password <span className="text-error-500">*</span></Label>
                            <div className="relative">
                                <Input type={showPassword ? "text" : "password"} name="password" placeholder="Enter your password" value={formData.password} onChange={handleInputChange} required />
                                <span onClick={() => setShowPassword(!showPassword)} className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2">
                                    {showPassword ? <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" /> : <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />}
                                </span>
                            </div>
                        </div>
                        <Button className="w-full" size="sm" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</Button>
                    </div>
                </form>
                <div className="mt-5">
                    <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                        Don&apos;t have an account? <Link to="/signup" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">Sign Up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}