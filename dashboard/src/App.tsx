import {BrowserRouter as Router, Routes, Route} from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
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

export default function App() {
    return (
        <>
            <Toaster position="top-right" containerStyle={{top: 80}}/>

            <Router>
                <ScrollToTop/>
                <Routes>
                    {/*Protected Route*/}
                    <Route element={<ProtectedRoute/>}>
                        {/* Dashboard Layout */}
                        <Route element={<AppLayout/>}>
                            <Route index path="/" element={<Home/>}/>

                            {/* Others Page */}
                            <Route path="/profile" element={<UserProfiles/>}/>
                            <Route path="/calendar" element={<Calendar/>}/>
                            <Route path="/blank" element={<Blank/>}/>


                            {/* Forms */}
                            <Route path="/form-elements" element={<FormElements/>}/>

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

                            {/* Tables */}
                            <Route path="/basic-tables" element={<BasicTables/>}/>

                            {/* Ui Elements */}
                            <Route path="/alerts" element={<Alerts/>}/>
                            <Route path="/avatars" element={<Avatars/>}/>
                            <Route path="/badge" element={<Badges/>}/>
                            <Route path="/buttons" element={<Buttons/>}/>
                            <Route path="/images" element={<Images/>}/>
                            <Route path="/videos" element={<Videos/>}/>

                            {/* Charts */}
                            <Route path="/line-chart" element={<LineChart/>}/>
                            <Route path="/bar-chart" element={<BarChart/>}/>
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
