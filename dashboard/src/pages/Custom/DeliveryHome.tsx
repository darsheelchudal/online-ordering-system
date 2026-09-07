import {useNavigate} from "react-router";

export default function DeliveryHome() {
    const navigate = useNavigate();
    const deliveryPerson = JSON.parse(localStorage.getItem("deliveryPerson") || "{}") as {
        name?: string;
        email?: string;
        phone?: string;
        status?: string;
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("deliveryPerson");
        navigate("/signin");
    };

    return (
        <main className="min-h-screen bg-gray-50 px-6 py-10 dark:bg-gray-900">
            <div className="mx-auto max-w-4xl">
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-brand-500">Delivery workspace</p>
                        <h1 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">Welcome, {deliveryPerson.name || "Delivery Person"}</h1>
                    </div>
                    <button onClick={logout} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200">
                        Sign out
                    </button>
                </div>
                <section className="grid gap-6 md:grid-cols-3">
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800">
                        <p className="text-sm text-gray-500">Availability</p>
                        <p className="mt-2 text-xl font-semibold capitalize text-gray-900 dark:text-white">{deliveryPerson.status || "available"}</p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800">
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">{deliveryPerson.phone || "Not set"}</p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-800">
                        <p className="text-sm text-gray-500">Account</p>
                        <p className="mt-2 break-words text-sm font-semibold text-gray-900 dark:text-white">{deliveryPerson.email || "Not set"}</p>
                    </div>
                </section>
                <section className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-8 dark:border-gray-700 dark:bg-gray-800">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Assigned deliveries</h2>
                    <p className="mt-2 text-sm text-gray-500">Assigned orders and status updates will appear here.</p>
                </section>
            </div>
        </main>
    );
}
