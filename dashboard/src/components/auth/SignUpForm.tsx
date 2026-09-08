import {useState} from "react";
import {Link, useNavigate} from "react-router";
import {EyeCloseIcon, EyeIcon} from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";

export default function SignUpForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"admin" | "delivery">("delivery");
  const [formData, setFormData] = useState({name: "", email: "", password: "", phone: "", vehicle_type: ""});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = role === "delivery" ? "http://localhost:8000/api/deliveryPerson/register" : "http://localhost:8000/api/admin/register";
      const body = role === "delivery" ? formData : {name: formData.name, email: formData.email, password: formData.password};
      const response = await fetch(endpoint, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)});
      const result = await response.json() as {message?: string};
      if (!response.ok) throw new Error(result.message || "Registration failed");
      navigate("/signin");
    } catch (registrationError) {
      setError((registrationError as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => setFormData({...formData, [event.target.name]: event.target.value});

  return (
    <div className="flex flex-col flex-1 w-full overflow-y-auto no-scrollbar">
      
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">Sign Up</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Enter your details to create an account.</p>
        </div>
        {error && <div className="mb-4 rounded-lg bg-red-500 p-3 text-sm text-white">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <Label>Register as</Label>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 dark:bg-white/5">
                <button type="button" onClick={() => setRole("delivery")} className={`rounded-md px-3 py-2 text-sm font-medium ${role === "delivery" ? "bg-white text-brand-600 shadow-sm dark:bg-gray-800" : "text-gray-500"}`}>Delivery Person</button>
                <button type="button" onClick={() => setRole("admin")} className={`rounded-md px-3 py-2 text-sm font-medium ${role === "admin" ? "bg-white text-brand-600 shadow-sm dark:bg-gray-800" : "text-gray-500"}`}>Admin</button>
              </div>
            </div>
            <div>
              <Label>Full Name<span className="text-error-500">*</span></Label>
              <Input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Enter your full name" required />
            </div>
            {role === "delivery" && <div><Label>Phone<span className="text-error-500">*</span></Label><Input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Enter phone number" required /></div>}
            {role === "delivery" && <div><Label>Vehicle Type</Label><Input type="text" name="vehicle_type" value={formData.vehicle_type} onChange={handleChange} placeholder="Bike, car, van" /></div>}
            <div><Label>Email<span className="text-error-500">*</span></Label><Input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Enter your email" required /></div>
            <div>
              <Label>Password<span className="text-error-500">*</span></Label>
              <div className="relative">
                <Input name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" type={showPassword ? "text" : "password"} required />
                <span onClick={() => setShowPassword(!showPassword)} className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2">
                  {showPassword ? <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" /> : <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />}
                </span>
              </div>
            </div>
           
            <button disabled={loading} className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600 disabled:opacity-50">{loading ? "Registering..." : "Sign Up"}</button>
          </div>
        </form>
        <div className="mt-5">
          <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
            Already have an account? <Link to="/signin" className="text-brand-500 hover:text-brand-600 dark:text-brand-400">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}