import {Navigate, Outlet, useLocation} from "react-router";


const ProtectedRoute = () => {
    const token = localStorage.getItem("token");
    const location = useLocation();
    const isDeliveryPerson = Boolean(localStorage.getItem("deliveryPerson"));

    if (!token) {
        return <Navigate to="/signin" replace/>
    }

    if (isDeliveryPerson && location.pathname !== "/delivery") {
        return <Navigate to="/delivery" replace/>;
    }

    if (!isDeliveryPerson && location.pathname === "/delivery") {
        return <Navigate to="/" replace/>;
    }

    return <Outlet/>
}

export default ProtectedRoute;