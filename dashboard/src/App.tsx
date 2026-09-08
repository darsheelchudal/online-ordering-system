import {BrowserRouter as Router, Routes, Route} from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import AppLayout from "./layout/AppLayout";
import {ScrollToTop} from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import {Toaster} from "react-hot-toast";

import ProtectedRoute from "./components/auth/ProtectedRoute.tsx";
import ProductTable from "./pages/Custom/Product/ProductTable.tsx";
import CreateProduct from "./pages/Custom/Product/CreateProduct.tsx";
import UpdateProduct from "./pages/Custom/Product/UpdateProduct.tsx";

import CategoryTable from "./pages/Custom/Category/CategoryTable.tsx";
import CreateCategory from "./pages/Custom/Category/CreateCategory.tsx";
import UpdateCategory from "./pages/Custom/Category/UpdateCategory.tsx";

import SupplierTable from "./pages/Custom/Supplier/SupplierTable.tsx";
import CreateSupplier from "./pages/Custom/Supplier/CreateSupplier.tsx";
import UpdateSupplier from "./pages/Custom/Supplier/UpdateSupplier.tsx";

import OrderTable from "./pages/Custom/Orders/OrderTable.tsx";
import DeliveryHome from "./pages/Custom/DeliveryHome.tsx";
import DeliveryPersonTable from "./pages/Custom/DeliveryPerson/DeliveryPersonTable.tsx";
import CreateDeliveryPerson from "./pages/Custom/DeliveryPerson/CreateDeliveryPerson.tsx";
import UpdateDeliveryPerson from "./pages/Custom/DeliveryPerson/UpdateDeliveryPerson.tsx";

export default function App() {
    return (
        <>
            <Toaster position="top-right" containerStyle={{top: 80}}/>

            <Router>
                <ScrollToTop/>
                <Routes>
                    {/*Protected Route*/}
                    <Route element={<ProtectedRoute/>}>
                        <Route path="/delivery" element={<DeliveryHome/>}/>
                        {/* Dashboard Layout */}
                        <Route element={<AppLayout/>}>
                            <Route index path="/" element={<Home/>}/>

                            {/*Category*/}
                            <Route path="/category" element={<CategoryTable/>}/>
                            <Route path="/createCategory" element={<CreateCategory/>}/>
                            <Route path="/updateCategory/:id" element={<UpdateCategory/>}/>

                            {/*Supplier*/}
                            <Route path="/supplier" element={<SupplierTable/>}/>
                            <Route path="/createSupplier" element={<CreateSupplier/>}/>
                            <Route path="/updateSupplier/:id" element={<UpdateSupplier/>}/>

                            {/*Product*/}
                            <Route path="/product" element={<ProductTable/>}/>
                            <Route path="/createProduct" element={<CreateProduct/>}/>
                            <Route path="/updateProduct/:id" element={<UpdateProduct/>}/>

                            {/*Orders*/}
                            <Route path="/orders" element={<OrderTable/>}/>

                            {/*Delivery Persons*/}
                            <Route path="/delivery-persons" element={<DeliveryPersonTable/>}/>
                            <Route path="/createDeliveryPerson" element={<CreateDeliveryPerson/>}/>
                            <Route path="/updateDeliveryPerson/:id" element={<UpdateDeliveryPerson/>}/>
                        </Route>
                    </Route>

                    {/* Auth Layout */}
                    <Route path="/signin" element={<SignIn/>}/>
                    <Route path="/signup" element={<SignUp/>}/>

                    {/* Fallback Route */}
                    <Route path="*" element={<NotFound/>}/>
                </Routes>
            </Router>
        </>
    );
}
