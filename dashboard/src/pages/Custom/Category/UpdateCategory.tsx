import {useNavigate, useParams} from "react-router";
import Button from "../../../components/ui/button/Button.tsx";
import {useEffect, useState} from "react";
import {CategoryType} from "../../../types/category.ts";
import {toast} from "react-hot-toast";

const UpdateCategory = () => {
    const params = useParams();
    const category_id: number = Number(params.id);

    const navigate = useNavigate();

    const [category, setCategory] = useState<CategoryType>();

    const [submitting, setSubmitting] = useState(false);


    useEffect(() => {
        fetch(`http://localhost:8000/api/category/${category_id}`)
            .then((response) => response.json())
            .then((data) => setCategory(data))
            .catch((err) => console.log((err as Error).message));

    }, []);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;


        setCategory((prevState) => {
            if (!prevState) {
                return prevState;
            }

            return {...prevState, [name]: value};
        })
    }


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);

        if (!category) {
            return;
        }


        const {created_at, updated_at, ...categoryData} = category;


        try {
            const response = await fetch(`http://localhost:8000/api/category/${category_id}`, {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(categoryData)
            })

            if (response.ok) {
                toast.success("Category Updated Successfully");
                navigate("/category");
            } else {
                toast.error("Category update failed. ");
            }
        } catch (err) {
            console.log((err as Error).message);
        } finally {
            setSubmitting(false);
        }
    }


    return (
        <>
            <div className="mx-auto max-w-270">

                {/* Header */}
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-title-md2 font-semibold text-black dark:text-white">
                        Update Category
                    </h2>
                    <button className="text-primary hover:underline" onClick={() => navigate(-1)}>
                        &larr; Back to List
                    </button>
                </div>

                {/* Form Card */}
                <div
                    className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">

                    <div className="border-b border-stroke py-4 px-6.5 dark:border-strokedark">
                        <h3 className="font-medium text-black dark:text-white">
                            Category Information
                        </h3>
                    </div>

                    <form className="p-6.5" onSubmit={handleSubmit}>

                        {/* Name + Price + Stock */}
                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">

                            <div className="w-full xl:w-1/2">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Category Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={category?.name}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="w-full xl:w-1/4">
                                <label className="mb-2.5 block text-black dark:text-white">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    name="description"
                                    className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none focus:border-primary"
                                    value={category?.description}
                                    onChange={handleChange}
                                />
                            </div>


                        </div>

                        {/* Footer */}
                        <div className="flex justify-end gap-4.5">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="flex justify-center rounded border border-stroke py-2 px-6 font-medium text-black hover:shadow-1"
                            >
                                Cancel
                            </button>

                            <Button
                                variant="primary"
                                className="flex justify-center rounded bg-primary py-2 px-6 font-medium text-gray hover:bg-opacity-90"
                            >
                                {submitting ? "Updating..." : "Update Category"}
                            </Button>
                        </div>

                    </form>
                </div>
            </div>

        </>
    )
}
export default UpdateCategory
